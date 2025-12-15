
import React, { useState } from 'react';
import { Search, Download, FileText, Filter, ExternalLink, HardDrive, ChevronDown } from 'lucide-react';

interface FormDocument {
    id: string;
    title: string;
    description: string;
    category: 'SSS' | 'PhilHealth' | 'Pag-IBIG' | 'BIR' | 'Company' | 'Other';
    size: string;
    url: string;
}

const MOCK_FORMS: FormDocument[] = [
    { id: '1', title: 'SSS E-1 Form', description: 'Personal Record Form', category: 'SSS', size: '245 KB', url: '#' },
    { id: '2', title: 'SSS E-4 Form', description: 'Data Amendment Form', category: 'SSS', size: '180 KB', url: '#' },
    { id: '3', title: 'Salary Loan Application', description: 'Member Loan Application', category: 'SSS', size: '320 KB', url: '#' },
    { id: '4', title: 'Maternity Notification', description: 'Maternity Benefit Reimbursement Application', category: 'SSS', size: '210 KB', url: '#' },
    { id: '5', title: 'PMRF', description: 'PhilHealth Member Registration Form', category: 'PhilHealth', size: '1.2 MB', url: '#' },
    { id: '6', title: 'MCF', description: 'Member Data Amendment Form', category: 'PhilHealth', size: '850 KB', url: '#' },
    { id: '7', title: 'MDF', description: 'Member Data Form', category: 'Pag-IBIG', size: '450 KB', url: '#' },
    { id: '8', title: 'MPL Application', description: 'Multi-Purpose Loan Application Form', category: 'Pag-IBIG', size: '500 KB', url: '#' },
    { id: '9', title: 'Housing Loan App', description: 'Housing Loan Application', category: 'Pag-IBIG', size: '1.5 MB', url: '#' },
    { id: '10', title: 'BIR Form 1902', description: 'Application for Registration', category: 'BIR', size: '300 KB', url: '#' },
    { id: '11', title: 'BIR Form 2316', description: 'Certificate of Compensation Payment/Tax Withheld', category: 'BIR', size: '400 KB', url: '#' },
    { id: '12', title: 'Leave Application Form', description: 'AFPMBAI Standard Leave Form', category: 'Company', size: '120 KB', url: '#' },
    { id: '13', title: 'Overtime Request Form', description: 'Manual Overtime Authorization', category: 'Company', size: '115 KB', url: '#' },
    { id: '14', title: 'Official Business Form', description: 'OB Pass / Locator Slip', category: 'Company', size: '110 KB', url: '#' },
];

interface EmployeeFormsProps {
    showToast: (message: string, type: 'success' | 'error' | 'info') => void;
}

