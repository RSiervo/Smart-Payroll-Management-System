
import React, { useState, useEffect } from 'react';
import { Employee, PayrollRecord, Notification, PayrollConfig, AttendanceLog } from '../types';
import { CheckCircle, Loader, Play, AlertCircle, RefreshCw, Settings, Save, Timer, Zap, ToggleRight, ToggleLeft } from 'lucide-react';

interface PayrollProcessingProps {
    employees: Employee[];
    payrollHistory: PayrollRecord[];
    setPayrollHistory: React.Dispatch<React.SetStateAction<PayrollRecord[]>>;
    onSendNotifications: (notifications: Notification[]) => void;
    config: PayrollConfig;
    attendanceLogs: AttendanceLog[];
}

export const PayrollProcessing: React.FC<PayrollProcessingProps> = ({ employees, payrollHistory, setPayrollHistory, onSendNotifications, config, attendanceLogs }) => {
    // Current Payroll State
    const [startDate, setStartDate] = useState(new Date().toISOString().split('T')[0].slice(0, 8) + '01');
    const [endDate, setEndDate] = useState(new Date().toISOString().split('T')[0]);
    const [draftPayroll, setDraftPayroll] = useState<PayrollRecord[]>([]);
    const [isGenerating, setIsGenerating] = useState(false);
    const [successMsg, setSuccessMsg] = useState('');
    
    // Automation State
    const [autoReleaseEnabled, setAutoReleaseEnabled] = useState(true);
    const [timeLeft, setTimeLeft] = useState('');
    const [targetDateStr, setTargetDateStr] = useState('');

    // Helper for MM-DD-YYYY Date format
    const formatDate = (dateStr: string) => {
        const d = new Date(dateStr);
        return d.toLocaleDateString('en-US', { year: 'numeric', month: '2-digit', day: '2-digit' }).replace(/\//g, '-');
    };

    // Countdown Timer Logic
    useEffect(() => {
        const calculateNextRelease = () => {
            const now = new Date();
            const currentYear = now.getFullYear();
            const currentMonth = now.getMonth();
            
            // Targets: 14th (for 15th) and 29th (for 30th)
            const target1 = new Date(currentYear, currentMonth, 14, 0, 0, 0);
            const target2 = new Date(currentYear, currentMonth, 29, 0, 0, 0);
            
            let target = target1;

            if (now > target1) {
                target = target2;
            }
            if (now > target2) {
                // Move to next month's 14th
                target = new Date(currentYear, currentMonth + 1, 14, 0, 0, 0);
            }

            setTargetDateStr(formatDate(target.toISOString())); // Use format for display

            const diff = target.getTime() - now.getTime();
            
            if (diff > 0) {
                const days = Math.floor(diff / (1000 * 60 * 60 * 24));
                const hours = Math.floor((diff % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
                const minutes = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));
                const seconds = Math.floor((diff % (1000 * 60)) / 1000);
                setTimeLeft(`${days}d ${hours}h ${minutes}m ${seconds}s`);
            } else {
                setTimeLeft('Processing...');
            }
        };

        const timer = setInterval(calculateNextRelease, 1000);
        calculateNextRelease(); // Init

        return () => clearInterval(timer);
    }, []);

    const calculatePayrollFromAttendance = (emp: Employee, start: string, end: string): Partial<PayrollRecord> => {
        // 1. Calculate Daily Rate: Annual / 261 working days (approx)
        const dailyRate = emp.baseSalary / 261;
        const hourlyRate = dailyRate / 8;

        // 2. Get logs in range
        const logsInRange = attendanceLogs.filter(log => {
             return log.employeeId === emp.id && 
                    log.date >= start && 
                    log.date <= end &&
                    (log.status === 'Present' || log.status === 'Late' || log.status === 'Early Out');
        });

        // 3. Simple Calculation: Pay = Daily Rate * Days Present
        // Note: For 'Late', we might deduct, but for simplicity in demo we pay the day.
        const daysPresent = logsInRange.length;
        const grossPay = dailyRate * daysPresent;

        // 4. Calculate OT (Mocking actual OT hours from logs for now since logs structure handles status but exact hours logic is complex)
        // In a real app, we'd sum (log.timeOut - log.timeIn - 8hrs)
        const overtimePay = 0; // Keeping 0 unless explicitly added via requests module context (which we don't have here directly, so 0 safe)

        // 5. Deductions (Simplified fixed percentages)
        const tax = grossPay * 0.10; 
        const sss = 580; // Fixed half-month share
        const philhealth = 200; 
        const pagibig = 100;
        
        // If gross is 0 (no attendance), deductions should handle gracefully
        const totalDeductions = grossPay > 0 ? (tax + sss + philhealth + pagibig) : 0;
        const netPay = Math.max(0, grossPay + overtimePay - totalDeductions);

        return {
            basePay: parseFloat(grossPay.toFixed(2)),
            overtimePay: parseFloat(overtimePay.toFixed(2)),
            deductions: parseFloat(totalDeductions.toFixed(2)),
            netPay: parseFloat(netPay.toFixed(2))
        };
    };

    const handleGenerate = () => {
        setIsGenerating(true);
        // Simulate Processing Delay
        setTimeout(() => {
            const newRecords: PayrollRecord[] = employees
                .filter(e => e.status === 'Active')
                .map(emp => {
                    const calculations = calculatePayrollFromAttendance(emp, startDate, endDate);
                    
                    return {
                        id: `PAY-${Date.now()}-${emp.id}`,
                        employeeId: emp.id,
                        payPeriodStart: startDate,
                        payPeriodEnd: endDate,
                        basePay: calculations.basePay || 0,
                        overtimePay: calculations.overtimePay || 0,
                        bonuses: 0,
                        deductions: calculations.deductions || 0,
                        netPay: calculations.netPay || 0,
                        status: 'Draft',
                        generatedDate: new Date().toISOString().split('T')[0]
                    };
                });
            
            setDraftPayroll(newRecords);
            setIsGenerating(false);
        }, 1500);
    };

    const handleFinalize = () => {
        if (draftPayroll.length === 0) return;

        const finalizedRecords = draftPayroll.map(r => ({ ...r, status: 'Paid' as const }));
        
        // Add to history
        setPayrollHistory(prev => [...finalizedRecords, ...prev]);

        // Generate Notifications for each employee
        const newNotifications: Notification[] = finalizedRecords.map(rec => ({
            id: `NOTIF-${Date.now()}-${rec.employeeId}`,
            userId: rec.employeeId,
            title: 'Payslip Available',
            message: `Your payslip for the period ${formatDate(rec.payPeriodStart)} to ${formatDate(rec.payPeriodEnd)} has been generated. Net Pay: ₱${rec.netPay.toLocaleString()}`,
            type: 'success',
            isRead: false,
            timestamp: new Date()
        }));
        
        onSendNotifications(newNotifications);
        
        // Clear draft
        setDraftPayroll([]);
        setSuccessMsg(`Successfully processed payroll for ${finalizedRecords.length} employees and sent notifications.`);
        setTimeout(() => setSuccessMsg(''), 3000);
    };

    return (
        <div className="space-y-6">
            <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
                <div>
                    <h2 className="text-2xl font-bold text-slate-800 dark:text-white">Payroll Processing</h2>
                    <p className="text-slate-500 dark:text-slate-400">Manage automated and manual payroll distribution.</p>
                </div>
                {successMsg && (
                    <div className="bg-green-100 text-green-700 px-4 py-2 rounded-lg text-sm font-medium animate-pulse">
                        {successMsg}
                    </div>
                )}
            </div>

            {/* Auto-Release Countdown Banner */}
            <div className="bg-gradient-to-r from-slate-800 to-slate-900 rounded-xl p-6 text-white shadow-lg relative overflow-hidden">
                <div className="relative z-10 flex flex-col md:flex-row items-center justify-between gap-6">
                    <div className="flex items-center gap-4">
                         <div className="p-3 bg-white/10 rounded-lg">
                             <Timer className="w-8 h-8 text-emerald-400" />
                         </div>
                         <div>
                             <p className="text-emerald-400 text-xs font-bold uppercase tracking-wider mb-1">Next Auto-Release</p>
                             <h3 className="text-3xl font-mono font-bold tracking-tight">{timeLeft}</h3>
                             <p className="text-slate-400 text-xs mt-1">Scheduled for {targetDateStr}</p>
                         </div>
                    </div>
                    
                    <div className="flex items-center gap-4 bg-white/5 p-4 rounded-xl border border-white/10">
                        <div>
                             <p className="font-bold text-sm">Automated Distribution</p>
                             <p className="text-xs text-slate-400 max-w-[200px]">System will automatically calculate and release payslips 1 day before deadline.</p>
                        </div>
                        <button 
                            onClick={() => setAutoReleaseEnabled(!autoReleaseEnabled)}
                            className={`p-1 rounded-full transition-colors ${autoReleaseEnabled ? 'bg-emerald-500' : 'bg-slate-600'}`}
                        >
                            {autoReleaseEnabled 
                                ? <ToggleRight className="w-8 h-8 text-white" />
                                : <ToggleLeft className="w-8 h-8 text-slate-300" />
                            }
                        </button>
                    </div>
                </div>
                {/* Background Decor */}
                <div className="absolute right-0 top-0 h-full w-1/3 bg-gradient-to-l from-emerald-900/20 to-transparent pointer-events-none"></div>
            </div>

            {/* Manual Controls */}
            <div className="bg-white dark:bg-slate-800 p-6 rounded-xl shadow-sm border border-slate-200 dark:border-slate-700 transition-colors">
                <div className="flex items-center gap-2 mb-4">
                    <Zap size={18} className="text-amber-500" />
                    <h3 className="font-bold text-slate-700 dark:text-slate-200">Manual Override</h3>
                </div>
                <div className="flex flex-col md:flex-row items-end gap-4">
                    <div className="flex-1 w-full grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <div>
                            <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">Pay Period Start</label>
                            <input 
                                type="date" 
                                value={startDate}
                                onChange={(e) => setStartDate(e.target.value)}
                                className="w-full p-2 border border-slate-300 dark:border-slate-600 dark:bg-slate-700 dark:text-white rounded-lg" 
                            />
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">Pay Period End</label>
                            <input 
                                type="date" 
                                value={endDate}
                                onChange={(e) => setEndDate(e.target.value)}
                                className="w-full p-2 border border-slate-300 dark:border-slate-600 dark:bg-slate-700 dark:text-white rounded-lg" 
                            />
                        </div>
                    </div>
                    <div className="flex gap-2 w-full md:w-auto">
                        <button 
                            onClick={handleGenerate}
                            disabled={isGenerating}
                            className="flex-1 md:flex-none flex items-center justify-center gap-2 px-6 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg font-medium shadow-sm transition disabled:opacity-50"
                        >
                            {isGenerating ? <Loader size={18} className="animate-spin" /> : <Play size={18} />}
                            Generate Draft
                        </button>
                        {draftPayroll.length > 0 && (
                            <button 
                                onClick={handleFinalize}
                                className="flex-1 md:flex-none flex items-center justify-center gap-2 px-6 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg font-medium shadow-sm transition"
                            >
                                <CheckCircle size={18} /> Release Now
                            </button>
                        )}
                    </div>
                </div>
                
                <div className="mt-4 pt-4 border-t border-slate-100 dark:border-slate-700 flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
                     <Settings size={12} />
                     Active Configuration: <span className="font-bold text-slate-700 dark:text-slate-300">{config.frequency}</span> &bull; 
                     Calculation Mode: <span className="font-bold text-slate-700 dark:text-slate-300">Attendance Based (DTR)</span>
                </div>
            </div>

            {/* Preview Table */}
            {draftPayroll.length > 0 ? (
                <div className="bg-white dark:bg-slate-800 rounded-xl shadow-sm border border-slate-200 dark:border-slate-700 overflow-hidden transition-colors animate-in fade-in slide-in-from-bottom-4">
                    <div className="p-4 bg-amber-50 dark:bg-amber-900/20 border-b border-amber-100 dark:border-amber-800 flex justify-between items-center">
                         <h3 className="font-bold text-amber-800 dark:text-amber-500 flex items-center gap-2">
                            <AlertCircle size={18} /> Payroll Preview (Draft)
                         </h3>
                         <span className="text-xs font-semibold text-amber-700 dark:text-amber-500 bg-amber-100 dark:bg-amber-900/40 px-2 py-1 rounded">
                            {draftPayroll.length} Records
                         </span>
                    </div>
                    <div className="overflow-x-auto">
                        <table className="w-full text-sm text-left">
                            <thead className="bg-slate-50 dark:bg-slate-900 text-slate-500 dark:text-slate-400 uppercase text-xs font-semibold">
                                <tr>
                                    <th className="px-6 py-4">Employee</th>
                                    <th className="px-6 py-4">Gross (Based on DTR)</th>
                                    <th className="px-6 py-4">Overtime</th>
                                    <th className="px-6 py-4">Deductions</th>
                                    <th className="px-6 py-4 text-right">Net Pay</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-slate-100 dark:divide-slate-700">
                                {draftPayroll.map((record) => {
                                    const emp = employees.find(e => e.id === record.employeeId);
                                    if (!emp) return null;
                                    return (
                                        <tr key={record.id} className="hover:bg-slate-50 dark:hover:bg-slate-700 transition-colors">
                                            <td className="px-6 py-4">
                                                <div className="flex items-center gap-3">
                                                    <div className="w-8 h-8 rounded-full bg-slate-200 dark:bg-slate-600 flex items-center justify-center text-xs font-bold text-slate-600 dark:text-slate-300">
                                                        {emp.firstName[0]}{emp.lastName[0]}
                                                    </div>
                                                    <div>
                                                        <p className="font-medium text-slate-800 dark:text-white">{emp.firstName} {emp.lastName}</p>
                                                        <p className="text-xs text-slate-500 dark:text-slate-400">{emp.position}</p>
                                                    </div>
                                                </div>
                                            </td>
                                            <td className="px-6 py-4 text-slate-600 dark:text-slate-300">₱{record.basePay.toLocaleString()}</td>
                                            <td className="px-6 py-4 text-emerald-600 dark:text-emerald-400">+₱{record.overtimePay.toLocaleString()}</td>
                                            <td className="px-6 py-4 text-red-500 dark:text-red-400">-₱{record.deductions.toLocaleString()}</td>
                                            <td className="px-6 py-4 text-right font-bold text-slate-800 dark:text-white">₱{record.netPay.toLocaleString()}</td>
                                        </tr>
                                    );
                                })}
                            </tbody>
                        </table>
                    </div>
                </div>
            ) : (
                <div className="bg-slate-50 dark:bg-slate-800/50 rounded-xl border-2 border-dashed border-slate-300 dark:border-slate-700 p-12 text-center text-slate-400">
                    <RefreshCw className="w-12 h-12 mx-auto mb-3 opacity-50" />
                    <p className="text-lg font-medium">No payroll generated yet.</p>
                    <p className="text-sm">Wait for auto-release or generate manually above.</p>
                </div>
            )}
        </div>
    );
};
