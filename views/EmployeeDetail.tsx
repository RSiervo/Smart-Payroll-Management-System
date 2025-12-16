
import React, { useState, useEffect, useRef } from 'react';
import { 
  ArrowLeft, Mail, Briefcase, Calendar, DollarSign, 
  CreditCard, CheckCircle, Clock, AlertCircle, Edit2, Lock, KeyRound, Save, X, MapPin, Navigation, UserCheck
} from 'lucide-react';
import { Employee } from '../types';
import { MOCK_EMPLOYEES } from '../constants';

// Declare Leaflet global
declare const L: any;

interface EmployeeDetailProps {
  employee: Employee;
  onBack: () => void;
  onEdit: (emp: Employee) => void;
}

export const EmployeeDetail: React.FC<EmployeeDetailProps> = ({ employee, onBack, onEdit }) => {
  const [showResetModal, setShowResetModal] = useState(false);
  const [showMapModal, setShowMapModal] = useState(false);
  const [newPassword, setNewPassword] = useState('');
  const [successMsg, setSuccessMsg] = useState('');
  const mapRef = useRef<HTMLDivElement>(null);
  const mapInstance = useRef<any>(null);

  // Helper for MM-DD-YYYY Date format
  const formatDate = (dateStr: string) => {
      const d = new Date(dateStr);
      return d.toLocaleDateString('en-US', { year: 'numeric', month: '2-digit', day: '2-digit' }).replace(/\//g, '-');
  };

  // Find approver name if id exists
  const approver = employee.approverId ? MOCK_EMPLOYEES.find(e => e.id === employee.approverId) : null;
  const approverName = approver ? `${approver.firstName} ${approver.lastName}` : 'Not Assigned';

  const handlePasswordReset = (e: React.FormEvent) => {
    e.preventDefault();
    // In a real app, this would call an API
    employee.password = newPassword; 
    setSuccessMsg('Password successfully updated.');
    setTimeout(() => {
        setSuccessMsg('');
        setShowResetModal(false);
        setNewPassword('');
    }, 1500);
  };

  // Initialize Map when modal opens
  useEffect(() => {
    if (showMapModal && mapRef.current && employee.location) {
        // Slight delay to ensure DOM is ready
        const timer = setTimeout(() => {
            // Remove previous map instance if exists
            if (mapInstance.current) {
                mapInstance.current.remove();
                mapInstance.current = null;
            }

            if (typeof L !== 'undefined') {
                const { lat, lng } = employee.location!;
                const map = L.map(mapRef.current).setView([lat, lng], 15);
                
                L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
                    attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
                }).addTo(map);

                // Create a custom icon
                const customIcon = L.divIcon({
                    className: 'custom-div-icon',
                    html: `<div style="background-color: #10b981; width: 16px; height: 16px; border-radius: 50%; border: 3px solid white; box-shadow: 0 4px 6px rgba(0,0,0,0.3);"></div>`,
                    iconSize: [20, 20],
                    iconAnchor: [10, 10]
                });

                L.marker([lat, lng], { icon: customIcon })
                 .addTo(map)
                 .bindPopup(`
                    <div class="text-center">
                        <b class="text-slate-800">${employee.firstName} ${employee.lastName}</b><br/>
                        <span class="text-xs text-slate-500">${employee.location?.address}</span><br/>
                        <span class="text-[10px] text-emerald-600 font-bold">Last seen: ${employee.location?.lastUpdated}</span>
                    </div>
                 `)
                 .openPopup();

                mapInstance.current = map;
            }
        }, 100);

        return () => clearTimeout(timer);
    }
  }, [showMapModal, employee.location]);

  return (
    <div className="space-y-6 animate-in fade-in slide-in-from-right-4 duration-300">
      {/* Header */}
      <div className="flex items-center justify-between">
        <button 
          onClick={onBack}
          className="flex items-center gap-2 text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-white transition font-medium"
        >
          <ArrowLeft size={20} /> Back to List
        </button>
        <div className="flex gap-2">
            <button 
                onClick={() => setShowMapModal(true)}
                className="flex items-center gap-2 bg-emerald-100 dark:bg-emerald-900/30 text-emerald-700 dark:text-emerald-400 border border-emerald-200 dark:border-emerald-800 px-4 py-2 rounded-lg hover:bg-emerald-200 dark:hover:bg-emerald-800 transition shadow-sm font-medium"
            >
                <MapPin size={16} /> Track Location
            </button>
            <button 
                onClick={() => onEdit(employee)}
                className="flex items-center gap-2 bg-white dark:bg-slate-800 border border-slate-300 dark:border-slate-700 text-slate-700 dark:text-slate-200 px-4 py-2 rounded-lg hover:bg-slate-50 dark:hover:bg-slate-700 transition shadow-sm font-medium"
            >
                <Edit2 size={16} /> Edit Profile
            </button>
        </div>
      </div>

      {/* Profile Header Card */}
      <div className="bg-white dark:bg-slate-800 rounded-xl shadow-sm border border-slate-200 dark:border-slate-700 p-8 flex flex-col md:flex-row items-center md:items-start gap-8 transition-colors">
        <img 
          src={employee.avatarUrl} 
          alt={employee.lastName} 
          className="w-32 h-32 rounded-full border-4 border-emerald-50 dark:border-emerald-900 shadow-sm object-cover"
        />
        <div className="flex-1 text-center md:text-left space-y-2">
          <div className="flex items-center justify-center md:justify-start gap-3">
            <h2 className="text-3xl font-bold text-slate-800 dark:text-white">{employee.firstName} {employee.lastName}</h2>
            <span className={`px-3 py-1 rounded-full text-sm font-semibold ${
              employee.status === 'Active' ? 'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400' :
              employee.status === 'On Leave' ? 'bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-400' :
              'bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400'
            }`}>
              {employee.status}
            </span>
          </div>
          <p className="text-xl text-slate-500 dark:text-slate-400">{employee.position} &bull; {employee.department}</p>
          
          <div className="flex flex-wrap justify-center md:justify-start gap-4 mt-4 text-sm text-slate-600 dark:text-slate-300">
            <div className="flex items-center gap-2 bg-slate-50 dark:bg-slate-700 px-3 py-1.5 rounded-lg border border-slate-100 dark:border-slate-600">
              <Mail size={16} className="text-emerald-500" />
              {employee.email}
            </div>
            <div className="flex items-center gap-2 bg-slate-50 dark:bg-slate-700 px-3 py-1.5 rounded-lg border border-slate-100 dark:border-slate-600">
              <Briefcase size={16} className="text-emerald-500" />
              ID: {employee.id}
            </div>
            <div className="flex items-center gap-2 bg-slate-50 dark:bg-slate-700 px-3 py-1.5 rounded-lg border border-slate-100 dark:border-slate-600">
              <Calendar size={16} className="text-emerald-500" />
              Joined: {formatDate(employee.joinDate)}
            </div>
            {employee.location && (
                <div className="flex items-center gap-2 bg-slate-50 dark:bg-slate-700 px-3 py-1.5 rounded-lg border border-slate-100 dark:border-slate-600 text-emerald-600 dark:text-emerald-400 font-medium">
                    <Navigation size={16} />
                    {employee.location.address.split(',')[0]}
                </div>
            )}
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {/* Employment Information */}
        <div className="md:col-span-2 space-y-6">
            <div className="bg-white dark:bg-slate-800 rounded-xl shadow-sm border border-slate-200 dark:border-slate-700 p-6 transition-colors">
                <h3 className="text-lg font-bold text-slate-800 dark:text-white mb-6 flex items-center gap-2">
                    <Briefcase className="w-5 h-5 text-emerald-500" /> Employment Details
                </h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-y-6 gap-x-8">
                    <div>
                        <p className="text-xs font-bold text-slate-400 uppercase tracking-wide">Department</p>
                        <p className="text-base font-medium text-slate-700 dark:text-slate-300 mt-1">{employee.department}</p>
                    </div>
                    <div>
                        <p className="text-xs font-bold text-slate-400 uppercase tracking-wide">Job Title</p>
                        <p className="text-base font-medium text-slate-700 dark:text-slate-300 mt-1">{employee.position}</p>
                    </div>
                    <div>
                        <p className="text-xs font-bold text-slate-400 uppercase tracking-wide">System Role</p>
                        <p className="text-base font-medium text-slate-700 dark:text-slate-300 mt-1">{employee.role}</p>
                    </div>
                    <div>
                        <p className="text-xs font-bold text-slate-400 uppercase tracking-wide">Reports To</p>
                        <div className="flex items-center gap-2 mt-1">
                            <UserCheck size={16} className="text-emerald-500" />
                            <p className="text-base font-medium text-slate-700 dark:text-slate-300">{approverName}</p>
                        </div>
                    </div>
                </div>
            </div>

            <div className="bg-white dark:bg-slate-800 rounded-xl shadow-sm border border-slate-200 dark:border-slate-700 p-6 transition-colors">
                <h3 className="text-lg font-bold text-slate-800 dark:text-white mb-6 flex items-center gap-2">
                    <DollarSign className="w-5 h-5 text-emerald-500" /> Compensation & Banking
                </h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-y-6 gap-x-8">
                    <div>
                        <p className="text-xs font-bold text-slate-400 uppercase tracking-wide">Annual Base Salary</p>
                        <p className="text-xl font-bold text-slate-800 dark:text-white mt-1">₱{employee.baseSalary.toLocaleString()}</p>
                    </div>
                     <div>
                        <p className="text-xs font-bold text-slate-400 uppercase tracking-wide">Bank Account</p>
                        <div className="flex items-center gap-2 mt-1">
                            <CreditCard size={18} className="text-slate-400" />
                            <p className="text-base font-medium text-slate-700 dark:text-slate-300">{employee.bankAccount}</p>
                        </div>
                    </div>
                    <div>
                        <p className="text-xs font-bold text-slate-400 uppercase tracking-wide">Pay Frequency</p>
                        <p className="text-base font-medium text-slate-700 dark:text-slate-300 mt-1">Semi-Monthly</p>
                    </div>
                    <div>
                        <p className="text-xs font-bold text-slate-400 uppercase tracking-wide">Tax Status</p>
                        <p className="text-base font-medium text-slate-700 dark:text-slate-300 mt-1">Regular</p>
                    </div>
                </div>
            </div>

             <div className="bg-white dark:bg-slate-800 rounded-xl shadow-sm border border-slate-200 dark:border-slate-700 p-6 transition-colors">
                <div className="flex items-center justify-between mb-6">
                     <h3 className="text-lg font-bold text-slate-800 dark:text-white flex items-center gap-2">
                        <Lock className="w-5 h-5 text-emerald-500" /> Account Security
                    </h3>
                    <button 
                        onClick={() => setShowResetModal(true)}
                        className="text-sm text-emerald-600 dark:text-emerald-400 font-medium hover:underline"
                    >
                        Reset Password
                    </button>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-y-6 gap-x-8">
                     <div>
                        <p className="text-xs font-bold text-slate-400 uppercase tracking-wide">Username</p>
                        <p className="text-base font-medium text-slate-700 dark:text-slate-300 mt-1">{employee.username}</p>
                    </div>
                    <div>
                        <p className="text-xs font-bold text-slate-400 uppercase tracking-wide">Last Login</p>
                        <p className="text-base font-medium text-slate-700 dark:text-slate-300 mt-1">Today, 9:00 AM</p>
                    </div>
                </div>
            </div>
        </div>

        {/* Stats & Activity */}
        <div className="space-y-6">
            <div className="bg-white dark:bg-slate-800 rounded-xl shadow-sm border border-slate-200 dark:border-slate-700 p-6 transition-colors">
                <h3 className="text-lg font-bold text-slate-800 dark:text-white mb-4">Quick Stats</h3>
                <div className="space-y-4">
                    <div className="flex items-center justify-between p-3 bg-slate-50 dark:bg-slate-700 rounded-lg">
                        <div className="flex items-center gap-3">
                            <div className="p-2 bg-green-100 text-green-600 dark:bg-green-900/30 dark:text-green-400 rounded-lg">
                                <CheckCircle size={18} />
                            </div>
                            <div>
                                <p className="text-xs text-slate-500 dark:text-slate-400 font-bold">Attendance Rate</p>
                                <p className="font-bold text-slate-800 dark:text-white">98.5%</p>
                            </div>
                        </div>
                    </div>
                    <div className="flex items-center justify-between p-3 bg-slate-50 dark:bg-slate-700 rounded-lg">
                        <div className="flex items-center gap-3">
                            <div className="p-2 bg-amber-100 text-amber-600 dark:bg-amber-900/30 dark:text-amber-400 rounded-lg">
                                <Clock size={18} />
                            </div>
                            <div>
                                <p className="text-xs text-slate-500 dark:text-slate-400 font-bold">Leave Balance</p>
                                <p className="font-bold text-slate-800 dark:text-white">12 Days</p>
                            </div>
                        </div>
                    </div>
                    <div className="flex items-center justify-between p-3 bg-slate-50 dark:bg-slate-700 rounded-lg">
                        <div className="flex items-center gap-3">
                            <div className="p-2 bg-purple-100 text-purple-600 dark:bg-purple-900/30 dark:text-purple-400 rounded-lg">
                                <AlertCircle size={18} />
                            </div>
                            <div>
                                <p className="text-xs text-slate-500 dark:text-slate-400 font-bold">Pending Requests</p>
                                <p className="font-bold text-slate-800 dark:text-white">0</p>
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            <div className="bg-emerald-900 dark:bg-emerald-950 rounded-xl shadow-lg p-6 text-white border border-emerald-800">
                <h3 className="font-bold text-lg mb-2">Internal Notes</h3>
                <p className="text-sm text-emerald-200 dark:text-emerald-400 leading-relaxed mb-4">
                    Employee has shown excellent performance in the last quarter. Eligible for annual review in December.
                </p>
                <button className="text-xs font-bold text-emerald-300 dark:text-emerald-500 hover:text-white uppercase tracking-wider">
                    Add Note +
                </button>
            </div>
        </div>
      </div>

      {/* Map Modal */}
      {showMapModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm">
              <div className="bg-white dark:bg-slate-800 rounded-xl shadow-2xl w-full max-w-4xl h-[80vh] flex flex-col overflow-hidden animate-in fade-in zoom-in-95 duration-200">
                  <div className="p-4 border-b border-slate-100 dark:border-slate-700 flex justify-between items-center bg-white dark:bg-slate-800 z-10">
                      <div className="flex items-center gap-3">
                          <div className="p-2 bg-emerald-100 dark:bg-emerald-900/30 rounded-full text-emerald-600 dark:text-emerald-400">
                              <MapPin size={24} />
                          </div>
                          <div>
                              <h3 className="text-lg font-bold text-slate-800 dark:text-white">Real-Time Tracker</h3>
                              <p className="text-xs text-slate-500 dark:text-slate-400">Monitoring {employee.firstName}'s last known location.</p>
                          </div>
                      </div>
                      <button 
                          onClick={() => setShowMapModal(false)}
                          className="p-2 hover:bg-slate-100 dark:hover:bg-slate-700 rounded-full transition"
                      >
                          <X size={24} className="text-slate-500 dark:text-slate-400"/>
                      </button>
                  </div>
                  
                  {employee.location ? (
                      <div className="flex-1 relative bg-slate-100 dark:bg-slate-900">
                          {/* Map Container */}
                          <div ref={mapRef} className="w-full h-full z-0"></div>
                          
                          {/* Floating Info Card */}
                          <div className="absolute top-4 left-4 z-[400] bg-white/90 dark:bg-slate-800/90 backdrop-blur-sm p-4 rounded-xl shadow-lg border border-white/20 dark:border-slate-700 max-w-xs">
                              <p className="text-xs text-slate-400 font-bold uppercase mb-1">Current Location</p>
                              <p className="font-bold text-slate-800 dark:text-white text-sm mb-2">{employee.location.address}</p>
                              <div className="flex items-center gap-2 text-xs text-emerald-600 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-900/30 px-2 py-1 rounded w-fit">
                                  <Clock size={12} />
                                  Updated {employee.location.lastUpdated}
                              </div>
                          </div>
                      </div>
                  ) : (
                      <div className="flex-1 flex flex-col items-center justify-center text-slate-400 p-8">
                          <MapPin size={48} className="mb-4 opacity-20" />
                          <p>Location data not available for this employee.</p>
                      </div>
                  )}
              </div>
          </div>
      )}

      {/* Password Reset Modal */}
      {showResetModal && (
         <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-sm">
             <div className="bg-white dark:bg-slate-800 rounded-xl shadow-xl w-full max-w-sm transition-colors">
                 <div className="p-6">
                    <h3 className="text-lg font-bold text-slate-800 dark:text-white mb-2">Reset Password</h3>
                    <p className="text-sm text-slate-500 dark:text-slate-400 mb-4">Set a new password for {employee.firstName}.</p>
                    
                    {successMsg ? (
                        <div className="bg-green-50 dark:bg-green-900/20 text-green-700 dark:text-green-400 p-3 rounded-lg text-sm text-center font-medium">
                            {successMsg}
                        </div>
                    ) : (
                        <form onSubmit={handlePasswordReset}>
                            <div className="space-y-4">
                                <div>
                                    <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">New Password</label>
                                    <input 
                                        type="text" 
                                        required
                                        value={newPassword}
                                        onChange={(e) => setNewPassword(e.target.value)}
                                        className="w-full px-3 py-2 border border-slate-300 dark:border-slate-600 dark:bg-slate-700 dark:text-white rounded-lg focus:ring-emerald-500 focus:border-emerald-500"
                                        placeholder="Enter new password"
                                    />
                                </div>
                                <div className="flex gap-3">
                                    <button 
                                        type="button" 
                                        onClick={() => setShowResetModal(false)}
                                        className="flex-1 py-2 text-slate-600 dark:text-slate-300 font-medium hover:bg-slate-50 dark:hover:bg-slate-700 rounded-lg border border-slate-200 dark:border-slate-600"
                                    >
                                        Cancel
                                    </button>
                                    <button 
                                        type="submit" 
                                        className="flex-1 py-2 bg-emerald-600 text-white font-medium hover:bg-emerald-700 rounded-lg shadow-sm"
                                    >
                                        Update
                                    </button>
                                </div>
                            </div>
                        </form>
                    )}
                 </div>
             </div>
         </div>
      )}
    </div>
  );
};
