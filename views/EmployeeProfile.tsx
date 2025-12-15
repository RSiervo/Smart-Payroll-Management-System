
import React, { useState, useRef } from 'react';
import { Employee } from '../types';
import { User, Mail, Phone, MapPin, Calendar, Briefcase, Shield, Save, Camera } from 'lucide-react';

interface EmployeeProfileProps {
  employee: Employee;
  onUpdateAvatar?: (newUrl: string) => void;
}

export const EmployeeProfile: React.FC<EmployeeProfileProps> = ({ employee, onUpdateAvatar }) => {
  const [isEditing, setIsEditing] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  
  // Local state for editable fields
  const [formData, setFormData] = useState({
    phone: '+63 917 123 4567',
    address: '123 Makati Ave, Makati City',
    emergencyContact: 'Jane Doe - Wife',
    emergencyPhone: '+63 917 987 6543'
  });

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    setIsEditing(false);
    // In a real app, dispatch update API call here
  };

  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file && onUpdateAvatar) {
      const reader = new FileReader();
      reader.onloadend = () => {
        const result = reader.result as string;
        onUpdateAvatar(result);
      };
      reader.readAsDataURL(file);
    }
  };

  const triggerFileInput = () => {
    fileInputRef.current?.click();
  };

  return (
    <div className="max-w-4xl mx-auto space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
      
      {/* Hidden File Input */}
      <input 
        type="file" 
        ref={fileInputRef} 
        onChange={handleFileChange} 
        accept="image/*" 
        className="hidden" 
      />

      {/* Profile Header */}
      <div className="relative bg-white dark:bg-slate-800 rounded-2xl shadow-sm border border-slate-200 dark:border-slate-700 overflow-hidden transition-colors">
        <div className="h-32 bg-gradient-to-r from-emerald-700 to-teal-600"></div>
        <div className="px-8 pb-8">
            <div className="relative flex justify-between items-end -mt-12 mb-6">
                <div className="relative group">
                   <img 
                        src={employee.avatarUrl} 
                        alt="Profile" 
                        className="w-32 h-32 rounded-full border-4 border-white dark:border-slate-800 shadow-lg object-cover bg-white group-hover:opacity-90 transition-opacity" 
                   />
                   <button 
                      onClick={triggerFileInput}
                      className="absolute bottom-1 right-1 bg-slate-800 text-white p-2 rounded-full hover:bg-emerald-600 border-2 border-white dark:border-slate-800 transition-colors shadow-sm z-10"
                      title="Change Profile Picture"
                   >
                      <Camera size={16} />
                   </button>
                </div>
                <div className="mb-2 hidden sm:block">
                   <span className={`px-4 py-1.5 rounded-full text-sm font-semibold border ${
                      employee.status === 'Active' ? 'bg-green-50 border-green-200 text-green-700 dark:bg-green-900/30 dark:border-green-800 dark:text-green-400' : 'bg-slate-100 text-slate-700'
                   }`}>
                      {employee.status}
                   </span>
                </div>
            </div>
            
            <div>
                <h1 className="text-3xl font-bold text-slate-900 dark:text-white">{employee.firstName} {employee.lastName}</h1>
                <p className="text-lg text-slate-500 dark:text-slate-400 font-medium">{employee.position}</p>
                <div className="flex flex-wrap gap-4 mt-4 text-sm text-slate-600 dark:text-slate-300">
                    <div className="flex items-center gap-2">
                        <Briefcase size={16} className="text-emerald-500" />
                        {employee.department}
                    </div>
                    <div className="flex items-center gap-2">
                        <Mail size={16} className="text-emerald-500" />
                        {employee.email}
                    </div>
                    <div className="flex items-center gap-2">
                        <User size={16} className="text-emerald-500" />
                        {employee.username}
                    </div>
                </div>
            </div>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {/* Main Info Column */}
          <div className="md:col-span-2 space-y-6">
              <form onSubmit={handleSave} className="bg-white dark:bg-slate-800 rounded-xl shadow-sm border border-slate-200 dark:border-slate-700 p-6 transition-colors">
                  <div className="flex items-center justify-between mb-6">
                      <h3 className="text-lg font-bold text-slate-800 dark:text-white flex items-center gap-2">
                          <User className="text-emerald-500" size={20} /> Personal Information
                      </h3>
                      {!isEditing ? (
                          <button 
                             type="button" 
                             onClick={() => setIsEditing(true)}
                             className="text-sm font-medium text-emerald-600 dark:text-emerald-400 hover:underline"
                          >
                             Edit Details
                          </button>
                      ) : (
                          <div className="flex gap-2">
                             <button 
                                type="button" 
                                onClick={() => setIsEditing(false)}
                                className="text-xs font-medium text-slate-500 dark:text-slate-400 hover:text-slate-700 dark:hover:text-slate-200"
                             >
                                Cancel
                             </button>
                             <button 
                                type="submit"
                                className="flex items-center gap-1 text-xs font-bold bg-emerald-600 text-white px-3 py-1.5 rounded hover:bg-emerald-700 transition"
                             >
                                <Save size={12} /> Save
                             </button>
                          </div>
                      )}
                  </div>

                  <div className="grid grid-cols-1 gap-6">
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                          <div>
                              <label className="block text-xs font-bold text-slate-400 uppercase mb-1">Mobile Phone</label>
                              {isEditing ? (
                                  <input 
                                     type="text" 
                                     value={formData.phone}
                                     onChange={e => setFormData({...formData, phone: e.target.value})}
                                     className="w-full p-2 border border-slate-300 dark:border-slate-600 dark:bg-slate-700 rounded-lg text-sm"
                                  />
                              ) : (
                                  <p className="flex items-center gap-2 text-slate-700 dark:text-slate-300 font-medium">
                                      <Phone size={16} className="text-slate-400" /> {formData.phone}
                                  </p>
                              )}
                          </div>
                          <div>
                              <label className="block text-xs font-bold text-slate-400 uppercase mb-1">Work Email</label>
                              <p className="flex items-center gap-2 text-slate-700 dark:text-slate-300 font-medium opacity-70">
                                  <Mail size={16} className="text-slate-400" /> {employee.email} <span className="text-[10px] bg-slate-100 dark:bg-slate-700 px-1 rounded">LOCKED</span>
                              </p>
                          </div>
                      </div>

                      <div>
                          <label className="block text-xs font-bold text-slate-400 uppercase mb-1">Home Address</label>
                           {isEditing ? (
                                  <input 
                                     type="text" 
                                     value={formData.address}
                                     onChange={e => setFormData({...formData, address: e.target.value})}
                                     className="w-full p-2 border border-slate-300 dark:border-slate-600 dark:bg-slate-700 rounded-lg text-sm"
                                  />
                              ) : (
                                  <p className="flex items-center gap-2 text-slate-700 dark:text-slate-300 font-medium">
                                      <MapPin size={16} className="text-slate-400" /> {formData.address}
                                  </p>
                              )}
                      </div>

                      <div className="pt-4 border-t border-slate-100 dark:border-slate-700">
                           <h4 className="text-sm font-bold text-slate-800 dark:text-white mb-4">Emergency Contact</h4>
                           <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                <div>
                                    <label className="block text-xs font-bold text-slate-400 uppercase mb-1">Contact Name</label>
                                     {isEditing ? (
                                        <input 
                                            type="text" 
                                            value={formData.emergencyContact}
                                            onChange={e => setFormData({...formData, emergencyContact: e.target.value})}
                                            className="w-full p-2 border border-slate-300 dark:border-slate-600 dark:bg-slate-700 rounded-lg text-sm"
                                        />
                                    ) : (
                                        <p className="text-slate-700 dark:text-slate-300 font-medium">{formData.emergencyContact}</p>
                                    )}
                                </div>
                                <div>
                                    <label className="block text-xs font-bold text-slate-400 uppercase mb-1">Contact Number</label>
                                     {isEditing ? (
                                        <input 
                                            type="text" 
                                            value={formData.emergencyPhone}
                                            onChange={e => setFormData({...formData, emergencyPhone: e.target.value})}
                                            className="w-full p-2 border border-slate-300 dark:border-slate-600 dark:bg-slate-700 rounded-lg text-sm"
                                        />
                                    ) : (
                                        <p className="text-slate-700 dark:text-slate-300 font-medium">{formData.emergencyPhone}</p>
                                    )}
                                </div>
                           </div>
                      </div>
                  </div>
              </form>
          </div>

          {/* Side Column */}
          <div className="space-y-6">
              <div className="bg-white dark:bg-slate-800 rounded-xl shadow-sm border border-slate-200 dark:border-slate-700 p-6 transition-colors">
                  <h3 className="text-sm font-bold text-slate-800 dark:text-white mb-4 flex items-center gap-2">
                      <Briefcase className="text-emerald-500" size={18} /> Employment Data
                  </h3>
                  <div className="space-y-4">
                      <div>
                          <p className="text-xs text-slate-400">Employee ID</p>
                          <p className="font-mono text-sm font-medium text-slate-700 dark:text-slate-300">{employee.id}</p>
                      </div>
                      <div>
                          <p className="text-xs text-slate-400">Date Hired</p>
                          <div className="flex items-center gap-2 mt-1">
                              <Calendar size={14} className="text-slate-400" />
                              <p className="text-sm font-medium text-slate-700 dark:text-slate-300">{employee.joinDate}</p>
                          </div>
                      </div>
                      <div>
                          <p className="text-xs text-slate-400">System Role</p>
                          <p className="text-sm font-medium text-slate-700 dark:text-slate-300">{employee.role}</p>
                      </div>
                  </div>
              </div>

               <div className="bg-white dark:bg-slate-800 rounded-xl shadow-sm border border-slate-200 dark:border-slate-700 p-6 transition-colors">
                  <h3 className="text-sm font-bold text-slate-800 dark:text-white mb-4 flex items-center gap-2">
                      <Shield className="text-emerald-500" size={18} /> Security
                  </h3>
                  <button className="w-full text-left px-3 py-2 text-sm text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-700 rounded-lg transition mb-1">
                      Change Password
                  </button>
                  <button className="w-full text-left px-3 py-2 text-sm text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-700 rounded-lg transition">
                      Two-Factor Authentication
                  </button>
               </div>
          </div>
      </div>
    </div>
  );
};
