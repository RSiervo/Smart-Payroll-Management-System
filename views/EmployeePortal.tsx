import React, { useState } from 'react';
import { Clock, Calendar, Download, DollarSign, Upload } from 'lucide-react';
import { MOCK_PAYROLL_HISTORY, MOCK_ATTENDANCE } from '../constants';
import { Employee } from '../types';

interface EmployeePortalProps {
  employee: Employee;
}

export const EmployeePortal: React.FC<EmployeePortalProps> = ({ employee }) => {
  const [activeTab, setActiveTab] = useState<'overview' | 'payslips' | 'leaves'>('overview');

  return (
    <div className="space-y-6">
      <div className="bg-white dark:bg-slate-800 rounded-xl shadow-sm border border-slate-200 dark:border-slate-700 p-6 flex flex-col md:flex-row items-center gap-6 transition-colors">
        <img src={employee.avatarUrl} alt="Profile" className="w-24 h-24 rounded-full border-4 border-emerald-50 dark:border-emerald-900" />
        <div className="flex-1 text-center md:text-left">
          <h2 className="text-2xl font-bold text-slate-800 dark:text-white">{employee.firstName} {employee.lastName}</h2>
          <p className="text-slate-500 dark:text-slate-400 font-medium">{employee.position} &bull; {employee.department}</p>
          <div className="flex items-center justify-center md:justify-start gap-4 mt-3">
             <span className="bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400 text-xs px-3 py-1 rounded-full font-semibold">Active Employee</span>
             <span className="text-slate-400 text-sm">ID: {employee.id}</span>
          </div>
        </div>
        <div className="flex gap-3">
           <button 
            onClick={() => setActiveTab('payslips')}
            className="flex items-center gap-2 px-4 py-2 border border-slate-200 dark:border-slate-600 rounded-lg hover:bg-slate-50 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 text-sm font-medium transition"
           >
             <Download size={16} /> Payslips
           </button>
           <button className="flex items-center gap-2 px-4 py-2 bg-emerald-600 text-white rounded-lg hover:bg-emerald-700 text-sm font-medium transition shadow-sm">
             <Clock size={16} /> Time In
           </button>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="md:col-span-2 space-y-6">
            
            {/* Quick Stats */}
            <div className="grid grid-cols-3 gap-4">
                <div className="bg-white dark:bg-slate-800 p-4 rounded-lg shadow-sm border border-slate-200 dark:border-slate-700 transition-colors">
                    <p className="text-xs text-slate-500 dark:text-slate-400 uppercase font-bold">Available Leave</p>
                    <h3 className="text-2xl font-bold text-emerald-600 dark:text-emerald-400 mt-1">12.5 <span className="text-sm text-slate-400 font-normal">days</span></h3>
                </div>
                <div className="bg-white dark:bg-slate-800 p-4 rounded-lg shadow-sm border border-slate-200 dark:border-slate-700 transition-colors">
                    <p className="text-xs text-slate-500 dark:text-slate-400 uppercase font-bold">Next Payday</p>
                    <h3 className="text-2xl font-bold text-slate-800 dark:text-white mt-1">Oct 30</h3>
                </div>
                <div className="bg-white dark:bg-slate-800 p-4 rounded-lg shadow-sm border border-slate-200 dark:border-slate-700 transition-colors">
                    <p className="text-xs text-slate-500 dark:text-slate-400 uppercase font-bold">Overtime (Oct)</p>
                    <h3 className="text-2xl font-bold text-emerald-600 dark:text-emerald-400 mt-1">4.5 <span className="text-sm text-slate-400 font-normal">hrs</span></h3>
                </div>
            </div>

            {/* Attendance Logs */}
            <div className="bg-white dark:bg-slate-800 rounded-xl shadow-sm border border-slate-200 dark:border-slate-700 overflow-hidden transition-colors">
                <div className="p-4 border-b border-slate-100 dark:border-slate-700 flex justify-between items-center bg-slate-50 dark:bg-slate-800">
                    <h3 className="font-bold text-slate-700 dark:text-slate-200">Recent Attendance</h3>
                    <button className="text-emerald-600 dark:text-emerald-400 text-sm font-medium hover:underline">View All</button>
                </div>
                <div className="overflow-x-auto">
                    <table className="w-full text-sm text-left">
                        <thead className="text-xs text-slate-500 dark:text-slate-400 uppercase bg-slate-50 dark:bg-slate-900">
                            <tr>
                                <th className="px-4 py-3">Date</th>
                                <th className="px-4 py-3">In</th>
                                <th className="px-4 py-3">Out</th>
                                <th className="px-4 py-3">Status</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100 dark:divide-slate-700">
                            {MOCK_ATTENDANCE.filter(l => l.employeeId === 'EMP002' || !l.employeeId).map((log) => (
                                <tr key={log.id} className="border-b border-slate-100 dark:border-slate-700 last:border-0 hover:bg-slate-50 dark:hover:bg-slate-700">
                                    <td className="px-4 py-3 font-medium text-slate-700 dark:text-slate-300">{log.date}</td>
                                    <td className="px-4 py-3 text-emerald-600 dark:text-emerald-400">{log.timeIn}</td>
                                    <td className="px-4 py-3 text-red-500 dark:text-red-400">{log.timeOut || '--:--'}</td>
                                    <td className="px-4 py-3">
                                        <span className={`px-2 py-1 rounded text-xs font-semibold ${
                                            log.status === 'Present' ? 'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400' : 
                                            log.status === 'Late' ? 'bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-400' : 'bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400'
                                        }`}>
                                            {log.status}
                                        </span>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </div>
        </div>

        {/* Payslip History Side Panel */}
        <div className="space-y-6">
            <div className="bg-white dark:bg-slate-800 rounded-xl shadow-sm border border-slate-200 dark:border-slate-700 p-5 transition-colors">
                <h3 className="font-bold text-slate-800 dark:text-white mb-4 flex items-center gap-2">
                    <DollarSign className="w-5 h-5 text-emerald-500" /> Recent Payslips
                </h3>
                <div className="space-y-3">
                    {MOCK_PAYROLL_HISTORY.map((pay) => (
                        <div key={pay.id} className="flex items-center justify-between p-3 rounded-lg border border-slate-100 dark:border-slate-700 hover:border-emerald-200 dark:hover:border-emerald-700 transition bg-slate-50 dark:bg-slate-700/50 hover:bg-white dark:hover:bg-slate-700">
                            <div>
                                <p className="text-sm font-bold text-slate-700 dark:text-slate-200">{pay.payPeriodEnd}</p>
                                <p className="text-xs text-slate-500 dark:text-slate-400">${pay.netPay.toLocaleString()}</p>
                            </div>
                            <button className="p-2 text-slate-400 hover:text-emerald-600 dark:hover:text-emerald-400 hover:bg-emerald-50 dark:hover:bg-emerald-900/30 rounded-full transition">
                                <Download size={18} />
                            </button>
                        </div>
                    ))}
                    <div className="flex items-center justify-between p-3 rounded-lg border border-slate-100 dark:border-slate-700 opacity-60">
                         <div>
                             <p className="text-sm font-bold text-slate-700 dark:text-slate-200">2023-09-30</p>
                             <p className="text-xs text-slate-500 dark:text-slate-400">$4,350.00</p>
                         </div>
                         <button className="p-2 text-slate-400"><Download size={18} /></button>
                    </div>
                     <div className="flex items-center justify-between p-3 rounded-lg border border-slate-100 dark:border-slate-700 opacity-60">
                         <div>
                             <p className="text-sm font-bold text-slate-700 dark:text-slate-200">2023-09-15</p>
                             <p className="text-xs text-slate-500 dark:text-slate-400">$4,350.00</p>
                         </div>
                         <button className="p-2 text-slate-400"><Download size={18} /></button>
                    </div>
                </div>
                <button className="w-full mt-4 py-2 text-sm text-emerald-600 dark:text-emerald-400 font-medium border border-emerald-200 dark:border-emerald-800 rounded-lg hover:bg-emerald-50 dark:hover:bg-emerald-900/20 transition">
                    View All History
                </button>
            </div>

             <div className="bg-gradient-to-br from-emerald-800 to-emerald-900 dark:from-emerald-900 dark:to-emerald-950 rounded-xl shadow-lg p-5 text-white">
                <h3 className="font-bold flex items-center gap-2 mb-2">
                    <Upload className="w-4 h-4 text-emerald-300" /> File a Request
                </h3>
                <p className="text-xs text-emerald-100 mb-4">Need to file overtime, leave, or correct a log?</p>
                <div className="grid grid-cols-2 gap-2">
                    <button className="text-xs bg-emerald-700 hover:bg-emerald-600 dark:bg-emerald-800 dark:hover:bg-emerald-700 py-2 rounded text-emerald-50 transition">Leave</button>
                    <button className="text-xs bg-emerald-700 hover:bg-emerald-600 dark:bg-emerald-800 dark:hover:bg-emerald-700 py-2 rounded text-emerald-50 transition">Overtime</button>
                    <button className="text-xs bg-emerald-700 hover:bg-emerald-600 dark:bg-emerald-800 dark:hover:bg-emerald-700 py-2 rounded text-emerald-50 transition">Loan</button>
                    <button className="text-xs bg-emerald-700 hover:bg-emerald-600 dark:bg-emerald-800 dark:hover:bg-emerald-700 py-2 rounded text-emerald-50 transition">Log Correction</button>
                </div>
            </div>
        </div>
      </div>
    </div>
  );
};