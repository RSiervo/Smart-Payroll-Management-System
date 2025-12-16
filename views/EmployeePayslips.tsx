
import React, { useState } from 'react';
import { Download, FileText, DollarSign, Filter, Calendar, Eye, X, Printer, Loader, CheckCircle } from 'lucide-react';
import { PayrollRecord, Employee } from '../types';

interface EmployeePayslipsProps {
    payrollHistory: PayrollRecord[];
    currentUser: Employee;
}

export const EmployeePayslips: React.FC<EmployeePayslipsProps> = ({ payrollHistory, currentUser }) => {
    const [selectedPayslip, setSelectedPayslip] = useState<PayrollRecord | null>(null);
    const [downloadingId, setDownloadingId] = useState<string | null>(null);
    const [successMsg, setSuccessMsg] = useState('');

    // Filter payroll records for the logged-in employee
    const myPayslips = payrollHistory.filter(record => record.employeeId === currentUser.id);

    // Calculate Totals
    const totalNetPay = myPayslips.reduce((sum, record) => sum + record.netPay, 0);
    const totalDeductions = myPayslips.reduce((sum, record) => sum + record.deductions, 0);

    const handleDownload = (id: string, e?: React.MouseEvent) => {
        e?.stopPropagation();
        setDownloadingId(id);
        // Simulate download delay
        setTimeout(() => {
            setDownloadingId(null);
            setSuccessMsg('Payslip PDF downloaded successfully.');
            setTimeout(() => setSuccessMsg(''), 3000);
        }, 1500);
    };

    // Helper for MM-DD-YYYY Date format
    const formatDate = (dateStr: string) => {
        const d = new Date(dateStr);
        return d.toLocaleDateString('en-US', { year: 'numeric', month: '2-digit', day: '2-digit' }).replace(/\//g, '-');
    };

    const formatCurrency = (amount: number) => `₱${amount.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;

    // Custom Logo for Payslip
    const AFPMBAILogo = () => (
        <svg viewBox="0 0 100 100" fill="currentColor" className="w-12 h-12 text-emerald-700">
          <path d="M50 0 L62 25 L62 100 L38 100 L38 25 Z" />
          <path d="M36 25 L0 45 L0 80 L36 100 Z" />
          <path d="M64 25 L100 45 L100 80 L64 100 Z" />
        </svg>
    );

    return (
        <div className="space-y-6 animate-in fade-in duration-500 relative">
            
            {/* Global Success Toast */}
            {successMsg && (
                <div className="fixed top-6 right-6 z-50 bg-emerald-600 text-white px-6 py-3 rounded-lg shadow-xl flex items-center gap-3 animate-in fade-in slide-in-from-top-4 duration-300">
                    <CheckCircle size={20} className="text-white" />
                    <span className="font-medium">{successMsg}</span>
                </div>
            )}

            <div className="flex flex-col md:flex-row justify-between items-end md:items-center gap-4">
                <div>
                    <h2 className="text-2xl font-bold text-slate-800 dark:text-white">My Payslips</h2>
                    <p className="text-slate-500 dark:text-slate-400">View and download your payment history.</p>
                </div>
                <div className="flex items-center gap-2 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg p-1">
                    <button className="px-3 py-1 text-sm font-medium bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-400 rounded">2023</button>
                    <button className="px-3 py-1 text-sm font-medium text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-slate-200">2022</button>
                </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                {/* Summary Cards */}
                <div className="bg-white dark:bg-slate-800 p-5 rounded-xl shadow-sm border border-slate-200 dark:border-slate-700 transition-colors">
                    <div className="flex items-center gap-3 mb-2">
                        <div className="p-2 bg-emerald-100 dark:bg-emerald-900/30 text-emerald-600 dark:text-emerald-400 rounded-lg">
                            <DollarSign size={20} />
                        </div>
                        <p className="text-xs font-bold text-slate-400 uppercase">Total Net Pay (YTD)</p>
                    </div>
                    <h3 className="text-2xl font-bold text-slate-800 dark:text-white">{formatCurrency(totalNetPay)}</h3>
                </div>
                <div className="bg-white dark:bg-slate-800 p-5 rounded-xl shadow-sm border border-slate-200 dark:border-slate-700 transition-colors">
                    <div className="flex items-center gap-3 mb-2">
                        <div className="p-2 bg-blue-100 dark:bg-blue-900/30 text-blue-600 dark:text-blue-400 rounded-lg">
                            <FileText size={20} />
                        </div>
                        <p className="text-xs font-bold text-slate-400 uppercase">Total Deductions</p>
                    </div>
                    <h3 className="text-2xl font-bold text-slate-800 dark:text-white">{formatCurrency(totalDeductions)}</h3>
                </div>
            </div>

            <div className="bg-white dark:bg-slate-800 rounded-xl shadow-sm border border-slate-200 dark:border-slate-700 overflow-hidden transition-colors">
                <div className="p-5 border-b border-slate-100 dark:border-slate-700 flex items-center gap-4">
                    <div className="flex-1 relative">
                        <Filter className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={16} />
                        <input 
                            type="text" 
                            placeholder="Filter by date..." 
                            className="w-full pl-10 pr-4 py-2 text-sm border border-slate-200 dark:border-slate-600 dark:bg-slate-700 dark:text-white rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-500"
                        />
                    </div>
                    <button className="text-sm font-medium text-emerald-600 dark:text-emerald-400">Export All CSV</button>
                </div>
                <div className="overflow-x-auto">
                    <table className="w-full text-sm text-left">
                        <thead className="text-xs text-slate-500 dark:text-slate-400 uppercase bg-slate-50 dark:bg-slate-900">
                            <tr>
                                <th className="px-6 py-4">Pay Period</th>
                                <th className="px-6 py-4">Gross Pay</th>
                                <th className="px-6 py-4">Deductions</th>
                                <th className="px-6 py-4">Net Pay</th>
                                <th className="px-6 py-4">Status</th>
                                <th className="px-6 py-4 text-center">Actions</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100 dark:divide-slate-700">
                            {myPayslips.length === 0 ? (
                                <tr>
                                    <td colSpan={6} className="px-6 py-8 text-center text-slate-500 dark:text-slate-400">
                                        No payslip history found.
                                    </td>
                                </tr>
                            ) : (
                                myPayslips.map((pay) => (
                                    <tr 
                                        key={pay.id} 
                                        onClick={() => setSelectedPayslip(pay)}
                                        className="hover:bg-slate-50 dark:hover:bg-slate-700 transition-colors cursor-pointer group"
                                    >
                                        <td className="px-6 py-4">
                                            <div className="flex items-center gap-3">
                                                <div className="p-2 bg-slate-100 dark:bg-slate-700 rounded text-slate-500 dark:text-slate-400 group-hover:text-emerald-600 dark:group-hover:text-emerald-400 transition-colors">
                                                    <Calendar size={16} />
                                                </div>
                                                <div>
                                                    <p className="font-medium text-slate-800 dark:text-white">{formatDate(pay.payPeriodEnd)}</p>
                                                    <p className="text-xs text-slate-500 dark:text-slate-400">{formatDate(pay.payPeriodStart)} - {formatDate(pay.payPeriodEnd)}</p>
                                                </div>
                                            </div>
                                        </td>
                                        <td className="px-6 py-4 text-slate-600 dark:text-slate-300 font-medium">
                                            {formatCurrency(pay.basePay + pay.overtimePay + pay.bonuses)}
                                        </td>
                                        <td className="px-6 py-4 text-red-500 dark:text-red-400">
                                            -{formatCurrency(pay.deductions)}
                                        </td>
                                        <td className="px-6 py-4 font-bold text-slate-800 dark:text-white">
                                            {formatCurrency(pay.netPay)}
                                        </td>
                                        <td className="px-6 py-4">
                                            <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-medium bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400">
                                                PAID
                                            </span>
                                        </td>
                                        <td className="px-6 py-4">
                                            <div className="flex items-center justify-center gap-2">
                                                <button 
                                                    onClick={(e) => { e.stopPropagation(); setSelectedPayslip(pay); }}
                                                    className="text-slate-400 hover:text-emerald-600 dark:hover:text-emerald-400 hover:bg-emerald-50 dark:hover:bg-emerald-900/30 p-2 rounded-lg transition-colors" 
                                                    title="View Payslip"
                                                >
                                                    <Eye size={18} />
                                                </button>
                                                <button 
                                                    onClick={(e) => handleDownload(pay.id, e)}
                                                    className="text-slate-400 hover:text-emerald-600 dark:hover:text-emerald-400 hover:bg-emerald-50 dark:hover:bg-emerald-900/30 p-2 rounded-lg transition-colors relative" 
                                                    title="Download PDF"
                                                    disabled={downloadingId === pay.id}
                                                >
                                                    {downloadingId === pay.id ? <Loader size={18} className="animate-spin text-emerald-600" /> : <Download size={18} />}
                                                </button>
                                            </div>
                                        </td>
                                    </tr>
                                ))
                            )}
                        </tbody>
                    </table>
                </div>
            </div>

            {/* Payslip Modal */}
            {selectedPayslip && (
                <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm print:bg-white print:p-0">
                    <div className="bg-white dark:bg-slate-800 w-full max-w-3xl rounded-xl shadow-2xl overflow-hidden animate-in fade-in zoom-in-95 duration-200 print:shadow-none print:w-full print:max-w-none print:rounded-none print:dark:bg-white print:dark:text-black">
                        
                        {/* Modal Header Actions */}
                        <div className="p-4 border-b border-slate-100 dark:border-slate-700 flex justify-between items-center print:hidden">
                            <h3 className="font-bold text-lg text-slate-800 dark:text-white flex items-center gap-2">
                                <FileText size={20} className="text-emerald-600" /> Payslip Preview
                            </h3>
                            <div className="flex items-center gap-2">
                                <button 
                                    onClick={() => window.print()}
                                    className="p-2 text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-700 rounded-lg transition flex items-center gap-2 text-sm font-medium"
                                >
                                    <Printer size={18} /> Print
                                </button>
                                <button 
                                    onClick={() => handleDownload(selectedPayslip.id)}
                                    className="p-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg transition flex items-center gap-2 text-sm font-bold shadow-sm"
                                >
                                    {downloadingId === selectedPayslip.id ? <Loader size={18} className="animate-spin" /> : <Download size={18} />}
                                    Download
                                </button>
                                <div className="w-px h-6 bg-slate-200 dark:bg-slate-700 mx-1"></div>
                                <button 
                                    onClick={() => setSelectedPayslip(null)}
                                    className="p-2 text-slate-400 hover:text-red-500 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-full transition"
                                >
                                    <X size={22} />
                                </button>
                            </div>
                        </div>

                        {/* Printable Content */}
                        <div className="p-8 print:p-0" id="printable-payslip">
                            {/* Header */}
                            <div className="flex justify-between items-start border-b-2 border-slate-800 dark:border-slate-200 pb-6 mb-6">
                                <div className="flex items-center gap-4">
                                    <AFPMBAILogo />
                                    <div>
                                        <h1 className="text-2xl font-bold text-slate-900 dark:text-white print:text-black">AFPMBAI</h1>
                                        <p className="text-xs text-slate-500 dark:text-slate-400 print:text-gray-600 uppercase tracking-wider">Payroll System</p>
                                    </div>
                                </div>
                                <div className="text-right">
                                    <h2 className="text-xl font-bold text-slate-800 dark:text-white print:text-black">PAYSLIP</h2>
                                    <p className="text-sm text-slate-600 dark:text-slate-300 print:text-gray-800 font-medium mt-1">Period: {formatDate(selectedPayslip.payPeriodStart)} - {formatDate(selectedPayslip.payPeriodEnd)}</p>
                                    <p className="text-xs text-slate-400 dark:text-slate-500 print:text-gray-500 mt-1">Generated: {formatDate(selectedPayslip.generatedDate)}</p>
                                </div>
                            </div>

                            {/* Employee Info Grid */}
                            <div className="grid grid-cols-2 gap-8 mb-8">
                                <div>
                                    <h4 className="text-xs font-bold text-slate-400 dark:text-slate-500 uppercase mb-3 border-b border-slate-100 dark:border-slate-700 pb-1">Employee Details</h4>
                                    <div className="space-y-1 text-sm">
                                        <div className="flex justify-between">
                                            <span className="text-slate-500 dark:text-slate-400">Name:</span>
                                            <span className="font-bold text-slate-800 dark:text-white">{currentUser.firstName} {currentUser.lastName}</span>
                                        </div>
                                        <div className="flex justify-between">
                                            <span className="text-slate-500 dark:text-slate-400">Employee ID:</span>
                                            <span className="font-medium text-slate-800 dark:text-white">{currentUser.id}</span>
                                        </div>
                                        <div className="flex justify-between">
                                            <span className="text-slate-500 dark:text-slate-400">Department:</span>
                                            <span className="font-medium text-slate-800 dark:text-white">{currentUser.department}</span>
                                        </div>
                                        <div className="flex justify-between">
                                            <span className="text-slate-500 dark:text-slate-400">Position:</span>
                                            <span className="font-medium text-slate-800 dark:text-white">{currentUser.position}</span>
                                        </div>
                                    </div>
                                </div>
                                <div>
                                    <h4 className="text-xs font-bold text-slate-400 dark:text-slate-500 uppercase mb-3 border-b border-slate-100 dark:border-slate-700 pb-1">Payroll Details</h4>
                                    <div className="space-y-1 text-sm">
                                        <div className="flex justify-between">
                                            <span className="text-slate-500 dark:text-slate-400">Pay Date:</span>
                                            <span className="font-bold text-slate-800 dark:text-white">{formatDate(selectedPayslip.payPeriodEnd)}</span>
                                        </div>
                                        <div className="flex justify-between">
                                            <span className="text-slate-500 dark:text-slate-400">Status:</span>
                                            <span className="font-bold text-emerald-600 dark:text-emerald-400 uppercase">{selectedPayslip.status}</span>
                                        </div>
                                        <div className="flex justify-between">
                                            <span className="text-slate-500 dark:text-slate-400">Tax Status:</span>
                                            <span className="font-medium text-slate-800 dark:text-white">Single / Taxable</span>
                                        </div>
                                        <div className="flex justify-between">
                                            <span className="text-slate-500 dark:text-slate-400">Reference:</span>
                                            <span className="font-medium text-slate-800 dark:text-white">{selectedPayslip.id.split('-')[1]}</span>
                                        </div>
                                    </div>
                                </div>
                            </div>

                            {/* Earnings & Deductions */}
                            <div className="grid grid-cols-2 gap-8 mb-8">
                                <div className="bg-slate-50 dark:bg-slate-700/30 p-4 rounded-lg border border-slate-100 dark:border-slate-700 print:border-gray-200 print:bg-gray-50">
                                    <h4 className="text-sm font-bold text-emerald-700 dark:text-emerald-400 uppercase mb-4 flex justify-between items-center">
                                        Earnings
                                    </h4>
                                    <div className="space-y-2 text-sm">
                                        <div className="flex justify-between">
                                            <span className="text-slate-600 dark:text-slate-300">Basic Pay</span>
                                            <span className="font-medium text-slate-800 dark:text-white">{formatCurrency(selectedPayslip.basePay)}</span>
                                        </div>
                                        <div className="flex justify-between">
                                            <span className="text-slate-600 dark:text-slate-300">Overtime</span>
                                            <span className="font-medium text-slate-800 dark:text-white">{formatCurrency(selectedPayslip.overtimePay)}</span>
                                        </div>
                                        <div className="flex justify-between">
                                            <span className="text-slate-600 dark:text-slate-300">Bonuses / Adjustments</span>
                                            <span className="font-medium text-slate-800 dark:text-white">{formatCurrency(selectedPayslip.bonuses)}</span>
                                        </div>
                                    </div>
                                    <div className="mt-4 pt-3 border-t border-slate-200 dark:border-slate-600 flex justify-between font-bold text-slate-800 dark:text-white">
                                        <span>Total Earnings</span>
                                        <span>{formatCurrency(selectedPayslip.basePay + selectedPayslip.overtimePay + selectedPayslip.bonuses)}</span>
                                    </div>
                                </div>

                                <div className="bg-slate-50 dark:bg-slate-700/30 p-4 rounded-lg border border-slate-100 dark:border-slate-700 print:border-gray-200 print:bg-gray-50">
                                    <h4 className="text-sm font-bold text-red-600 dark:text-red-400 uppercase mb-4 flex justify-between items-center">
                                        Deductions
                                    </h4>
                                    <div className="space-y-2 text-sm">
                                        {/* Mock Breakdown proportional to total deductions for display */}
                                        <div className="flex justify-between">
                                            <span className="text-slate-600 dark:text-slate-300">Withholding Tax</span>
                                            <span className="font-medium text-slate-800 dark:text-white">{formatCurrency(selectedPayslip.deductions * 0.60)}</span>
                                        </div>
                                        <div className="flex justify-between">
                                            <span className="text-slate-600 dark:text-slate-300">SSS Contribution</span>
                                            <span className="font-medium text-slate-800 dark:text-white">{formatCurrency(selectedPayslip.deductions * 0.20)}</span>
                                        </div>
                                        <div className="flex justify-between">
                                            <span className="text-slate-600 dark:text-slate-300">PhilHealth</span>
                                            <span className="font-medium text-slate-800 dark:text-white">{formatCurrency(selectedPayslip.deductions * 0.10)}</span>
                                        </div>
                                        <div className="flex justify-between">
                                            <span className="text-slate-600 dark:text-slate-300">Pag-IBIG</span>
                                            <span className="font-medium text-slate-800 dark:text-white">{formatCurrency(selectedPayslip.deductions * 0.10)}</span>
                                        </div>
                                    </div>
                                    <div className="mt-4 pt-3 border-t border-slate-200 dark:border-slate-600 flex justify-between font-bold text-red-600 dark:text-red-400">
                                        <span>Total Deductions</span>
                                        <span>-{formatCurrency(selectedPayslip.deductions)}</span>
                                    </div>
                                </div>
                            </div>

                            {/* Net Pay Footer */}
                            <div className="bg-slate-900 text-white p-6 rounded-xl flex justify-between items-center print:bg-black print:text-white">
                                <div>
                                    <p className="text-sm text-slate-400 uppercase tracking-widest font-semibold mb-1">Net Pay</p>
                                    <p className="text-xs text-slate-500 italic">Credited to Account {currentUser.bankAccount}</p>
                                </div>
                                <h2 className="text-4xl font-bold tracking-tight">{formatCurrency(selectedPayslip.netPay)}</h2>
                            </div>
                            
                            <div className="mt-8 text-center text-xs text-slate-400 dark:text-slate-500 print:text-gray-500">
                                <p>This is a system generated payslip. No signature required.</p>
                                <p>AFPMBAI &copy; 2023</p>
                            </div>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};
