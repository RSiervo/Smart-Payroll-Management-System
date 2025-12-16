
import React, { useState, useMemo } from 'react';
import { Calendar, Clock, CheckCircle, AlertTriangle, XCircle, Filter, UserCheck } from 'lucide-react';
import { AttendanceLog, Employee } from '../types';

interface EmployeeAttendanceProps {
  logs: AttendanceLog[];
  currentUser: Employee;
}

export const EmployeeAttendance: React.FC<EmployeeAttendanceProps> = ({ logs, currentUser }) => {
  const [selectedDate, setSelectedDate] = useState(new Date().toISOString().slice(0, 7)); // YYYY-MM

  const myLogs = useMemo(() => {
    return logs
      .filter(log => log.employeeId === currentUser.id)
      .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
  }, [logs, currentUser.id]);

  const filteredLogs = useMemo(() => {
    if (!selectedDate) return myLogs;
    return myLogs.filter(log => log.date.startsWith(selectedDate));
  }, [myLogs, selectedDate]);

  // Stats calculation
  const stats = useMemo(() => {
    return {
      present: filteredLogs.filter(l => l.status === 'Present').length,
      late: filteredLogs.filter(l => l.status === 'Late').length,
      absent: filteredLogs.filter(l => l.status === 'Absent').length,
      // Calculate average hours? simpler to just count days for now
    };
  }, [filteredLogs]);

  // Helper to format 12h time
  const formatTime = (time: string | null) => {
    if (!time) return '--:--';
    const [h, m] = time.split(':');
    const hour = parseInt(h, 10);
    const ampm = hour >= 12 ? 'PM' : 'AM';
    const hour12 = hour % 12 || 12;
    return `${hour12}:${m} ${ampm}`;
  };

  // Helper for MM-DD-YYYY Date format
  const formatDate = (dateStr: string) => {
      const d = new Date(dateStr);
      return d.toLocaleDateString('en-US', { year: 'numeric', month: '2-digit', day: '2-digit' }).replace(/\//g, '-');
  };

  return (
     <div className="space-y-6 animate-in fade-in duration-500">
        <div className="flex flex-col md:flex-row justify-between items-end md:items-center gap-4">
            <div>
                <h2 className="text-2xl font-bold text-slate-800 dark:text-white">My Attendance Log</h2>
                <p className="text-slate-500 dark:text-slate-400">Track your daily time-in and time-out history.</p>
            </div>
            <div className="flex items-center gap-2 bg-white dark:bg-slate-800 p-1.5 rounded-lg border border-slate-200 dark:border-slate-700 shadow-sm">
                <Calendar size={16} className="text-slate-400 ml-2" />
                <input 
                    type="month" 
                    value={selectedDate}
                    onChange={(e) => setSelectedDate(e.target.value)}
                    className="bg-transparent border-none text-sm text-slate-700 dark:text-slate-200 focus:ring-0 cursor-pointer outline-none"
                />
            </div>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="bg-white dark:bg-slate-800 p-4 rounded-xl border border-slate-200 dark:border-slate-700 shadow-sm flex items-center gap-4 transition-colors">
                <div className="p-3 bg-green-100 dark:bg-green-900/30 text-green-600 dark:text-green-400 rounded-full">
                    <CheckCircle size={24} />
                </div>
                <div>
                    <p className="text-xs font-bold text-slate-400 uppercase">On Time</p>
                    <h3 className="text-2xl font-bold text-slate-800 dark:text-white">{stats.present} <span className="text-sm font-normal text-slate-400">days</span></h3>
                </div>
            </div>
            <div className="bg-white dark:bg-slate-800 p-4 rounded-xl border border-slate-200 dark:border-slate-700 shadow-sm flex items-center gap-4 transition-colors">
                <div className="p-3 bg-amber-100 dark:bg-amber-900/30 text-amber-600 dark:text-amber-400 rounded-full">
                    <Clock size={24} />
                </div>
                <div>
                    <p className="text-xs font-bold text-slate-400 uppercase">Late Arrivals</p>
                    <h3 className="text-2xl font-bold text-slate-800 dark:text-white">{stats.late} <span className="text-sm font-normal text-slate-400">days</span></h3>
                </div>
            </div>
            <div className="bg-white dark:bg-slate-800 p-4 rounded-xl border border-slate-200 dark:border-slate-700 shadow-sm flex items-center gap-4 transition-colors">
                <div className="p-3 bg-red-100 dark:bg-red-900/30 text-red-600 dark:text-red-400 rounded-full">
                    <AlertTriangle size={24} />
                </div>
                <div>
                    <p className="text-xs font-bold text-slate-400 uppercase">Absences/Issues</p>
                    <h3 className="text-2xl font-bold text-slate-800 dark:text-white">{stats.absent} <span className="text-sm font-normal text-slate-400">days</span></h3>
                </div>
            </div>
        </div>

        {/* Table */}
        <div className="bg-white dark:bg-slate-800 rounded-xl shadow-sm border border-slate-200 dark:border-slate-700 overflow-hidden transition-colors">
            <div className="overflow-x-auto">
                <table className="w-full text-sm text-left">
                    <thead className="bg-slate-50 dark:bg-slate-900 text-slate-500 dark:text-slate-400 uppercase text-xs font-semibold">
                        <tr>
                            <th className="px-6 py-4">Date</th>
                            <th className="px-6 py-4">Time In</th>
                            <th className="px-6 py-4">Time Out</th>
                            <th className="px-6 py-4">Status</th>
                            <th className="px-6 py-4">Approval Status</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100 dark:divide-slate-700">
                        {filteredLogs.length === 0 ? (
                            <tr>
                                <td colSpan={5} className="px-6 py-8 text-center text-slate-500 dark:text-slate-400">
                                    No logs found for this period.
                                </td>
                            </tr>
                        ) : (
                            filteredLogs.map(log => (
                                <tr key={log.id} className="hover:bg-slate-50 dark:hover:bg-slate-700 transition-colors">
                                    <td className="px-6 py-4 font-medium text-slate-800 dark:text-white">
                                        {formatDate(log.date)}
                                    </td>
                                    <td className="px-6 py-4 text-emerald-600 dark:text-emerald-400 font-medium">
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
                                        {log.verified && log.approvedBy ? (
                                            <div className="flex flex-col">
                                                <span className="flex items-center gap-1 text-xs text-green-600 dark:text-green-400 font-medium">
                                                    <CheckCircle size={14} /> Approved
                                                </span>
                                                <span className="text-[10px] text-slate-400">by {log.approvedBy}</span>
                                            </div>
                                        ) : log.verified ? (
                                             <span className="flex items-center gap-1 text-xs text-slate-400">
                                                <CheckCircle size={14} /> System Verified
                                            </span>
                                        ) : (
                                            <span className="flex items-center gap-1 text-xs text-amber-500 bg-amber-50 dark:bg-amber-900/20 px-2 py-1 rounded w-fit">
                                                <AlertTriangle size={14} /> Pending Approval
                                            </span>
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
