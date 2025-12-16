
import React, { useState } from 'react';
import { Search } from 'lucide-react';
import { AttendanceLog, Employee, AttendanceConfig } from '../types';

interface TimeAttendanceProps {
  logs: AttendanceLog[];
  employees: Employee[];
  config: AttendanceConfig;
  onOpenConfig: () => void;
}

export const TimeAttendance: React.FC<TimeAttendanceProps> = ({ logs, employees }) => {
  const [search, setSearch] = useState('');
  const [dateFilter, setDateFilter] = useState('');

  // Helper to format time to 12-hour format
  const formatTime = (time: string | null) => {
    if (!time) return '--:--';
    // Expecting "HH:mm" or "HH:mm:ss"
    const [h, m] = time.split(':');
    const hour = parseInt(h, 10);
    const ampm = hour >= 12 ? 'PM' : 'AM';
    const hour12 = hour % 12 || 12; // 0 becomes 12
    return `${hour12}:${m} ${ampm}`;
  };

  // Helper for MM-DD-YYYY Date format
  const formatDate = (dateStr: string) => {
      const d = new Date(dateStr);
      return d.toLocaleDateString('en-US', { year: 'numeric', month: '2-digit', day: '2-digit' }).replace(/\//g, '-');
  };

  // Merge logs with employee data
  const combinedLogs = logs.map(log => {
    const emp = employees.find(e => e.id === log.employeeId);
    return {
      ...log,
      employeeName: emp ? `${emp.firstName} ${emp.lastName}` : 'Unknown',
      department: emp?.department || 'N/A',
      position: emp?.position || 'N/A',
      avatarUrl: emp?.avatarUrl
    };
  }).sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime() || b.timeIn.localeCompare(a.timeIn));

  // Filter logic
  const filteredLogs = combinedLogs.filter(log => {
    const matchesSearch = log.employeeName.toLowerCase().includes(search.toLowerCase()) || 
                          log.department.toLowerCase().includes(search.toLowerCase());
    const matchesDate = dateFilter ? log.date === dateFilter : true;
    return matchesSearch && matchesDate;
  });

  return (
    <div className="space-y-6 animate-in fade-in duration-500">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h2 className="text-2xl font-bold text-slate-800 dark:text-white">Time & Attendance</h2>
          <p className="text-slate-500 dark:text-slate-400">Monitor employee logins and attendance logs.</p>
        </div>
      </div>

      {/* Filters */}
      <div className="bg-white dark:bg-slate-800 p-4 rounded-xl shadow-sm border border-slate-200 dark:border-slate-700 flex flex-col md:flex-row gap-4 transition-colors">
        <div className="flex-1 relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
          <input 
            type="text" 
            placeholder="Search employee or department..." 
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-10 pr-4 py-2 border border-slate-200 dark:border-slate-600 dark:bg-slate-700 dark:text-white rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-500 text-sm"
          />
        </div>
        <div className="relative min-w-[200px]">
           <input 
             type="date" 
             value={dateFilter}
             onChange={(e) => setDateFilter(e.target.value)}
             className="w-full px-4 py-2 border border-slate-200 dark:border-slate-600 dark:bg-slate-700 dark:text-white rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-500 text-sm"
           />
        </div>
      </div>

      {/* Logs Table */}
      <div className="bg-white dark:bg-slate-800 rounded-xl shadow-sm border border-slate-200 dark:border-slate-700 overflow-hidden transition-colors">
        <div className="overflow-x-auto">
          <table className="w-full text-sm text-left">
            <thead className="bg-slate-50 dark:bg-slate-900 text-slate-500 dark:text-slate-400 uppercase text-xs font-semibold">
              <tr>
                <th className="px-6 py-4">Employee</th>
                <th className="px-6 py-4">Role / Dept</th>
                <th className="px-6 py-4">Date</th>
                <th className="px-6 py-4">Time In</th>
                <th className="px-6 py-4">Time Out</th>
                <th className="px-6 py-4">Status</th>
                <th className="px-6 py-4">Approved By</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-700">
              {filteredLogs.length === 0 ? (
                 <tr>
                    <td colSpan={7} className="px-6 py-8 text-center text-slate-500 dark:text-slate-400">
                      No attendance records found.
                    </td>
                 </tr>
              ) : (
                filteredLogs.map((log) => (
                  <tr key={log.id} className="hover:bg-slate-50 dark:hover:bg-slate-700 transition-colors">
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-3">
                        <img src={log.avatarUrl} alt="" className="w-8 h-8 rounded-full bg-slate-200 object-cover" />
                        <span className="font-medium text-slate-800 dark:text-slate-200">{log.employeeName}</span>
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <p className="text-slate-800 dark:text-white font-medium">{log.position}</p>
                      <p className="text-xs text-slate-500 dark:text-slate-400">{log.department}</p>
                    </td>
                    <td className="px-6 py-4 text-slate-600 dark:text-slate-300">
                      {formatDate(log.date)}
                    </td>
                    <td className="px-6 py-4 font-bold text-emerald-600 dark:text-emerald-400">
                      {formatTime(log.timeIn)}
                    </td>
                    <td className="px-6 py-4 text-slate-600 dark:text-slate-300">
                      {formatTime(log.timeOut)}
                    </td>
                    <td className="px-6 py-4">
                      <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-bold ${
                        log.status === 'Present' ? 'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400' :
                        log.status === 'Late' ? 'bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-400' :
                        'bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400'
                      }`}>
                        {log.status}
                      </span>
                    </td>
                    <td className="px-6 py-4">
                      {log.approvedBy ? (
                          <span className="text-xs font-medium text-slate-600 dark:text-slate-400 bg-slate-100 dark:bg-slate-700 px-2 py-1 rounded">
                              {log.approvedBy}
                          </span>
                      ) : (
                          <span className="text-xs text-slate-400 italic">Pending</span>
                      )}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