export const EmployeeForms: React.FC<EmployeeFormsProps> = ({ showToast }) => {
    const [search, setSearch] = useState('');
    const [categoryFilter, setCategoryFilter] = useState('All');

    const filteredForms = MOCK_FORMS.filter(form => {
        const matchesSearch = form.title.toLowerCase().includes(search.toLowerCase()) || 
                              form.description.toLowerCase().includes(search.toLowerCase());
        const matchesCategory = categoryFilter === 'All' || form.category === categoryFilter;
        return matchesSearch && matchesCategory;
    });

    const handleDownload = (form: FormDocument) => {
        showToast(`Downloading ${form.title}...`, 'info');
        // In a real app, this would trigger a file download
    };

    const categories = ['All', 'SSS', 'PhilHealth', 'Pag-IBIG', 'BIR', 'Company'];

    const getCategoryColor = (cat: string) => {
        switch(cat) {
            case 'SSS': return 'bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400';
            case 'PhilHealth': return 'bg-yellow-100 text-yellow-700 dark:bg-yellow-900/30 dark:text-yellow-400';
            case 'Pag-IBIG': return 'bg-orange-100 text-orange-700 dark:bg-orange-900/30 dark:text-orange-400';
            case 'BIR': return 'bg-cyan-100 text-cyan-700 dark:bg-cyan-900/30 dark:text-cyan-400';
            case 'Company': return 'bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-400';
            default: return 'bg-slate-100 text-slate-700 dark:bg-slate-700 dark:text-slate-300';
        }
    };

    return (
        <div className="space-y-6 animate-in fade-in duration-500">
            <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
                <div>
                    <h2 className="text-2xl font-bold text-slate-800 dark:text-white">Downloadable Forms</h2>
                    <p className="text-slate-500 dark:text-slate-400">Access and download government and company forms.</p>
                </div>
            </div>

            {/* Filters */}
            <div className="bg-white dark:bg-slate-800 p-4 rounded-xl shadow-sm border border-slate-200 dark:border-slate-700 flex flex-col md:flex-row gap-4 transition-colors">
                <div className="flex-1 relative">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
                    <input 
                        type="text" 
                        placeholder="Search for forms (e.g., Loan, BIR 2316)..." 
                        value={search}
                        onChange={(e) => setSearch(e.target.value)}
                        className="w-full pl-10 pr-4 py-2 border border-slate-200 dark:border-slate-600 dark:bg-slate-700 dark:text-white rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-500 text-sm"
                    />
                </div>
                <div className="relative min-w-[220px]">
                    <Filter className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
                    <select
                        value={categoryFilter}
                        onChange={(e) => setCategoryFilter(e.target.value)}
                        className="w-full pl-10 pr-10 py-2 border border-slate-200 dark:border-slate-600 dark:bg-slate-700 dark:text-white rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-500 text-sm appearance-none cursor-pointer bg-transparent"
                    >
                        {categories.map(cat => (
                            <option key={cat} value={cat}>{cat === 'All' ? 'All Categories' : cat}</option>
                        ))}
                    </select>
                    <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none" size={16} />
                </div>
            </div>

            {/* Forms Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
                {filteredForms.map(form => (
                    <div key={form.id} className="group bg-white dark:bg-slate-800 rounded-xl shadow-sm border border-slate-200 dark:border-slate-700 p-5 hover:shadow-md transition-all hover:-translate-y-1 relative overflow-hidden">
                        <div className="flex items-start justify-between mb-3">
                            <div className="p-3 bg-slate-50 dark:bg-slate-700 rounded-lg group-hover:bg-emerald-50 dark:group-hover:bg-emerald-900/20 transition-colors">
                                <FileText size={24} className="text-slate-400 group-hover:text-emerald-500 transition-colors" />
                            </div>
                            <span className={`text-[10px] font-bold px-2 py-1 rounded-full uppercase ${getCategoryColor(form.category)}`}>
                                {form.category}
                            </span>
                        </div>
                        
                        <h3 className="font-bold text-slate-800 dark:text-white mb-1 group-hover:text-emerald-600 dark:group-hover:text-emerald-400 transition-colors">
                            {form.title}
                        </h3>
                        <p className="text-xs text-slate-500 dark:text-slate-400 mb-4 h-8 line-clamp-2">
                            {form.description}
                        </p>

                        <div className="flex items-center justify-between pt-4 border-t border-slate-100 dark:border-slate-700">
                            <span className="text-xs font-mono text-slate-400">{form.size}</span>
                            <button 
                                onClick={() => handleDownload(form)}
                                className="flex items-center gap-1.5 text-xs font-bold text-emerald-600 dark:text-emerald-400 hover:text-emerald-700 dark:hover:text-emerald-300 transition-colors"
                            >
                                <Download size={14} /> Download
                            </button>
                        </div>
                    </div>
                ))}
            </div>

            {filteredForms.length === 0 && (
                <div className="text-center py-12 bg-slate-50 dark:bg-slate-800/50 rounded-xl border border-dashed border-slate-200 dark:border-slate-700">
                    <HardDrive className="mx-auto h-12 w-12 text-slate-300 dark:text-slate-600 mb-3" />
                    <h3 className="text-lg font-medium text-slate-900 dark:text-white">No forms found</h3>
                    <p className="text-slate-500 dark:text-slate-400">Try adjusting your search or filter.</p>
                </div>
            )}
        </div>
    );
};
