
import React, { useState, useEffect } from 'react';
import { 
  Calendar, Clock, MapPin, FileText, CheckCircle, XCircle, 
  AlertTriangle, Send, Briefcase, Home, Shield, History, Calculator,
  PieChart, Info, MessageSquare
} from 'lucide-react';
import { Employee, RequestType, ApplicationRequest, RequestStatus, OvertimeType, LeaveType } from '../types';
import { MOCK_LEAVE_CREDITS } from '../constants';

interface EmployeeApplicationsProps {
  employee: Employee;
  requestType: RequestType;
  requests: ApplicationRequest[];
  onSubmit: (request: ApplicationRequest) => void;
}

export const EmployeeApplications: React.FC<EmployeeApplicationsProps> = ({ 
  employee, requestType, requests, onSubmit 
}) => {
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [reason, setReason] = useState('');
  const [destination, setDestination] = useState(''); // For OB
  const [purpose, setPurpose] = useState(''); // For COE
  
  // Leave Specific State
  const [leaveType, setLeaveType] = useState<LeaveType | ''>('');

  // Overtime Specific States
  const [otStartTime, setOtStartTime] = useState('');
  const [otEndTime, setOtEndTime] = useState('');
  
  // 12-hour format separate states for UI
  const [startHour, setStartHour] = useState('');
  const [startMin, setStartMin] = useState('');
  const [startAmPm, setStartAmPm] = useState('AM');

  const [endHour, setEndHour] = useState('');
  const [endMin, setEndMin] = useState('');
  const [endAmPm, setEndAmPm] = useState('PM');

  const [otType, setOtType] = useState<OvertimeType | ''>('');
  const [calculatedHours, setCalculatedHours] = useState<number>(0);

  const [successMsg, setSuccessMsg] = useState('');

  const myRequests = requests.filter(r => r.employeeId === employee.id && r.type === requestType);

  // Helper for 12-hour format display
  const formatTime = (timeStr: string | undefined) => {
      if (!timeStr) return '';
      const [h, m] = timeStr.split(':');
      const hour = parseInt(h, 10);
      const ampm = hour >= 12 ? 'PM' : 'AM';
      const hour12 = hour % 12 || 12;
      return `${hour12}:${m} ${ampm}`;
  };

  // Helper for MM-DD-YYYY Date format
  const formatDate = (dateStr: string | undefined) => {
      if (!dateStr) return '';
      const d = new Date(dateStr);
      return d.toLocaleDateString('en-US', { year: 'numeric', month: '2-digit', day: '2-digit' }).replace(/\//g, '-');
  };

  // Sync 12h inputs to 24h format for calculation and submission
  useEffect(() => {
    const to24Hour = (h: string, m: string, p: string) => {
        if (!h || !m) return '';
        let hour = parseInt(h);
        if (isNaN(hour)) return '';
        
        // Validation constraint
        if (hour < 1) hour = 1;
        if (hour > 12) hour = 12;

        if (p === 'PM' && hour < 12) hour += 12;
        if (p === 'AM' && hour === 12) hour = 0;
        
        // Pad minute
        const minVal = parseInt(m);
        const minute = isNaN(minVal) ? '00' : Math.min(59, Math.max(0, minVal)).toString().padStart(2, '0');

        return `${hour.toString().padStart(2, '0')}:${minute}`;
    };

    const s = to24Hour(startHour, startMin, startAmPm);
    const e = to24Hour(endHour, endMin, endAmPm);
    
    setOtStartTime(s);
    setOtEndTime(e);

  }, [startHour, startMin, startAmPm, endHour, endMin, endAmPm]);

  // Auto-calculate OT Hours
  useEffect(() => {
    if (otStartTime && otEndTime) {
      const start = new Date(`2000-01-01T${otStartTime}`);
      const end = new Date(`2000-01-01T${otEndTime}`);
      
      let diff = (end.getTime() - start.getTime()) / 1000 / 60 / 60; // in hours
      
      // Handle overnight (e.g., 10 PM to 2 AM)
      if (diff < 0) {
        diff += 24;
      }

      setCalculatedHours(parseFloat(diff.toFixed(2)));
    } else {
      setCalculatedHours(0);
    }
  }, [otStartTime, otEndTime]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    const newRequest: ApplicationRequest = {
      id: `REQ${Date.now()}`,
      employeeId: employee.id,
      employeeName: `${employee.firstName} ${employee.lastName}`,
      type: requestType,
      dateFiled: new Date().toISOString().split('T')[0],
      status: RequestStatus.PENDING,
      details: {
        reason,
        startDate: startDate || undefined,
        endDate: endDate || undefined,
        destination: destination || undefined,
        purpose: purpose || undefined,
        
        // Leave specifics
        leaveType: requestType === RequestType.LEAVE ? (leaveType as LeaveType) : undefined,

        // Overtime specifics
        hours: requestType === RequestType.OVERTIME ? calculatedHours : undefined,
        startTime: requestType === RequestType.OVERTIME ? otStartTime : undefined,
        endTime: requestType === RequestType.OVERTIME ? otEndTime : undefined,
        overtimeType: requestType === RequestType.OVERTIME ? (otType as OvertimeType) : undefined,
      }
    };

    onSubmit(newRequest);
    
    // Reset form
    setSuccessMsg('Application submitted successfully!');
    setStartDate('');
    setEndDate('');
    setReason('');
    setDestination('');
    setPurpose('');
    
    // Reset Leave
    setLeaveType('');

    // Reset OT fields
    setStartHour('');
    setStartMin('');
    setStartAmPm('AM');
    setEndHour('');
    setEndMin('');
    setEndAmPm('PM');
    setOtType('');
    setCalculatedHours(0);

    setTimeout(() => setSuccessMsg(''), 3000);
  };

  const renderFormContent = () => {
    switch (requestType) {
      case RequestType.LEAVE:
        return (
            <div className="space-y-6">
                {/* Leave Balance Summary */}
                <div className="bg-slate-50 dark:bg-slate-900/50 p-4 rounded-xl border border-slate-200 dark:border-slate-700">
                    <h4 className="text-sm font-bold text-slate-700 dark:text-white mb-3 flex items-center gap-2">
                        <PieChart size={16} className="text-emerald-500" /> Available Leave Balances
                    </h4>
                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                        {MOCK_LEAVE_CREDITS.slice(0, 4).map((credit, idx) => { // Showing top 4 for summary
                            const available = credit.total - credit.used - credit.pending;
                            const percent = (available / credit.total) * 100;
                            return (
                                <div key={idx} className="bg-white dark:bg-slate-800 p-3 rounded-lg border border-slate-100 dark:border-slate-700 shadow-sm">
                                    <p className="text-[10px] font-bold text-slate-500 uppercase truncate" title={credit.type}>{credit.type.replace(' Leave', '')}</p>
                                    <div className="flex justify-between items-end mt-1">
                                        <span className={`text-lg font-bold ${
                                            available < 2 ? 'text-red-500' : 'text-slate-800 dark:text-white'
                                        }`}>{available}</span>
                                        <span className="text-[10px] text-slate-400">/ {credit.total}</span>
                                    </div>
                                    <div className="w-full bg-slate-100 dark:bg-slate-700 h-1.5 rounded-full mt-2">
                                        <div className="bg-emerald-500 h-1.5 rounded-full" style={{ width: `${percent}%` }}></div>
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                     <div className="md:col-span-2">
                        <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">Leave Type</label>
                        <select 
                            required 
                            value={leaveType} 
                            onChange={e => setLeaveType(e.target.value as LeaveType)}
                            className="w-full p-2 border border-slate-300 dark:border-slate-600 dark:bg-slate-700 dark:text-white rounded-lg"
                        >
                            <option value="">Select Leave Type</option>
                            {Object.values(LeaveType).map((type) => (
                                <option key={type} value={type}>{type}</option>
                            ))}
                        </select>
                    </div>
                   <div>
                      <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">Start Date</label>
                      <input type="date" required value={startDate} onChange={e => setStartDate(e.target.value)} className="w-full p-2 border border-slate-300 dark:border-slate-600 dark:bg-slate-700 dark:text-white rounded-lg" />
                   </div>
                   <div>
                      <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">End Date</label>
                      <input type="date" required value={endDate} onChange={e => setEndDate(e.target.value)} className="w-full p-2 border border-slate-300 dark:border-slate-600 dark:bg-slate-700 dark:text-white rounded-lg" />
                   </div>
                </div>
            </div>
        );
      case RequestType.CALAMITY_LEAVE:
      case RequestType.WORK_FROM_HOME:
      case RequestType.COMPENSATORY_TIME_OFF:
        return (
          <>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
               <div>
                  <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">Start Date</label>
                  <input type="date" required value={startDate} onChange={e => setStartDate(e.target.value)} className="w-full p-2 border border-slate-300 dark:border-slate-600 dark:bg-slate-700 dark:text-white rounded-lg" />
               </div>
               <div>
                  <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">End Date</label>
                  <input type="date" required value={endDate} onChange={e => setEndDate(e.target.value)} className="w-full p-2 border border-slate-300 dark:border-slate-600 dark:bg-slate-700 dark:text-white rounded-lg" />
               </div>
            </div>
            {requestType === RequestType.CALAMITY_LEAVE && (
                <div className="bg-amber-50 dark:bg-amber-900/20 p-3 rounded-lg border border-amber-200 dark:border-amber-800">
                    <p className="text-xs text-amber-700 dark:text-amber-400 font-bold flex items-center gap-1">
                        <AlertTriangle size={14} /> Safety Check
                    </p>
                    <p className="text-xs text-amber-600 dark:text-amber-500 mt-1">By submitting this, you confirm that your area is affected by a calamity and it is unsafe to report to work.</p>
                </div>
            )}
          </>
        );
      case RequestType.OVERTIME:
        return (
           <div className="space-y-4">
               <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                      <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">Date of Overtime</label>
                      <input type="date" required value={startDate} onChange={e => setStartDate(e.target.value)} className="w-full p-2 border border-slate-300 dark:border-slate-600 dark:bg-slate-700 dark:text-white rounded-lg" />
                  </div>
                  <div>
                      <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">Overtime Type</label>
                      <select 
                        required 
                        value={otType} 
                        onChange={e => setOtType(e.target.value as OvertimeType)}
                        className="w-full p-2 border border-slate-300 dark:border-slate-600 dark:bg-slate-700 dark:text-white rounded-lg"
                      >
                          <option value="">Select Type</option>
                          {Object.values(OvertimeType).map((type) => (
                             <option key={type} value={type}>{type}</option>
                          ))}
                      </select>
                  </div>
               </div>

               <div className="bg-slate-50 dark:bg-slate-700/50 p-4 rounded-lg border border-slate-200 dark:border-slate-700">
                   <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-end">
                       {/* OT From */}
                       <div>
                          <label className="block text-xs font-bold text-slate-500 dark:text-slate-400 uppercase mb-1">OT From</label>
                          <div className="flex gap-2">
                              <div className="relative flex-1">
                                  <input 
                                    type="number" 
                                    min="1" max="12"
                                    placeholder="HH"
                                    required
                                    value={startHour}
                                    onChange={e => setStartHour(e.target.value)}
                                    className="w-full p-2 border border-slate-300 dark:border-slate-600 dark:bg-slate-700 dark:text-white rounded-lg text-center"
                                  />
                              </div>
                              <div className="flex items-center text-slate-400">:</div>
                              <div className="relative flex-1">
                                  <input 
                                    type="number" 
                                    min="0" max="59"
                                    placeholder="MM"
                                    required
                                    value={startMin}
                                    onChange={e => setStartMin(e.target.value)}
                                    className="w-full p-2 border border-slate-300 dark:border-slate-600 dark:bg-slate-700 dark:text-white rounded-lg text-center"
                                  />
                              </div>
                              <select 
                                value={startAmPm}
                                onChange={e => setStartAmPm(e.target.value)}
                                className="w-20 p-2 border border-slate-300 dark:border-slate-600 dark:bg-slate-700 dark:text-white rounded-lg bg-white dark:bg-slate-600"
                              >
                                  <option value="AM">AM</option>
                                  <option value="PM">PM</option>
                              </select>
                          </div>
                       </div>

                       {/* OT To */}
                       <div>
                          <label className="block text-xs font-bold text-slate-500 dark:text-slate-400 uppercase mb-1">OT To</label>
                          <div className="flex gap-2">
                              <div className="relative flex-1">
                                  <input 
                                    type="number" 
                                    min="1" max="12"
                                    placeholder="HH"
                                    required
                                    value={endHour}
                                    onChange={e => setEndHour(e.target.value)}
                                    className="w-full p-2 border border-slate-300 dark:border-slate-600 dark:bg-slate-700 dark:text-white rounded-lg text-center"
                                  />
                              </div>
                              <div className="flex items-center text-slate-400">:</div>
                              <div className="relative flex-1">
                                  <input 
                                    type="number" 
                                    min="0" max="59"
                                    placeholder="MM"
                                    required
                                    value={endMin}
                                    onChange={e => setEndMin(e.target.value)}
                                    className="w-full p-2 border border-slate-300 dark:border-slate-600 dark:bg-slate-700 dark:text-white rounded-lg text-center"
                                  />
                              </div>
                              <select 
                                value={endAmPm}
                                onChange={e => setEndAmPm(e.target.value)}
                                className="w-20 p-2 border border-slate-300 dark:border-slate-600 dark:bg-slate-700 dark:text-white rounded-lg bg-white dark:bg-slate-600"
                              >
                                  <option value="AM">AM</option>
                                  <option value="PM">PM</option>
                              </select>
                          </div>
                       </div>

                       <div>
                           <div className="bg-emerald-100 dark:bg-emerald-900/40 p-2 rounded-lg border border-emerald-200 dark:border-emerald-800 text-center">
                               <p className="text-xs text-emerald-700 dark:text-emerald-400 font-bold uppercase flex items-center justify-center gap-1">
                                  <Calculator size={12} /> Total Hours
                               </p>
                               <p className="text-lg font-bold text-emerald-800 dark:text-white">
                                  {calculatedHours} <span className="text-xs font-normal">hrs</span>
                               </p>
                           </div>
                       </div>
                   </div>
               </div>
           </div>
        );
      case RequestType.OFFICIAL_BUSINESS:
        return (
           <>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                    <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">Date</label>
                    <input type="date" required value={startDate} onChange={e => setStartDate(e.target.value)} className="w-full p-2 border border-slate-300 dark:border-slate-600 dark:bg-slate-700 dark:text-white rounded-lg" />
                </div>
                <div>
                    <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">Destination / Client</label>
                    <div className="relative">
                        <MapPin className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={16}/>
                        <input type="text" required value={destination} onChange={e => setDestination(e.target.value)} placeholder="e.g. Makati Branch" className="w-full pl-9 p-2 border border-slate-300 dark:border-slate-600 dark:bg-slate-700 dark:text-white rounded-lg" />
                    </div>
                </div>
              </div>
           </>
        );
      case RequestType.CERTIFICATE_OF_EMPLOYMENT:
        return (
             <div>
                <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">Purpose</label>
                <select 
                    value={purpose} 
                    onChange={e => setPurpose(e.target.value)} 
                    className="w-full p-2 border border-slate-300 dark:border-slate-600 dark:bg-slate-700 dark:text-white rounded-lg"
                >
                    <option value="">Select Purpose</option>
                    <option value="Visa Application">Visa Application</option>
                    <option value="Bank Loan">Bank Loan</option>
                    <option value="Credit Card Application">Credit Card Application</option>
                    <option value="Employment Verification">Employment Verification</option>
                    <option value="Other">Other</option>
                </select>
             </div>
        );
      case RequestType.PERFORMANCE_APPRAISAL:
        return (
             <div className="bg-blue-50 dark:bg-blue-900/20 p-4 rounded-lg border border-blue-200 dark:border-blue-800 text-center">
                 <FileText className="w-12 h-12 text-blue-500 mx-auto mb-2" />
                 <h4 className="font-bold text-blue-800 dark:text-blue-300">Self-Appraisal Period</h4>
                 <p className="text-sm text-blue-600 dark:text-blue-400 mb-4">Please submit your self-evaluation for the current quarter.</p>
                 <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1 text-left">Key Achievements</label>
                 <textarea 
                    rows={4} 
                    required 
                    value={reason} 
                    onChange={e => setReason(e.target.value)} 
                    className="w-full p-3 border border-slate-300 dark:border-slate-600 dark:bg-slate-700 dark:text-white rounded-lg text-sm" 
                    placeholder="List your top 3 achievements..."
                />
                 {/* Hiding the standard reason box below for this specific case */}
             </div>
        );
      default:
        return null;
    }
  };

  const getIcon = () => {
    switch(requestType) {
        case RequestType.LEAVE: return Calendar;
        case RequestType.OVERTIME: return Clock;
        case RequestType.OFFICIAL_BUSINESS: return Briefcase;
        case RequestType.WORK_FROM_HOME: return Home;
        case RequestType.CALAMITY_LEAVE: return Shield;
        default: return FileText;
    }
  };

  const Icon = getIcon();

  return (
    <div className="space-y-6 animate-in fade-in duration-500">
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
            <div className="flex items-center gap-3">
                <div className="p-3 bg-emerald-100 dark:bg-emerald-900/30 text-emerald-600 dark:text-emerald-400 rounded-xl">
                    <Icon size={28} />
                </div>
                <div>
                    <h2 className="text-2xl font-bold text-slate-800 dark:text-white">{requestType} Application</h2>
                    <p className="text-slate-500 dark:text-slate-400">Fill out the details below for approval.</p>
                </div>
            </div>
            {successMsg && (
                <div className="bg-green-100 text-green-800 px-4 py-2 rounded-lg text-sm font-medium animate-pulse">
                    {successMsg}
                </div>
            )}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Form Section */}
            <div className="lg:col-span-2 bg-white dark:bg-slate-800 rounded-xl shadow-sm border border-slate-200 dark:border-slate-700 p-6 transition-colors">
                <form onSubmit={handleSubmit} className="space-y-5">
                    
                    {renderFormContent()}
                    
                    {requestType !== RequestType.PERFORMANCE_APPRAISAL && (
                        <div>
                            <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">Reason / Description</label>
                            <textarea 
                                required 
                                rows={3} 
                                value={reason} 
                                onChange={e => setReason(e.target.value)} 
                                className="w-full p-3 border border-slate-300 dark:border-slate-600 dark:bg-slate-700 dark:text-white rounded-lg text-sm"
                                placeholder="Please provide details..."
                            />
                        </div>
                    )}

                    <div className="pt-2">
                        <button type="submit" className="flex items-center justify-center gap-2 w-full sm:w-auto bg-emerald-600 text-white px-6 py-2.5 rounded-lg hover:bg-emerald-700 font-medium transition shadow-sm">
                            <Send size={18} /> Submit Application
                        </button>
                    </div>
                </form>
            </div>

            {/* History Section */}
            <div className="bg-white dark:bg-slate-800 rounded-xl shadow-sm border border-slate-200 dark:border-slate-700 flex flex-col h-[500px] transition-colors">
                <div className="p-4 border-b border-slate-100 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 rounded-t-xl">
                    <h3 className="font-bold text-slate-800 dark:text-white flex items-center gap-2">
                        <History size={18} className="text-emerald-500" /> Recent Requests
                    </h3>
                </div>
                <div className="flex-1 overflow-y-auto p-4 space-y-3">
                    {myRequests.length === 0 ? (
                        <p className="text-center text-slate-400 text-sm mt-10">No history found.</p>
                    ) : (
                        myRequests.map((req) => (
                            <div key={req.id} className="border border-slate-100 dark:border-slate-700 p-3 rounded-lg hover:bg-slate-50 dark:hover:bg-slate-700/50 transition">
                                <div className="flex justify-between items-start mb-2">
                                    <span className={`px-2 py-0.5 text-[10px] uppercase font-bold rounded-full ${
                                        req.status === RequestStatus.APPROVED ? 'bg-green-100 text-green-700' :
                                        req.status === RequestStatus.REJECTED ? 'bg-red-100 text-red-700' :
                                        'bg-amber-100 text-amber-700'
                                    }`}>
                                        {req.status}
                                    </span>
                                    <span className="text-xs text-slate-400">{formatDate(req.dateFiled)}</span>
                                </div>
                                <p className="text-sm font-medium text-slate-700 dark:text-slate-200 line-clamp-2">
                                    {req.details.leaveType || req.details.overtimeType || req.details.reason || req.details.purpose}
                                </p>
                                {req.details.startTime && req.details.endTime && (
                                     <p className="text-xs text-emerald-600 dark:text-emerald-400 font-medium mt-1">
                                        {formatTime(req.details.startTime)} - {formatTime(req.details.endTime)} ({req.details.hours} hrs)
                                     </p>
                                )}
                                {req.details.startDate && !req.details.startTime && (
                                    <p className="text-xs text-slate-500 mt-1">
                                        {formatDate(req.details.startDate)} {req.details.endDate ? `to ${formatDate(req.details.endDate)}` : ''}
                                    </p>
                                )}
                                {req.status === RequestStatus.APPROVED && (
                                    <div className="flex items-center gap-1 mt-2 text-xs text-green-600 font-medium">
                                        <CheckCircle size={12} /> Approved
                                    </div>
                                )}
                                {req.status === RequestStatus.REJECTED && req.adminComment && (
                                    <div className="mt-2 p-2 bg-red-50 dark:bg-red-900/20 rounded border border-red-100 dark:border-red-800">
                                        <p className="text-xs text-red-800 dark:text-red-300 font-semibold flex items-center gap-1">
                                            <MessageSquare size={10} /> HR Response:
                                        </p>
                                        <p className="text-xs text-red-700 dark:text-red-400 mt-0.5 italic">"{req.adminComment}"</p>
                                    </div>
                                )}
                            </div>
                        ))
                    )}
                </div>
            </div>
        </div>
    </div>
  );
};
