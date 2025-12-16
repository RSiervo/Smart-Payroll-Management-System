
import React, { useState, useEffect, useMemo } from 'react';
import { 
  Clock, Calendar, AlertCircle, Coffee, ArrowRight, Play, Square, 
  Briefcase, FileText, Banknote, HelpCircle, Activity, TrendingUp, Sun, Moon, CheckCircle, Gift, Award, Megaphone
} from 'lucide-react';
import { Employee, AttendanceLog, Announcement } from '../types';

interface EmployeeDashboardProps {
  employee: Employee;
  allEmployees: Employee[];
  todayLog?: AttendanceLog;
  logs?: AttendanceLog[];
  onClockIn: () => void;
  onClockOut: () => void;
  onNavigate?: (view: string) => void;
  announcements?: Announcement[];
}

export const EmployeeDashboard: React.FC<EmployeeDashboardProps> = ({ 
  employee, allEmployees, todayLog, logs = [], onClockIn, onClockOut, onNavigate, announcements = []
}) => {
  const [currentTime, setCurrentTime] = useState(new Date());
  const [duration, setDuration] = useState('00:00:00');
  
  // Real-time clock effect
  useEffect(() => {
    const timer = setInterval(() => setCurrentTime(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);

  // Duration Timer Logic
  useEffect(() => {
    let timer: ReturnType<typeof setInterval>;
    if (todayLog && !todayLog.timeOut && todayLog.timeIn) {
        // Parse timeIn (HH:MM) to date object for today
        const [hours, minutes] = todayLog.timeIn.split(':').map(Number);
        const startTime = new Date();
        startTime.setHours(hours, minutes, 0, 0);

        const updateDuration = () => {
            const now = new Date();
            const diff = now.getTime() - startTime.getTime();
            
            if (diff > 0) {
                const h = Math.floor(diff / (1000 * 60 * 60));
                const m = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));
                const s = Math.floor((diff % (1000 * 60)) / 1000);
                setDuration(
                    `${h.toString().padStart(2, '0')}:${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`
                );
            }
        };

        timer = setInterval(updateDuration, 1000);
        updateDuration(); // Initial call
    } else {
        setDuration('00:00:00');
    }
    return () => clearInterval(timer);
  }, [todayLog]);

  // Determine greeting
  const hour = currentTime.getHours();
  const greeting = hour < 12 ? 'Good Morning' : hour < 18 ? 'Good Afternoon' : 'Good Evening';
  const GreetingIcon = hour < 18 ? Sun : Moon;

  const isClockedIn = !!todayLog && !todayLog.timeOut;
  const isShiftFinished = !!todayLog && !!todayLog.timeOut;

  // Helper to format 24h string to 12h
  const formatTimeStr = (timeStr: string | undefined | null) => {
      if (!timeStr) return '';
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

  // Mock Estimate Earnings (Daily Rate / 8 * hours worked today)
  const hourlyRate = (employee.baseSalary / 261) / 8;
  const [workedHours, workedMinutes] = duration.split(':').map(Number);
  const estimatedEarnings = isClockedIn ? (hourlyRate * (workedHours + workedMinutes/60)).toFixed(2) : '0.00';

  // Recent logs processing (last 5)
  const recentActivity = logs
    .filter(l => l.id !== todayLog?.id) // Exclude today if needed, or include
    .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())
    .slice(0, 4);

  // Events & Announcements Logic
  const upcomingEvents = useMemo(() => {
      const today = new Date();
      const currentMonth = today.getMonth() + 1;
      const currentDay = today.getDate();
      
      const events = allEmployees
        .filter(emp => {
            const birthMonth = parseInt(emp.birthDate.split('-')[1]);
            const joinMonth = parseInt(emp.joinDate.split('-')[1]);
            return (birthMonth === currentMonth || joinMonth === currentMonth) && emp.status === 'Active';
        })
        .map(emp => {
            const birthMonth = parseInt(emp.birthDate.split('-')[1]);
            const isBirthday = birthMonth === currentMonth;
            const dateStr = isBirthday ? emp.birthDate : emp.joinDate;
            const day = parseInt(dateStr.split('-')[2]);
            
            // Calculate years for anniversary
            const joinYear = parseInt(emp.joinDate.split('-')[0]);
            const years = today.getFullYear() - joinYear;

            return {
                id: emp.id,
                name: `${emp.firstName} ${emp.lastName}`,
                type: isBirthday ? 'Birthday' : 'Work Anniversary',
                date: dateStr,
                day: day,
                years: years,
                isToday: day === currentDay
            };
        })
        .sort((a, b) => a.day - b.day)
        .slice(0, 3); // Limit to 3 events

      return events;
  }, [allEmployees]);

  return (
    <div className="space-y-6 animate-in fade-in duration-500">
      
      {/* Welcome Hero */}
      <div className="relative rounded-3xl overflow-hidden bg-slate-900 shadow-2xl">
         {/* Background Elements */}
         <div className="absolute top-0 right-0 w-[300px] h-[300px] bg-emerald-500/20 rounded-full blur-3xl -translate-y-1/2 translate-x-1/2"></div>
         <div className="absolute bottom-0 left-0 w-[200px] h-[200px] bg-teal-500/10 rounded-full blur-3xl translate-y-1/2 -translate-x-1/2"></div>
         
         <div className="relative z-10 p-8 md:p-10 flex flex-col md:flex-row justify-between items-center gap-6">
            <div>
                <div className="flex items-center gap-2 text-emerald-400 font-medium mb-1">
                    <GreetingIcon size={18} />
                    <span className="uppercase text-xs tracking-wider">Employee Portal</span>
                </div>
                <h1 className="text-3xl md:text-4xl font-bold text-white mb-2">
                    {greeting}, {employee.firstName}
                </h1>
                <p className="text-slate-400 max-w-md">
                    You have <span className="text-white font-bold">12.5 leave credits</span> available. Your next payout is scheduled for <span className="text-white font-bold">10-30-2023</span>.
                </p>
                
                <div className="flex gap-4 mt-6">
                    <div className="bg-white/10 backdrop-blur-md px-4 py-2 rounded-lg border border-white/10">
                        <p className="text-xs text-slate-400 uppercase">Current Time</p>
                        <p className="text-xl font-mono text-white font-bold">
                            {currentTime.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit', hour12: true })}
                        </p>
                    </div>
                    <div className="bg-white/10 backdrop-blur-md px-4 py-2 rounded-lg border border-white/10 hidden sm:block">
                        <p className="text-xs text-slate-400 uppercase">Today's Date</p>
                        <p className="text-lg text-white font-medium">
                            {formatDate(currentTime)}
                        </p>
                    </div>
                </div>
            </div>

            {/* Quick Actions Grid */}
            <div className="grid grid-cols-2 gap-3 w-full md:w-auto">
                 <button 
                    onClick={() => onNavigate?.('app-leave')} 
                    className="flex items-center gap-3 bg-white/10 hover:bg-white/20 backdrop-blur-sm border border-white/10 px-5 py-3 rounded-xl transition text-left group"
                 >
                     <div className="bg-emerald-500/20 p-2 rounded-lg text-emerald-400 group-hover:text-emerald-300">
                         <Calendar size={18} />
                     </div>
                     <div>
                         <p className="text-xs text-slate-300">Apply for</p>
                         <p className="text-sm font-bold text-white">Leave</p>
                     </div>
                 </button>
                 <button 
                    onClick={() => onNavigate?.('app-overtime')}
                    className="flex items-center gap-3 bg-white/10 hover:bg-white/20 backdrop-blur-sm border border-white/10 px-5 py-3 rounded-xl transition text-left group"
                 >
                     <div className="bg-amber-500/20 p-2 rounded-lg text-amber-400 group-hover:text-amber-300">
                         <Clock size={18} />
                     </div>
                     <div>
                         <p className="text-xs text-slate-300">File for</p>
                         <p className="text-sm font-bold text-white">Overtime</p>
                     </div>
                 </button>
                 <button 
                    onClick={() => onNavigate?.('portal-payslips')}
                    className="flex items-center gap-3 bg-white/10 hover:bg-white/20 backdrop-blur-sm border border-white/10 px-5 py-3 rounded-xl transition text-left group"
                 >
                     <div className="bg-blue-500/20 p-2 rounded-lg text-blue-400 group-hover:text-blue-300">
                         <Banknote size={18} />
                     </div>
                     <div>
                         <p className="text-xs text-slate-300">View My</p>
                         <p className="text-sm font-bold text-white">Payslips</p>
                     </div>
                 </button>
                 <button 
                    onClick={() => onNavigate?.('app-ob')}
                    className="flex items-center gap-3 bg-white/10 hover:bg-white/20 backdrop-blur-sm border border-white/10 px-5 py-3 rounded-xl transition text-left group"
                 >
                     <div className="bg-purple-500/20 p-2 rounded-lg text-purple-400 group-hover:text-purple-300">
                         <Briefcase size={18} />
                     </div>
                     <div>
                         <p className="text-xs text-slate-300">Official</p>
                         <p className="text-sm font-bold text-white">Business</p>
                     </div>
                 </button>
            </div>
         </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
         {/* Main Action Column */}
         <div className="lg:col-span-2 space-y-6">
            
            {/* Live Attendance Tracker */}
            <div className="bg-white dark:bg-slate-800 rounded-2xl shadow-sm border border-slate-200 dark:border-slate-700 p-1 overflow-hidden">
                <div className="bg-slate-50 dark:bg-slate-900/50 p-6 rounded-xl border border-slate-100 dark:border-slate-700/50 flex flex-col sm:flex-row items-center justify-between gap-8">
                    
                    <div className="flex flex-col items-center sm:items-start text-center sm:text-left">
                        <div className="flex items-center gap-2 mb-2">
                            <span className={`w-2 h-2 rounded-full ${isClockedIn ? 'bg-green-500 animate-pulse' : 'bg-slate-400'}`}></span>
                            <span className="text-xs font-bold uppercase text-slate-500 dark:text-slate-400 tracking-wider">
                                {isClockedIn ? 'Currently Working' : isShiftFinished ? 'Shift Completed' : 'Not Clocked In'}
                            </span>
                        </div>
                        
                        {isClockedIn ? (
                            <div>
                                <h2 className="text-4xl font-mono font-bold text-slate-800 dark:text-white tracking-tight tabular-nums">
                                    {duration}
                                </h2>
                                <p className="text-xs text-slate-400 mt-1">Started at {formatTimeStr(todayLog?.timeIn)}</p>
                            </div>
                        ) : (
                            <div>
                                <h2 className="text-2xl font-bold text-slate-400 dark:text-slate-500">Ready to start?</h2>
                                <p className="text-xs text-slate-400 mt-1">Record your attendance now.</p>
                            </div>
                        )}
                    </div>

                    {!isShiftFinished ? (
                      <button 
                        onClick={isClockedIn ? onClockOut : onClockIn}
                        className={`
                            relative overflow-hidden group w-full sm:w-auto px-8 py-4 rounded-xl font-bold text-white transition-all transform hover:scale-[1.02] active:scale-95 shadow-xl flex items-center justify-center gap-3
                            ${isClockedIn 
                                ? 'bg-gradient-to-r from-red-500 to-red-600 shadow-red-500/30' 
                                : 'bg-gradient-to-r from-emerald-500 to-emerald-600 shadow-emerald-500/30'}
                        `}
                      >
                        <div className="absolute inset-0 bg-white/20 group-hover:translate-x-full transition-transform duration-500 -skew-x-12 -translate-x-full"></div>
                        {isClockedIn ? <Square fill="currentColor" size={20} /> : <Play fill="currentColor" size={20} />}
                        <span>{isClockedIn ? 'Time Out' : 'Time In'}</span>
                      </button>
                    ) : (
                      <div className="px-8 py-4 rounded-xl font-bold text-slate-500 bg-slate-200 dark:bg-slate-700 flex items-center gap-2 cursor-not-allowed opacity-75">
                          <CheckCircle size={20} /> Done for Today
                      </div>
                    )}
                </div>
                
                {/* Stats Footer in Card */}
                {isClockedIn && (
                    <div className="px-6 py-3 bg-white dark:bg-slate-800 flex justify-between items-center border-t border-slate-100 dark:border-slate-700">
                        <div className="flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
                            <TrendingUp size={14} className="text-emerald-500"/>
                            Est. Earnings Today: <span className="font-bold text-emerald-600 dark:text-emerald-400">₱{estimatedEarnings}</span>
                        </div>
                        <div className="text-xs text-slate-400">Based on regular hourly rate</div>
                    </div>
                )}
            </div>

            {/* Recent Activity Timeline */}
            <div className="bg-white dark:bg-slate-800 rounded-2xl shadow-sm border border-slate-200 dark:border-slate-700 p-6 transition-colors">
                 <div className="flex justify-between items-center mb-6">
                    <h3 className="font-bold text-slate-800 dark:text-white flex items-center gap-2">
                        <Activity size={18} className="text-slate-400" /> Recent Activity
                    </h3>
                    <button onClick={() => onNavigate?.('portal-attendance')} className="text-xs font-bold text-emerald-600 hover:underline">View All</button>
                 </div>
                 
                 <div className="space-y-0 relative">
                    {/* Vertical Line */}
                    <div className="absolute left-[19px] top-2 bottom-4 w-0.5 bg-slate-100 dark:bg-slate-700"></div>

                    {recentActivity.length === 0 ? (
                        <p className="text-center text-slate-400 py-4 text-sm">No recent activity found.</p>
                    ) : (
                        recentActivity.map((log, idx) => (
                            <div key={log.id} className="relative flex items-start gap-4 pb-6 last:pb-0 group">
                                <div className={`w-10 h-10 rounded-full border-4 border-white dark:border-slate-800 flex items-center justify-center shrink-0 z-10 transition-colors ${
                                    log.status === 'Present' ? 'bg-emerald-100 text-emerald-600' :
                                    log.status === 'Late' ? 'bg-amber-100 text-amber-600' : 'bg-red-100 text-red-600'
                                }`}>
                                    <Clock size={16} />
                                </div>
                                <div className="flex-1 bg-slate-50 dark:bg-slate-900/50 p-3 rounded-xl border border-slate-100 dark:border-slate-700 group-hover:border-emerald-200 dark:group-hover:border-emerald-900/50 transition-colors">
                                    <div className="flex justify-between items-start">
                                        <p className="text-sm font-bold text-slate-700 dark:text-slate-200">
                                            {formatDate(log.date)}
                                        </p>
                                        <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full uppercase ${
                                            log.status === 'Present' ? 'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400' :
                                            log.status === 'Late' ? 'bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-400' : 
                                            'bg-red-100 text-red-700'
                                        }`}>{log.status}</span>
                                    </div>
                                    <div className="flex gap-4 mt-2 text-xs text-slate-500 dark:text-slate-400">
                                        <span>In: <b className="text-slate-700 dark:text-slate-300">{formatTimeStr(log.timeIn)}</b></span>
                                        <span>Out: <b className="text-slate-700 dark:text-slate-300">{formatTimeStr(log.timeOut) || '--:--'}</b></span>
                                    </div>
                                </div>
                            </div>
                        ))
                    )}
                 </div>
            </div>
         </div>

         {/* Side Widget Column */}
         <div className="space-y-6">
            {/* Announcement & Events Card */}
            <div className="bg-gradient-to-br from-indigo-600 to-indigo-800 rounded-2xl p-6 text-white shadow-md relative overflow-hidden group">
                <div className="absolute top-0 right-0 p-4 opacity-10 group-hover:opacity-20 transition-opacity">
                    <Megaphone size={80} />
                </div>
                <div className="relative z-10">
                    <h3 className="font-bold text-lg mb-4 flex items-center gap-2">
                        <Megaphone size={20} className="text-indigo-200" /> Announcements
                    </h3>
                    <div className="space-y-3">
                        {/* Company Announcements */}
                        {announcements.length > 0 ? announcements.map((ann, idx) => (
                            <div key={idx} className="bg-white/10 p-3 rounded-xl backdrop-blur-sm border border-white/5 hover:bg-white/15 transition cursor-pointer">
                                <div className="flex justify-between items-start mb-1">
                                    <span className={`text-[10px] font-bold px-2 py-0.5 rounded ${
                                        ann.type === 'Urgent' ? 'bg-red-500/50 text-white' : 
                                        ann.type === 'HR' ? 'bg-indigo-500/50 text-indigo-100' : 
                                        'bg-slate-500/50 text-slate-200'
                                    }`}>{ann.type.toUpperCase()}</span>
                                    <span className="text-[10px] text-indigo-200">{formatDate(ann.date)}</span>
                                </div>
                                <p className="text-sm font-bold leading-tight">{ann.title}</p>
                                <p className="text-xs text-slate-300 mt-1 line-clamp-2">{ann.content}</p>
                            </div>
                        )) : (
                            <div className="text-center py-2 text-xs text-indigo-200">No new announcements.</div>
                        )}

                        {/* Dynamic Events */}
                        {upcomingEvents.map((event, idx) => (
                            <div key={idx} className="bg-white/10 p-3 rounded-xl backdrop-blur-sm border border-white/5 hover:bg-white/15 transition cursor-pointer flex items-center gap-3">
                                <div className={`p-2 rounded-full shrink-0 ${event.type === 'Birthday' ? 'bg-pink-500/20 text-pink-300' : 'bg-amber-500/20 text-amber-300'}`}>
                                    {event.type === 'Birthday' ? <Gift size={16} /> : <Award size={16} />}
                                </div>
                                <div className="flex-1">
                                    <div className="flex justify-between items-center mb-0.5">
                                        <p className="text-[10px] font-bold uppercase text-slate-300 tracking-wider">
                                            {event.type}
                                        </p>
                                        <span className={`text-[10px] px-1.5 py-0.5 rounded ${event.isToday ? 'bg-emerald-500/80 text-white font-bold' : 'text-slate-400'}`}>
                                            {event.isToday ? 'TODAY' : `OCT ${event.day}`}
                                        </span>
                                    </div>
                                    <p className="text-sm font-medium leading-tight text-white">{event.name}</p>
                                    {event.type === 'Work Anniversary' && (
                                        <p className="text-[10px] text-indigo-200 mt-0.5">{event.years} Year{event.years > 1 ? 's' : ''} with us</p>
                                    )}
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            </div>

            {/* Next Shift */}
            <div className="bg-white dark:bg-slate-800 rounded-2xl shadow-sm border border-slate-200 dark:border-slate-700 p-6 transition-colors">
               <h3 className="font-bold text-slate-800 dark:text-white mb-4 flex items-center gap-2">
                  <Coffee className="text-amber-500" size={18} /> Next Shift
               </h3>
               <div className="flex items-center gap-4">
                  <div className="bg-slate-100 dark:bg-slate-700 p-4 rounded-xl text-center min-w-[70px]">
                     <p className="text-xs font-bold text-slate-500 dark:text-slate-400">OCT</p>
                     <p className="text-2xl font-bold text-slate-800 dark:text-white">27</p>
                  </div>
                  <div>
                     <p className="font-bold text-slate-800 dark:text-white">Regular Shift</p>
                     <p className="text-sm text-slate-500 dark:text-slate-400">08:00 AM - 05:00 PM</p>
                     <div className="mt-2 flex gap-2">
                         <span className="text-[10px] px-2 py-0.5 bg-slate-100 dark:bg-slate-700 rounded text-slate-600 dark:text-slate-300">Onsite</span>
                     </div>
                  </div>
               </div>
               <button className="w-full mt-5 flex items-center justify-center gap-2 text-sm text-slate-600 dark:text-slate-300 font-medium hover:bg-slate-50 dark:hover:bg-slate-700 p-2 rounded-lg transition border border-dashed border-slate-300 dark:border-slate-600">
                  View Full Schedule <ArrowRight size={14} />
               </button>
            </div>

            {/* Help Widget */}
            <div className="bg-emerald-50 dark:bg-emerald-900/10 rounded-2xl p-5 border border-emerald-100 dark:border-emerald-900/30 flex items-center gap-4">
                <div className="bg-emerald-100 dark:bg-emerald-900/30 p-3 rounded-full text-emerald-600 dark:text-emerald-400">
                    <HelpCircle size={24} />
                </div>
                <div>
                    <p className="text-sm font-bold text-emerald-900 dark:text-emerald-200">Need Assistance?</p>
                    <p className="text-xs text-emerald-700 dark:text-emerald-400 mt-0.5">Contact HR or use the AI Assistant for quick answers.</p>
                </div>
            </div>
         </div>
      </div>
    </div>
  );
};
