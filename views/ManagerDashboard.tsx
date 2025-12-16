
import React, { useState, useEffect, useMemo } from 'react';
import { 
  Clock, Calendar, CheckCircle, XCircle, User, Users, 
  FileText, TrendingUp, AlertCircle, Play, Square, Briefcase, Megaphone
} from 'lucide-react';
import { Employee, AttendanceLog, ApplicationRequest, RequestStatus, Announcement } from '../types';

interface ManagerDashboardProps {
  currentUser: Employee;
  allEmployees: Employee[];
  requests: ApplicationRequest[];
  attendanceLogs: AttendanceLog[];
  todayLog?: AttendanceLog;
  onClockIn: () => void;
  onClockOut: () => void;
  onUpdateRequestStatus: (id: string, status: RequestStatus) => void;
  onVerifyAttendance: (logId: string) => void;
  announcements?: Announcement[];
}

export const ManagerDashboard: React.FC<ManagerDashboardProps> = ({ 
  currentUser, allEmployees, requests, attendanceLogs, todayLog, 
  onClockIn, onClockOut, onUpdateRequestStatus, onVerifyAttendance, announcements = []
}) => {
  const [currentTime, setCurrentTime] = useState(new Date());
  
  useEffect(() => {
    const timer = setInterval(() => setCurrentTime(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);

  // Helper for 12-hour format
  const formatTime = (timeStr: string | undefined | null) => {
      if (!timeStr) return '--:--';
      const [h, m] = timeStr.split(':');
      const hour = parseInt(h, 10);
      const ampm = hour >= 12 ? 'PM' : 'AM';
      const hour12 = hour % 12 || 12;
      return `${hour12}:${m} ${ampm}`;
  };

  // Helper for MM-DD-YYYY Date format
  const formatDate = (dateStr: string | Date) => {
      const d = new Date(dateStr);
      return d.toLocaleDateString('en-US', { year: 'numeric', month: '2-digit', day: '2-digit' }).replace(/\//g, '-');
  };

  // --- Personal Clock Logic ---
  const isClockedIn = !!todayLog && !todayLog.timeOut;

  // --- Team Logic ---
  // Filter employees who report to this manager
  const myTeam = useMemo(() => {
      return allEmployees.filter(emp => emp.approverId === currentUser.id);
  }, [allEmployees, currentUser.id]);

  const myTeamIds = myTeam.map(e => e.id);

  // Filter Pending Requests from Team
  const pendingTeamRequests = useMemo(() => {
      return requests.filter(req => 
          myTeamIds.includes(req.employeeId) && 
          req.status === RequestStatus.PENDING
      );
  }, [requests, myTeamIds]);

  // Filter Unverified Attendance from Team (excluding today usually, but for demo showing all)
  const unverifiedLogs = useMemo(() => {
      return attendanceLogs.filter(log => 
          myTeamIds.includes(log.employeeId) && 
          !log.verified &&
          log.timeOut !== null // Only verify completed logs
      );
  }, [attendanceLogs, myTeamIds]);

  // Team Stats
  const teamStats = useMemo(() => {
      const today = new Date().toISOString().split('T')[0];
      const todaysLogs = attendanceLogs.filter(l => myTeamIds.includes(l.employeeId) && l.date === today);
      
      return {
          present: todaysLogs.length,
          late: todaysLogs.filter(l => l.status === 'Late').length,
          total: myTeam.length
      };
  }, [attendanceLogs, myTeam, myTeamIds]);

  return (
    <div className="space-y-6 animate-in fade-in duration-500">
      
      {/* Top Section: Personal Context & Team Summary */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          
          {/* Personal Clock Widget (Mini) */}
          <div className="bg-white dark:bg-slate-800 rounded-xl shadow-sm border border-slate-200 dark:border-slate-700 p-6 flex flex-col justify-between relative overflow-hidden group">
              <div className="absolute right-0 top-0 p-4 opacity-5 group-hover:opacity-10 transition-opacity">
                  <Clock size={100} />
              </div>
              <div>
                  <p className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-1">My Status</p>
                  <h2 className="text-3xl font-bold text-slate-800 dark:text-white">
                      {currentTime.toLocaleTimeString('en-US', { hour: 'numeric', minute:'2-digit', hour12: true })}
                  </h2>
                  <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
                      {new Date().toLocaleDateString('en-US', { weekday: 'long', year: 'numeric', month: '2-digit', day: '2-digit' }).replace(/\//g, '-')}
                  </p>
              </div>
              <div className="mt-6">
                  <button 
                    onClick={isClockedIn ? onClockOut : onClockIn}
                    className={`w-full py-3 rounded-lg font-bold text-white flex items-center justify-center gap-2 transition-all ${
                        isClockedIn 
                        ? 'bg-red-500 hover:bg-red-600 shadow-red-500/20 shadow-lg' 
                        : 'bg-emerald-600 hover:bg-emerald-700 shadow-emerald-600/20 shadow-lg'
                    }`}
                  >
                      {isClockedIn ? <Square size={18} fill="currentColor"/> : <Play size={18} fill="currentColor"/>}
                      {isClockedIn ? 'Clock Out' : 'Clock In'}
                  </button>
              </div>
          </div>

          {/* Team Pulse Widget */}
          <div className="lg:col-span-2 bg-gradient-to-br from-slate-800 to-slate-900 rounded-xl shadow-lg p-6 text-white flex flex-col justify-between">
              <div className="flex justify-between items-start">
                  <div>
                      <h3 className="text-xl font-bold flex items-center gap-2">
                          <Users size={20} className="text-emerald-400" /> Team Pulse
                      </h3>
                      <p className="text-slate-400 text-sm mt-1">Overview of {myTeam.length} direct reports.</p>
                  </div>
                  <div className="flex gap-2">
                      <div className="text-center px-4 py-2 bg-white/10 rounded-lg backdrop-blur-sm">
                          <p className="text-2xl font-bold text-emerald-400">{teamStats.present}</p>
                          <p className="text-[10px] uppercase text-slate-300">Present</p>
                      </div>
                      <div className="text-center px-4 py-2 bg-white/10 rounded-lg backdrop-blur-sm">
                          <p className="text-2xl font-bold text-amber-400">{teamStats.late}</p>
                          <p className="text-[10px] uppercase text-slate-300">Late</p>
                      </div>
                      <div className="text-center px-4 py-2 bg-white/10 rounded-lg backdrop-blur-sm">
                          <p className="text-2xl font-bold text-slate-200">{teamStats.total - teamStats.present}</p>
                          <p className="text-[10px] uppercase text-slate-300">Absent</p>
                      </div>
                  </div>
              </div>
              
              <div className="mt-6">
                  <p className="text-xs font-bold text-slate-500 uppercase mb-3">Team Members</p>
                  <div className="flex -space-x-2 overflow-hidden">
                      {myTeam.slice(0, 7).map((member) => (
                          <img 
                            key={member.id}
                            className="inline-block h-10 w-10 rounded-full ring-2 ring-slate-800 object-cover"
                            src={member.avatarUrl}
                            alt={member.firstName}
                            title={`${member.firstName} ${member.lastName}`}
                          />
                      ))}
                      {myTeam.length > 7 && (
                          <div className="h-10 w-10 rounded-full bg-slate-700 ring-2 ring-slate-800 flex items-center justify-center text-xs font-bold">
                              +{myTeam.length - 7}
                          </div>
                      )}
                  </div>
              </div>
          </div>
      </div>

      {/* Announcements Widget for Managers */}
      <div className="bg-indigo-900 dark:bg-indigo-950 rounded-xl shadow-md p-5 text-white flex flex-col md:flex-row gap-4 items-center justify-between border border-indigo-800">
          <div className="flex items-center gap-3">
              <div className="p-3 bg-indigo-800 rounded-full">
                  <Megaphone size={20} className="text-indigo-200" />
              </div>
              <div>
                  <h4 className="font-bold text-sm">Company Announcements</h4>
                  {announcements.length > 0 ? (
                      <p className="text-xs text-indigo-200 mt-0.5">{announcements[0].title}: {announcements[0].content.substring(0, 60)}...</p>
                  ) : (
                      <p className="text-xs text-indigo-200 mt-0.5">No active announcements at this time.</p>
                  )}
              </div>
          </div>
          {announcements.length > 0 && (
              <span className="text-[10px] bg-indigo-800 px-2 py-1 rounded-lg text-indigo-200 whitespace-nowrap">
                  {formatDate(announcements[0].date)}
              </span>
          )}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          
          {/* Request Approvals Widget */}
          <div className="bg-white dark:bg-slate-800 rounded-xl shadow-sm border border-slate-200 dark:border-slate-700 flex flex-col h-[500px]">
              <div className="p-5 border-b border-slate-100 dark:border-slate-700 flex justify-between items-center bg-amber-50 dark:bg-amber-900/10">
                  <h3 className="font-bold text-amber-800 dark:text-amber-500 flex items-center gap-2">
                      <FileText size={18} /> Pending Requests
                  </h3>
                  <span className="bg-amber-100 text-amber-800 text-xs font-bold px-2 py-1 rounded-full">
                      {pendingTeamRequests.length}
                  </span>
              </div>
              <div className="flex-1 overflow-y-auto p-4 space-y-3">
                  {pendingTeamRequests.length === 0 ? (
                      <div className="h-full flex flex-col items-center justify-center text-slate-400">
                          <CheckCircle size={48} className="mb-2 opacity-20" />
                          <p className="text-sm">All requests handled.</p>
                      </div>
                  ) : (
                      pendingTeamRequests.map((req) => (
                          <div key={req.id} className="bg-slate-50 dark:bg-slate-700/30 p-4 rounded-xl border border-slate-100 dark:border-slate-700 hover:border-amber-200 dark:hover:border-amber-700 transition-colors group">
                              <div className="flex justify-between items-start mb-2">
                                  <div className="flex items-center gap-2">
                                      <div className="w-8 h-8 rounded-full bg-amber-100 text-amber-600 flex items-center justify-center font-bold text-xs">
                                          {req.employeeName.charAt(0)}
                                      </div>
                                      <div>
                                          <p className="text-sm font-bold text-slate-800 dark:text-white">{req.employeeName}</p>
                                          <p className="text-xs text-slate-500 dark:text-slate-400">{req.type}</p>
                                      </div>
                                  </div>
                                  <span className="text-[10px] text-slate-400">{formatDate(req.dateFiled)}</span>
                              </div>
                              <div className="bg-white dark:bg-slate-800 p-2 rounded-lg border border-slate-100 dark:border-slate-600 text-xs text-slate-600 dark:text-slate-300 mb-3">
                                  {req.details.reason || req.details.leaveType || req.details.overtimeType}
                                  {req.details.startDate && <div className="mt-1 font-semibold text-slate-500">{formatDate(req.details.startDate)} {req.details.endDate ? `- ${formatDate(req.details.endDate)}` : ''}</div>}
                              </div>
                              <div className="flex gap-2">
                                  <button 
                                    onClick={() => onUpdateRequestStatus(req.id, RequestStatus.APPROVED)}
                                    className="flex-1 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold py-2 rounded-lg transition flex items-center justify-center gap-1"
                                  >
                                      <CheckCircle size={14} /> Approve
                                  </button>
                                  <button 
                                    onClick={() => onUpdateRequestStatus(req.id, RequestStatus.REJECTED)}
                                    className="flex-1 bg-white dark:bg-slate-700 border border-slate-200 dark:border-slate-600 text-slate-600 dark:text-slate-300 hover:text-red-600 hover:border-red-200 text-xs font-bold py-2 rounded-lg transition flex items-center justify-center gap-1"
                                  >
                                      <XCircle size={14} /> Reject
                                  </button>
                              </div>
                          </div>
                      ))
                  )}
              </div>
          </div>

          {/* Attendance Verification Widget */}
          <div className="bg-white dark:bg-slate-800 rounded-xl shadow-sm border border-slate-200 dark:border-slate-700 flex flex-col h-[500px]">
              <div className="p-5 border-b border-slate-100 dark:border-slate-700 bg-emerald-50 dark:bg-emerald-900/10 flex justify-between items-center">
                  <h3 className="font-bold text-emerald-800 dark:text-emerald-500 flex items-center gap-2">
                      <TrendingUp size={18} /> Attendance Verification
                  </h3>
                  <span className="bg-emerald-100 text-emerald-800 text-xs font-bold px-2 py-1 rounded-full">
                      {unverifiedLogs.length}
                  </span>
              </div>
              <div className="flex-1 overflow-y-auto p-0">
                  <table className="w-full text-sm text-left">
                      <thead className="bg-slate-50 dark:bg-slate-900 text-slate-500 dark:text-slate-400 uppercase text-xs font-semibold sticky top-0">
                          <tr>
                              <th className="px-4 py-3">Employee</th>
                              <th className="px-4 py-3">Date</th>
                              <th className="px-4 py-3">Shift</th>
                              <th className="px-4 py-3 text-right">Action</th>
                          </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100 dark:divide-slate-700">
                          {unverifiedLogs.length === 0 ? (
                              <tr>
                                  <td colSpan={4} className="px-6 py-12 text-center text-slate-500 dark:text-slate-400">
                                      <div className="flex flex-col items-center gap-2">
                                          <CheckCircle size={48} className="mb-2 opacity-20 text-emerald-500" />
                                          <p className="text-sm">All logs verified.</p>
                                      </div>
                                  </td>
                              </tr>
                          ) : (
                              unverifiedLogs.map((log) => {
                                  const emp = myTeam.find(e => e.id === log.employeeId);
                                  return (
                                      <tr key={log.id} className="hover:bg-slate-50 dark:hover:bg-slate-700/50 transition-colors">
                                          <td className="px-4 py-3">
                                              <div className="flex items-center gap-2">
                                                  <img src={emp?.avatarUrl} className="w-6 h-6 rounded-full bg-slate-200" alt=""/>
                                                  <span className="font-medium text-slate-800 dark:text-white text-xs">{emp?.firstName} {emp?.lastName}</span>
                                              </div>
                                          </td>
                                          <td className="px-4 py-3 text-slate-600 dark:text-slate-300 text-xs">
                                              {formatDate(log.date)}
                                          </td>
                                          <td className="px-4 py-3">
                                              <div className="text-xs">
                                                  <span className="text-emerald-600 font-bold">{formatTime(log.timeIn)}</span> - <span className="text-slate-500">{formatTime(log.timeOut)}</span>
                                              </div>
                                              <span className={`text-[10px] px-1.5 rounded ${
                                                  log.status === 'Late' ? 'bg-amber-100 text-amber-700' : 'bg-slate-100 text-slate-600'
                                              }`}>{log.status}</span>
                                          </td>
                                          <td className="px-4 py-3 text-right">
                                              <button 
                                                onClick={() => onVerifyAttendance(log.id)}
                                                className="bg-emerald-100 dark:bg-emerald-900/30 text-emerald-700 dark:text-emerald-400 hover:bg-emerald-200 dark:hover:bg-emerald-800 px-3 py-1.5 rounded text-xs font-bold transition"
                                              >
                                                  Verify
                                              </button>
                                          </td>
                                      </tr>
                                  );
                              })
                          )}
                      </tbody>
                  </table>
              </div>
          </div>

      </div>
    </div>
  );
};
