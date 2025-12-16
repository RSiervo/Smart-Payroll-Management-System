
import React, { useState, useMemo } from 'react';
import { 
  Filter, Search, Clock, CheckCircle, XCircle, FileText, ChevronDown, UserCheck
} from 'lucide-react';
import { Employee, ApplicationRequest, RequestStatus, RequestType } from '../types';

interface EmployeeRequestsProps {
  currentUser: Employee;
  requests: ApplicationRequest[];
}

export const EmployeeRequests: React.FC<EmployeeRequestsProps> = ({ currentUser, requests }) => {
  const [filterType, setFilterType] = useState<string>('All');
  const [filterStatus, setFilterStatus] = useState<string>('All');
  const [search, setSearch] = useState('');

  const myRequests = useMemo(() => {
    return requests
        .filter(req => req.employeeId === currentUser.id)
        .sort((a, b) => new Date(b.dateFiled).getTime() - new Date(a.dateFiled).getTime());
  }, [requests, currentUser.id]);

  const filteredRequests = useMemo(() => {
    return myRequests.filter(req => {
        const matchesType = filterType === 'All' || req.type === filterType;
        const matchesStatus = filterStatus === 'All' || req.status === filterStatus;
        const matchesSearch = 
            req.details.reason?.toLowerCase().includes(search.toLowerCase()) || 
            req.type.toLowerCase().includes(search.toLowerCase()) ||
            req.dateFiled.includes(search);
        
        return matchesType && matchesStatus && matchesSearch;
    });
  }, [myRequests, filterType, filterStatus, search]);

  const getStatusColor = (status: RequestStatus) => {
      switch (status) {
          case RequestStatus.APPROVED: return 'bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-400';
          case RequestStatus.REJECTED: return 'bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400';
          default: return 'bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-400';
      }
  };

  const getStatusIcon = (status: RequestStatus) => {
      switch (status) {
          case RequestStatus.APPROVED: return <CheckCircle size={14} />;
          case RequestStatus.REJECTED: return <XCircle size={14} />;
          default: return <Clock size={14} />;
      }
  };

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

  const formatDetails = (req: ApplicationRequest) => {
      if (req.type === RequestType.OVERTIME) {
          return (
              <span className="flex flex-col">
                  <span>{req.details.overtimeType}</span>
                  <span className="text-xs opacity-75">{formatTime(req.details.startTime)} - {formatTime(req.details.endTime)} ({req.details.hours} hrs)</span>
              </span>
          );
      }
      if (req.type === RequestType.LEAVE) {
          return (
              <span className="flex flex-col">
                  <span>{req.details.leaveType}</span>
                  {req.details.startDate && (
                      <span className="text-xs opacity-75">{formatDate(req.details.startDate)} {req.details.endDate ? `to ${formatDate(req.details.endDate)}` : ''}</span>
                  )}
              </span>
          );
      }
      return (
          <span className="flex flex-col">
              <span>{req.details.reason || req.details.purpose || req.type}</span>
              {req.details.destination && <span className="text-xs opacity-75">{req.details.destination}</span>}
          </span>
      );
  };

  return (
    <div className="space-y-6 animate-in fade-in duration-500">
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
            <div>
                <h2 className="text-2xl font-bold text-slate-800 dark:text-white">My Requests</h2>
                <p className="text-slate-500 dark:text-slate-400">Track the status of your applications.</p>
            </div>
        </div>

        {/* Filters */}
        <div className="bg-white dark:bg-slate-800 p-4 rounded-xl shadow-sm border border-slate-200 dark:border-slate-700 flex flex-col md:flex-row gap-4 transition-colors">
            <div className="flex-1 relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
                <input 
                    type="text" 
                    placeholder="Search requests..." 
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    className="w-full pl-10 pr-4 py-2 border border-slate-200 dark:border-slate-600 dark:bg-slate-700 dark:text-white rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-500 text-sm"
                />
            </div>
            <div className="flex gap-4">
                <div className="relative min-w-[180px]">
                    <Filter className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={16} />
                    <select
                        value={filterType}
                        onChange={(e) => setFilterType(e.target.value)}
                        className="w-full pl-10 pr-8 py-2 border border-slate-200 dark:border-slate-600 dark:bg-slate-700 dark:text-white rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-500 text-sm appearance-none cursor-pointer bg-transparent"
                    >
                        <option value="All">All Types</option>
                        {Object.values(RequestType).map(type => (
                            <option key={type} value={type}>{type}</option>
                        ))}
                    </select>
                    <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none" size={16} />
                </div>
                <div className="relative min-w-[150px]">
                    <div className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400">
                        {getStatusIcon(filterStatus === 'All' ? RequestStatus.PENDING : filterStatus as RequestStatus)}
                    </div>
                    <select
                        value={filterStatus}
                        onChange={(e) => setFilterStatus(e.target.value)}
                        className="w-full pl-10 pr-8 py-2 border border-slate-200 dark:border-slate-600 dark:bg-slate-700 dark:text-white rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-500 text-sm appearance-none cursor-pointer bg-transparent"
                    >
                        <option value="All">All Status</option>
                        {Object.values(RequestStatus).map(status => (
                            <option key={status} value={status}>{status}</option>
                        ))}
                    </select>
                    <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none" size={16} />
                </div>
            </div>
        </div>

        {/* Requests Table */}
        <div className="bg-white dark:bg-slate-800 rounded-xl shadow-sm border border-slate-200 dark:border-slate-700 overflow-hidden transition-colors">
            <div className="overflow-x-auto">
                <table className="w-full text-sm text-left">
                    <thead className="bg-slate-50 dark:bg-slate-900 text-slate-500 dark:text-slate-400 uppercase text-xs font-semibold">
                        <tr>
                            <th className="px-6 py-4">Date Filed</th>
                            <th className="px-6 py-4">Type</th>
                            <th className="px-6 py-4">Details</th>
                            <th className="px-6 py-4">Status</th>
                            <th className="px-6 py-4">Processed By / Remarks</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100 dark:divide-slate-700">
                        {filteredRequests.length === 0 ? (
                            <tr>
                                <td colSpan={5} className="px-6 py-12 text-center text-slate-500 dark:text-slate-400">
                                    <div className="flex flex-col items-center gap-2">
                                        <FileText className="w-10 h-10 text-slate-300 dark:text-slate-600" />
                                        <p>No requests found matching your filters.</p>
                                    </div>
                                </td>
                            </tr>
                        ) : (
                            filteredRequests.map((req) => (
                                <tr key={req.id} className="hover:bg-slate-50 dark:hover:bg-slate-700/50 transition-colors">
                                    <td className="px-6 py-4 text-slate-600 dark:text-slate-300 whitespace-nowrap">
                                        {formatDate(req.dateFiled)}
                                    </td>
                                    <td className="px-6 py-4">
                                        <span className="font-bold text-slate-700 dark:text-slate-200">
                                            {req.type}
                                        </span>
                                    </td>
                                    <td className="px-6 py-4 text-slate-600 dark:text-slate-300">
                                        {formatDetails(req)}
                                    </td>
                                    <td className="px-6 py-4">
                                        <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-bold ${getStatusColor(req.status)}`}>
                                            {getStatusIcon(req.status)}
                                            {req.status.toUpperCase()}
                                        </span>
                                    </td>
                                    <td className="px-6 py-4">
                                        {req.status === RequestStatus.PENDING ? (
                                            <span className="text-xs text-slate-400 italic">Waiting for approval...</span>
                                        ) : (
                                            <div className="flex flex-col gap-1">
                                                {req.approvedBy && (
                                                    <div className="flex items-center gap-1 text-xs text-slate-700 dark:text-slate-300 font-medium">
                                                        <UserCheck size={12} className="text-emerald-500" />
                                                        {req.approvedBy}
                                                    </div>
                                                )}
                                                {req.adminComment && (
                                                    <p className="text-xs text-slate-500 dark:text-slate-400 italic">
                                                        "{req.adminComment}"
                                                    </p>
                                                )}
                                            </div>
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
