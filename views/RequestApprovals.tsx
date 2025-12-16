
import React, { useState } from 'react';
import { 
  CheckCircle, XCircle, Clock, History, Inbox, AlertTriangle, X
} from 'lucide-react';
import { ApplicationRequest, RequestStatus, RequestType } from '../types';

interface RequestApprovalsProps {
  requests: ApplicationRequest[];
  onUpdateStatus: (id: string, status: RequestStatus, comment?: string) => void;
  showToast: (message: string, type: 'success' | 'error' | 'info') => void;
}

export const RequestApprovals: React.FC<RequestApprovalsProps> = ({ requests, onUpdateStatus, showToast }) => {
  const [activeTab, setActiveTab] = useState<'pending' | 'history'>('pending');
  
  // Rejection Modal State
  const [isRejectModalOpen, setIsRejectModalOpen] = useState(false);
  const [selectedRequestId, setSelectedRequestId] = useState<string | null>(null);
  const [rejectionReason, setRejectionReason] = useState('');

  const pendingRequests = requests.filter(r => r.status === RequestStatus.PENDING);
  const historyRequests = requests.filter(r => r.status !== RequestStatus.PENDING);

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

  // Helper to format details for table view
  const getRequestDetails = (req: ApplicationRequest) => {
      if (req.type === RequestType.OVERTIME) {
          return (
              <div className="text-xs">
                  <p><span className="font-semibold">Date:</span> {formatDate(req.details.startDate)}</p>
                  <p><span className="font-semibold">Time:</span> {formatTime(req.details.startTime)} - {formatTime(req.details.endTime)} ({req.details.hours} hrs)</p>
                  <p className="text-emerald-600 dark:text-emerald-400 font-medium">{req.details.overtimeType}</p>
              </div>
          );
      }
      return (
          <div className="text-xs">
             {req.details.leaveType && <p className="font-semibold text-emerald-600 dark:text-emerald-400">{req.details.leaveType}</p>}
             {req.details.startDate && <p>{formatDate(req.details.startDate)} {req.details.endDate ? `to ${formatDate(req.details.endDate)}` : ''}</p>}
             {req.details.destination && <p>Loc: {req.details.destination}</p>}
             {req.details.purpose && <p>Purpose: {req.details.purpose}</p>}
             {req.details.reason && <p className="italic text-slate-500 mt-1 truncate max-w-[200px]">"{req.details.reason}"</p>}
          </div>
      );
  };

  const handleApprove = (id: string) => {
      onUpdateStatus(id, RequestStatus.APPROVED);
      showToast('Request approved successfully.', 'success');
  };

  const openRejectModal = (id: string) => {
      setSelectedRequestId(id);
      setRejectionReason('');
      setIsRejectModalOpen(true);
  };

  const confirmReject = () => {
      if (selectedRequestId) {
          onUpdateStatus(selectedRequestId, RequestStatus.REJECTED, rejectionReason);
          showToast('Request rejected.', 'info');
          setIsRejectModalOpen(false);
      }
  };

  return (
    <div className="space-y-6 animate-in fade-in duration-500">
       <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h2 className="text-2xl font-bold text-slate-800 dark:text-white">Request Approvals</h2>
          <p className="text-slate-500 dark:text-slate-400">Manage employee applications and requests.</p>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex gap-1 bg-slate-100 dark:bg-slate-800 p-1 rounded-lg w-fit">
          <button
            onClick={() => setActiveTab('pending')}
            className={`px-4 py-2 rounded-md text-sm font-medium transition-all flex items-center gap-2 ${
                activeTab === 'pending' 
                ? 'bg-white dark:bg-slate-700 text-emerald-600 dark:text-emerald-400 shadow-sm' 
                : 'text-slate-500 dark:text-slate-400 hover:text-slate-700 dark:hover:text-slate-200'
            }`}
          >
             <Inbox size={16} /> Pending ({pendingRequests.length})
          </button>
          <button
            onClick={() => setActiveTab('history')}
            className={`px-4 py-2 rounded-md text-sm font-medium transition-all flex items-center gap-2 ${
                activeTab === 'history' 
                ? 'bg-white dark:bg-slate-700 text-emerald-600 dark:text-emerald-400 shadow-sm' 
                : 'text-slate-500 dark:text-slate-400 hover:text-slate-700 dark:hover:text-slate-200'
            }`}
          >
             <History size={16} /> History
          </button>
      </div>

      {activeTab === 'pending' && (
        <div className="bg-white dark:bg-slate-800 rounded-xl shadow-sm border border-slate-200 dark:border-slate-700 overflow-hidden transition-colors">
            <div className="p-4 border-b border-slate-100 dark:border-slate-700 bg-amber-50 dark:bg-amber-900/10 flex justify-between items-center">
                <h3 className="font-bold text-amber-800 dark:text-amber-500 flex items-center gap-2">
                <Clock size={20} /> Pending Actions
                </h3>
            </div>
            
            <div className="overflow-x-auto">
                <table className="w-full text-sm text-left">
                    <thead className="bg-slate-50 dark:bg-slate-900 text-slate-500 dark:text-slate-400 uppercase text-xs font-semibold">
                        <tr>
                            <th className="px-6 py-4">Employee</th>
                            <th className="px-6 py-4">Request Type</th>
                            <th className="px-6 py-4">Date Filed</th>
                            <th className="px-6 py-4">Details</th>
                            <th className="px-6 py-4 text-center">Actions</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100 dark:divide-slate-700">
                        {pendingRequests.length === 0 ? (
                            <tr>
                                <td colSpan={5} className="px-6 py-12 text-center text-slate-500 dark:text-slate-400">
                                    <div className="flex flex-col items-center gap-2">
                                        <CheckCircle className="w-10 h-10 text-green-400 opacity-50" />
                                        <p>All caught up! No pending requests.</p>
                                    </div>
                                </td>
                            </tr>
                        ) : (
                            pendingRequests.map((req) => (
                                <tr key={req.id} className="hover:bg-slate-50 dark:hover:bg-slate-700/50 transition-colors">
                                    <td className="px-6 py-4 font-bold text-slate-800 dark:text-white">
                                        {req.employeeName}
                                    </td>
                                    <td className="px-6 py-4">
                                        <span className="text-xs font-bold px-2 py-1 bg-slate-100 dark:bg-slate-700 text-slate-600 dark:text-slate-300 rounded uppercase">
                                            {req.type}
                                        </span>
                                    </td>
                                    <td className="px-6 py-4 text-slate-600 dark:text-slate-300">
                                        {formatDate(req.dateFiled)}
                                    </td>
                                    <td className="px-6 py-4 text-slate-600 dark:text-slate-300">
                                        {getRequestDetails(req)}
                                    </td>
                                    <td className="px-6 py-4">
                                        <div className="flex items-center justify-center gap-2">
                                            <button 
                                                onClick={() => handleApprove(req.id)}
                                                className="p-2 bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-400 rounded-lg hover:bg-emerald-200 dark:hover:bg-emerald-900/50 transition"
                                                title="Approve"
                                            >
                                                <CheckCircle size={18} />
                                            </button>
                                            <button 
                                                onClick={() => openRejectModal(req.id)}
                                                className="p-2 bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400 rounded-lg hover:bg-red-200 dark:hover:bg-red-900/50 transition"
                                                title="Reject"
                                            >
                                                <XCircle size={18} />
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
      )}

      {activeTab === 'history' && (
        <div className="bg-white dark:bg-slate-800 rounded-xl shadow-sm border border-slate-200 dark:border-slate-700 overflow-hidden transition-colors">
            <div className="p-4 border-b border-slate-100 dark:border-slate-700 bg-slate-50 dark:bg-slate-900">
                <h3 className="font-bold text-slate-700 dark:text-slate-200 flex items-center gap-2">
                    <History size={20} /> Approval History
                </h3>
            </div>
            <div className="overflow-x-auto">
                <table className="w-full text-sm text-left">
                    <thead className="bg-slate-50 dark:bg-slate-900 text-slate-500 dark:text-slate-400 uppercase text-xs font-semibold">
                        <tr>
                            <th className="px-6 py-4">Employee</th>
                            <th className="px-6 py-4">Type</th>
                            <th className="px-6 py-4">Date Filed</th>
                            <th className="px-6 py-4">Details</th>
                            <th className="px-6 py-4">Status</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100 dark:divide-slate-700">
                        {historyRequests.length === 0 ? (
                             <tr>
                                <td colSpan={5} className="px-6 py-8 text-center text-slate-500 dark:text-slate-400">
                                    No history records found.
                                </td>
                            </tr>
                        ) : (
                            historyRequests.map((req) => (
                                <tr key={req.id} className="hover:bg-slate-50 dark:hover:bg-slate-700 transition-colors opacity-90">
                                    <td className="px-6 py-4 font-medium text-slate-800 dark:text-white">{req.employeeName}</td>
                                    <td className="px-6 py-4 text-slate-600 dark:text-slate-300">{req.type}</td>
                                    <td className="px-6 py-4 text-slate-500 dark:text-slate-400">{formatDate(req.dateFiled)}</td>
                                    <td className="px-6 py-4 text-slate-500 dark:text-slate-400">
                                        {getRequestDetails(req)}
                                    </td>
                                    <td className="px-6 py-4">
                                        <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-bold ${
                                            req.status === RequestStatus.APPROVED ? 'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400' : 'bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400'
                                        }`}>
                                            {req.status}
                                        </span>
                                    </td>
                                </tr>
                            ))
                        )}
                    </tbody>
                </table>
            </div>
        </div>
      )}

      {/* Reject Modal */}
      {isRejectModalOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-sm">
              <div className="bg-white dark:bg-slate-800 rounded-xl shadow-xl w-full max-w-sm transition-colors animate-in fade-in zoom-in-95 duration-200">
                  <div className="p-6 border-b border-slate-100 dark:border-slate-700 flex justify-between items-center">
                      <h3 className="text-lg font-bold text-slate-800 dark:text-white flex items-center gap-2">
                          <XCircle size={18} className="text-red-500" /> Reject Request
                      </h3>
                      <button onClick={() => setIsRejectModalOpen(false)} className="text-slate-400 hover:text-slate-600 dark:hover:text-slate-200"><X size={20}/></button>
                  </div>
                  <div className="p-6 space-y-4">
                      <div className="bg-red-50 dark:bg-red-900/20 p-3 rounded-lg border border-red-100 dark:border-red-800">
                          <p className="text-xs text-red-700 dark:text-red-300 font-medium">Please provide a reason for declining this request. This will be visible to the employee.</p>
                      </div>
                      <div>
                          <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">Reason for Rejection</label>
                          <textarea 
                              rows={3}
                              className="w-full p-2.5 border border-slate-300 dark:border-slate-600 dark:bg-slate-700 dark:text-white rounded-lg focus:ring-red-500 focus:border-red-500 text-sm"
                              placeholder="e.g., Insufficient leave credits..."
                              value={rejectionReason}
                              onChange={(e) => setRejectionReason(e.target.value)}
                          />
                      </div>
                  </div>
                  <div className="p-6 border-t border-slate-100 dark:border-slate-700 flex justify-end gap-3 bg-slate-50 dark:bg-slate-900/50 rounded-b-xl">
                      <button 
                          onClick={() => setIsRejectModalOpen(false)}
                          className="px-4 py-2 text-slate-700 dark:text-slate-300 hover:bg-white dark:hover:bg-slate-700 rounded-lg font-medium transition border border-slate-200 dark:border-slate-600 text-sm"
                      >
                          Cancel
                      </button>
                      <button 
                          onClick={confirmReject}
                          disabled={!rejectionReason.trim()}
                          className="px-6 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 font-medium transition shadow-sm text-sm disabled:opacity-50 disabled:cursor-not-allowed"
                      >
                          Confirm Rejection
                      </button>
                  </div>
              </div>
          </div>
      )}
    </div>
  );
};
