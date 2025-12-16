
import React, { useState, useMemo } from 'react';
import { 
  Plus, Search, Filter, Edit2, Trash2, X, Save, 
  UserCheck, Lock, User, RefreshCw, Eye, EyeOff, ShieldAlert, Check
} from 'lucide-react';
import { Employee, Role } from '../types';
import { DEPARTMENTS } from '../constants';
import { EmployeeDetail } from './EmployeeDetail';

interface EmployeeManagementProps {
    employees: Employee[];
    setEmployees: React.Dispatch<React.SetStateAction<Employee[]>>;
    showToast: (message: string, type: 'success' | 'error' | 'info') => void;
}

export const EmployeeManagement: React.FC<EmployeeManagementProps> = ({ employees, setEmployees, showToast }) => {
  const [selectedEmployee, setSelectedEmployee] = useState<Employee | null>(null);
  const [search, setSearch] = useState('');
  const [deptFilter, setDeptFilter] = useState('All');
  const [statusFilter, setStatusFilter] = useState('All');

  // Modal State
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [showPassword, setShowPassword] = useState(false);
  const [usernameError, setUsernameError] = useState('');

  // Department Management State
  const [availableDepartments, setAvailableDepartments] = useState<string[]>(DEPARTMENTS);
  const [isAddingDept, setIsAddingDept] = useState(false);
  const [newDeptName, setNewDeptName] = useState('');
  
  // Empty form state
  const initialFormState: Partial<Employee> = {
    username: '',
    firstName: '',
    lastName: '',
    email: '',
    password: '',
    role: Role.EMPLOYEE,
    department: 'Engineering',
    position: '',
    baseSalary: 0,
    status: 'Active',
    joinDate: new Date().toISOString().split('T')[0],
    birthDate: '',
    bankAccount: '',
    approverId: '', 
    avatarUrl: `https://picsum.photos/200/200?random=${Math.floor(Math.random() * 1000)}`
  };

  const [formData, setFormData] = useState<Partial<Employee>>(initialFormState);

  // Helper for MM-DD-YYYY Date format
  const formatDate = (dateStr: string) => {
      if (!dateStr) return '';
      const d = new Date(dateStr);
      return d.toLocaleDateString('en-US', { year: 'numeric', month: '2-digit', day: '2-digit' }).replace(/\//g, '-');
  };

  // Filter Logic
  const filteredEmployees = useMemo(() => {
    return employees.filter(emp => {
      const matchesSearch = 
        emp.firstName.toLowerCase().includes(search.toLowerCase()) ||
        emp.lastName.toLowerCase().includes(search.toLowerCase()) ||
        emp.email.toLowerCase().includes(search.toLowerCase()) ||
        emp.position.toLowerCase().includes(search.toLowerCase()) ||
        emp.username.toLowerCase().includes(search.toLowerCase());
      
      const matchesDept = deptFilter === 'All' || emp.department === deptFilter;
      const matchesStatus = statusFilter === 'All' || emp.status === statusFilter;

      return matchesSearch && matchesDept && matchesStatus;
    });
  }, [employees, search, deptFilter, statusFilter]);

  // Potential Approvers (Everyone except the person being edited)
  const potentialApprovers = useMemo(() => {
    return employees.filter(e => e.id !== editingId);
  }, [employees, editingId]);

  // Handlers
  const handleDelete = (id: string, e: React.MouseEvent) => {
    e.stopPropagation(); // Prevent row click
    if (window.confirm('Are you sure you want to delete this employee? This action cannot be undone.')) {
      setEmployees(prev => prev.filter(e => e.id !== id));
      if (selectedEmployee?.id === id) {
        setSelectedEmployee(null);
      }
      showToast('Employee deleted successfully.', 'info');
    }
  };

  const handleEdit = (employee: Employee, e?: React.MouseEvent) => {
    e?.stopPropagation(); // Prevent row click if called from button
    setFormData({ ...employee, password: employee.password || '' });
    setEditingId(employee.id);
    setUsernameError('');
    setShowPassword(false);
    setIsAddingDept(false);
    setIsModalOpen(true);
  };

  const handleAddNew = () => {
    setFormData(initialFormState);
    setEditingId(null);
    setUsernameError('');
    setShowPassword(true); // Show password by default for new users
    setIsAddingDept(false);
    setIsModalOpen(true);
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    
    if (usernameError) return;

    let updatedEmp: Employee;

    if (editingId) {
      // Update existing
      setEmployees(prev => prev.map(emp => {
        if (emp.id === editingId) {
           updatedEmp = { ...emp, ...formData } as Employee;
           return updatedEmp;
        }
        return emp;
      }));
      // Also update selected employee view if active
      if (selectedEmployee?.id === editingId) {
        setSelectedEmployee(prev => ({ ...prev!, ...formData } as Employee));
      }
      showToast(`Employee ${formData.firstName} updated successfully.`, 'success');
    } else {
      // Add new
      const newId = `EMP${String(employees.length + 1).padStart(3, '0')}`;
      updatedEmp = { ...formData, id: newId } as Employee;
      setEmployees(prev => [...prev, updatedEmp]);
      showToast(`Employee ${formData.firstName} added successfully.`, 'success');
    }
    
    setIsModalOpen(false);
  };

  const handleInputChange = (field: keyof Employee, value: any) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  const handleUsernameChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = e.target.value;
    handleInputChange('username', val);
    
    // Check uniqueness
    const exists = employees.some(emp => 
        emp.username.toLowerCase() === val.toLowerCase() && emp.id !== editingId
    );
    
    if (exists) {
        setUsernameError('Username is already taken.');
    } else {
        setUsernameError('');
    }
  };

  const generatePassword = () => {
    const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnpqrstuvwxyz23456789!@#$%&*';
    let pass = '';
    for (let i = 0; i < 12; i++) {
      pass += chars.charAt(Math.floor(Math.random() * chars.length));
    }
    handleInputChange('password', pass);
  };

  const handleAddDepartment = () => {
      if (newDeptName.trim()) {
          setAvailableDepartments(prev => [...prev, newDeptName]);
          handleInputChange('department', newDeptName);
          setIsAddingDept(false);
          setNewDeptName('');
      }
  };

  // If detailed view is active, show that instead
  if (selectedEmployee) {
    return (
      <EmployeeDetail 
        employee={selectedEmployee} 
        onBack={() => setSelectedEmployee(null)} 
        onEdit={(emp) => handleEdit(emp)}
      />
    );
  }

  return (
    <div className="space-y-6">
      {/* Header & Controls */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h2 className="text-2xl font-bold text-slate-800 dark:text-white">Employee Management</h2>
          <p className="text-slate-500 dark:text-slate-400">Manage your workforce, create user accounts, and handle access.</p>
        </div>
        <button 
          onClick={handleAddNew}
          className="flex items-center gap-2 bg-emerald-600 text-white px-4 py-2 rounded-lg hover:bg-emerald-700 transition font-medium shadow-sm"
        >
          <Plus size={18} /> Add Employee
        </button>
      </div>

      {/* Filters Bar */}
      <div className="bg-white dark:bg-slate-800 p-4 rounded-xl shadow-sm border border-slate-200 dark:border-slate-700 flex flex-col md:flex-row gap-4 transition-colors">
        <div className="flex-1 relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
          <input 
            type="text" 
            placeholder="Search by name, username, or position..." 
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-10 pr-4 py-2 border border-slate-200 dark:border-slate-600 dark:bg-slate-700 dark:text-white rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-500 text-sm"
          />
        </div>
        <div className="flex gap-4">
          <div className="relative min-w-[150px]">
            <Filter className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={16} />
            <select 
              value={deptFilter}
              onChange={(e) => setDeptFilter(e.target.value)}
              className="w-full pl-10 pr-8 py-2 border border-slate-200 dark:border-slate-600 dark:bg-slate-700 dark:text-white rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-500 text-sm appearance-none"
            >
              <option value="All">All Departments</option>
              {availableDepartments.map(dept => <option key={dept} value={dept}>{dept}</option>)}
            </select>
          </div>
          <div className="relative min-w-[150px]">
            <UserCheck className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={16} />
            <select 
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="w-full pl-10 pr-8 py-2 border border-slate-200 dark:border-slate-600 dark:bg-slate-700 dark:text-white rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-500 text-sm appearance-none"
            >
              <option value="All">All Status</option>
              <option value="Active">Active</option>
              <option value="On Leave">On Leave</option>
              <option value="Terminated">Terminated</option>
            </select>
          </div>
        </div>
      </div>

      {/* Table */}
      <div className="bg-white dark:bg-slate-800 rounded-xl shadow-sm border border-slate-200 dark:border-slate-700 overflow-hidden transition-colors">
        <div className="overflow-x-auto">
          <table className="w-full text-sm text-left">
            <thead className="bg-slate-50 dark:bg-slate-900 text-slate-500 dark:text-slate-400 uppercase text-xs font-semibold">
              <tr>
                <th className="px-6 py-4">Employee</th>
                <th className="px-6 py-4">Role & Dept</th>
                <th className="px-6 py-4">Status</th>
                <th className="px-6 py-4">Salary</th>
                <th className="px-6 py-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-700">
              {filteredEmployees.map((emp) => (
                <tr 
                  key={emp.id} 
                  onClick={() => setSelectedEmployee(emp)}
                  className="hover:bg-emerald-50/50 dark:hover:bg-slate-700 transition-colors cursor-pointer group"
                >
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-3">
                      <img src={emp.avatarUrl} alt="" className="w-10 h-10 rounded-full bg-slate-200 object-cover" />
                      <div>
                        <p className="font-medium text-slate-800 dark:text-slate-200 group-hover:text-emerald-600 dark:group-hover:text-emerald-400 transition-colors">{emp.firstName} {emp.lastName}</p>
                        <div className="flex items-center gap-1 text-slate-500 dark:text-slate-400 text-xs">
                          <User size={12} /> {emp.username}
                        </div>
                      </div>
                    </div>
                  </td>
                  <td className="px-6 py-4">
                    <p className="text-slate-700 dark:text-slate-300 font-medium">{emp.position}</p>
                    <div className="flex items-center gap-1 text-slate-500 dark:text-slate-400 text-xs mt-0.5">
                       <ShieldAlert size={12} className={emp.role === Role.ADMIN ? 'text-emerald-600 dark:text-emerald-400' : 'text-slate-400'} /> 
                       {emp.role} &bull; {emp.department}
                    </div>
                  </td>
                  <td className="px-6 py-4">
                    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                      emp.status === 'Active' ? 'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400' :
                      emp.status === 'On Leave' ? 'bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-400' :
                      'bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400'
                    }`}>
                      {emp.status}
                    </span>
                  </td>
                  <td className="px-6 py-4 text-slate-600 dark:text-slate-300 font-medium">
                    ₱{emp.baseSalary.toLocaleString()}
                  </td>
                  <td className="px-6 py-4 text-right">
                    <div className="flex items-center justify-end gap-2">
                      <button 
                        onClick={(e) => handleEdit(emp, e)}
                        className="p-2 text-slate-400 hover:text-emerald-600 dark:hover:text-emerald-400 hover:bg-white dark:hover:bg-slate-700 rounded-lg transition"
                        title="Edit Employee"
                      >
                        <Edit2 size={16} />
                      </button>
                      <button 
                        onClick={(e) => handleDelete(emp.id, e)}
                        className="p-2 text-slate-400 hover:text-red-600 dark:hover:text-red-400 hover:bg-white dark:hover:bg-slate-700 rounded-lg transition"
                        title="Delete Employee"
                      >
                        <Trash2 size={16} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
              {filteredEmployees.length === 0 && (
                <tr>
                  <td colSpan={5} className="px-6 py-8 text-center text-slate-500 dark:text-slate-400">
                    No employees found matching your filters.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Add/Edit Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-sm">
          <div className="bg-white dark:bg-slate-800 rounded-xl shadow-xl w-full max-w-2xl max-h-[90vh] overflow-y-auto transition-colors">
            <div className="p-6 border-b border-slate-100 dark:border-slate-700 flex justify-between items-center sticky top-0 bg-white dark:bg-slate-800 z-10">
              <h3 className="text-xl font-bold text-slate-800 dark:text-white">
                {editingId ? 'Edit Employee & User Account' : 'Create Employee & User Account'}
              </h3>
              <button 
                onClick={() => setIsModalOpen(false)}
                className="text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 p-1 hover:bg-slate-100 dark:hover:bg-slate-700 rounded-full"
              >
                <X size={20} />
              </button>
            </div>
            
            <form onSubmit={handleSave} className="p-6 space-y-6">
              
              {/* Account Credentials Section */}
              <div className="bg-emerald-50 dark:bg-emerald-900/10 p-5 rounded-lg border border-emerald-100 dark:border-emerald-900/30">
                  <h4 className="text-sm font-bold text-emerald-800 dark:text-emerald-400 mb-4 flex items-center gap-2">
                      <Lock size={16} /> User Account & Security
                  </h4>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                      <div>
                         <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">Username <span className="text-red-500">*</span></label>
                         <div className="relative">
                           <User className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={16} />
                           <input 
                                required
                                type="text" 
                                value={formData.username}
                                onChange={handleUsernameChange}
                                className={`w-full pl-9 pr-3 py-2 border rounded-lg focus:ring-emerald-500 focus:border-emerald-500 dark:bg-slate-700 dark:text-white dark:border-slate-600 ${
                                    usernameError ? 'border-red-300 focus:ring-red-200' : 'border-slate-300'
                                }`}
                                placeholder="jdoe"
                           />
                         </div>
                         {usernameError && <p className="text-xs text-red-500 mt-1">{usernameError}</p>}
                      </div>
                      <div>
                         <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">
                            Password {editingId && <span className="text-slate-400 font-normal">(Leave empty to keep)</span>}
                         </label>
                         <div className="relative">
                            <input 
                                  type={showPassword ? "text" : "password"}
                                  value={formData.password}
                                  onChange={(e) => handleInputChange('password', e.target.value)}
                                  placeholder={editingId ? "••••••" : "Create password"}
                                  className="w-full pl-3 pr-20 py-2 border border-slate-300 dark:border-slate-600 dark:bg-slate-700 dark:text-white rounded-lg focus:ring-emerald-500 focus:border-emerald-500"
                            />
                            <div className="absolute right-2 top-1/2 -translate-y-1/2 flex items-center gap-1">
                                <button
                                    type="button"
                                    onClick={() => setShowPassword(!showPassword)}
                                    className="p-1 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 rounded"
                                    title={showPassword ? "Hide Password" : "Show Password"}
                                >
                                    {showPassword ? <EyeOff size={14} /> : <Eye size={14} />}
                                </button>
                                <button
                                    type="button"
                                    onClick={generatePassword}
                                    className="p-1 text-emerald-600 dark:text-emerald-400 hover:bg-emerald-50 dark:hover:bg-slate-700 rounded"
                                    title="Generate Strong Password"
                                >
                                    <RefreshCw size={14} />
                                </button>
                            </div>
                         </div>
                      </div>
                      
                      <div className="md:col-span-2">
                          <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">System Role</label>
                          <div className="grid grid-cols-3 gap-3">
                              {[Role.EMPLOYEE, Role.MANAGER, Role.ADMIN].map((r) => (
                                  <label key={r} className={`
                                      flex items-center justify-center py-2 px-3 border rounded-lg cursor-pointer text-sm font-medium transition-all
                                      ${formData.role === r 
                                          ? 'bg-emerald-600 text-white border-emerald-600 shadow-sm' 
                                          : 'bg-white dark:bg-slate-700 text-slate-600 dark:text-slate-300 border-slate-200 dark:border-slate-600 hover:border-emerald-300 hover:bg-emerald-50 dark:hover:bg-slate-600'}
                                  `}>
                                      <input 
                                          type="radio" 
                                          name="role" 
                                          value={r}
                                          checked={formData.role === r}
                                          onChange={(e) => handleInputChange('role', e.target.value)}
                                          className="hidden"
                                      />
                                      {r}
                                  </label>
                              ))}
                          </div>
                      </div>
                  </div>
              </div>

              {/* Personal Info */}
              <div>
                  <h4 className="text-sm font-bold text-slate-700 dark:text-slate-200 mb-3 border-b dark:border-slate-700 pb-2">Personal Information</h4>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">First Name</label>
                      <input 
                        required
                        type="text" 
                        value={formData.firstName}
                        onChange={(e) => handleInputChange('firstName', e.target.value)}
                        className="w-full px-3 py-2 border border-slate-300 dark:border-slate-600 dark:bg-slate-700 dark:text-white rounded-lg focus:ring-emerald-500 focus:border-emerald-500"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">Last Name</label>
                      <input 
                        required
                        type="text" 
                        value={formData.lastName}
                        onChange={(e) => handleInputChange('lastName', e.target.value)}
                        className="w-full px-3 py-2 border border-slate-300 dark:border-slate-600 dark:bg-slate-700 dark:text-white rounded-lg focus:ring-emerald-500 focus:border-emerald-500"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">Email Address</label>
                      <input 
                        required
                        type="email" 
                        value={formData.email}
                        onChange={(e) => handleInputChange('email', e.target.value)}
                        className="w-full px-3 py-2 border border-slate-300 dark:border-slate-600 dark:bg-slate-700 dark:text-white rounded-lg focus:ring-emerald-500 focus:border-emerald-500"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">Date of Birth</label>
                      <input 
                        required
                        type="date" 
                        value={formData.birthDate}
                        onChange={(e) => handleInputChange('birthDate', e.target.value)}
                        className="w-full px-3 py-2 border border-slate-300 dark:border-slate-600 dark:bg-slate-700 dark:text-white rounded-lg focus:ring-emerald-500 focus:border-emerald-500"
                      />
                    </div>
                  </div>
              </div>

              {/* Employment Details */}
              <div>
                  <h4 className="text-sm font-bold text-slate-700 dark:text-slate-200 mb-3 border-b dark:border-slate-700 pb-2">Employment Details</h4>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">Department</label>
                      {isAddingDept ? (
                          <div className="flex gap-2">
                             <input 
                                type="text"
                                value={newDeptName}
                                onChange={(e) => setNewDeptName(e.target.value)}
                                placeholder="New Department Name"
                                className="w-full px-3 py-2 border border-emerald-300 dark:border-emerald-600 dark:bg-slate-700 dark:text-white rounded-lg focus:ring-emerald-500 focus:border-emerald-500 animate-in fade-in"
                                autoFocus
                             />
                             <button type="button" onClick={handleAddDepartment} className="p-2 bg-emerald-100 text-emerald-600 dark:bg-emerald-900 dark:text-emerald-400 rounded-lg hover:bg-emerald-200 dark:hover:bg-emerald-800 transition"><Check size={20}/></button>
                             <button type="button" onClick={() => setIsAddingDept(false)} className="p-2 bg-red-100 text-red-600 dark:bg-red-900 dark:text-red-400 rounded-lg hover:bg-red-200 dark:hover:bg-red-800 transition"><X size={20}/></button>
                          </div>
                      ) : (
                          <div className="flex gap-2">
                              <select 
                                value={formData.department}
                                onChange={(e) => handleInputChange('department', e.target.value)}
                                className="w-full px-3 py-2 border border-slate-300 dark:border-slate-600 dark:bg-slate-700 dark:text-white rounded-lg focus:ring-emerald-500 focus:border-emerald-500"
                              >
                                {availableDepartments.map(dept => <option key={dept} value={dept}>{dept}</option>)}
                              </select>
                              <button 
                                  type="button" 
                                  onClick={() => setIsAddingDept(true)} 
                                  className="p-2 bg-slate-100 dark:bg-slate-700 text-slate-500 dark:text-slate-400 rounded-lg hover:bg-slate-200 dark:hover:bg-slate-600 transition" 
                                  title="Add New Department"
                              >
                                  <Plus size={20}/>
                              </button>
                          </div>
                      )}
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">Job Title</label>
                      <input 
                        required
                        type="text" 
                        value={formData.position}
                        onChange={(e) => handleInputChange('position', e.target.value)}
                        className="w-full px-3 py-2 border border-slate-300 dark:border-slate-600 dark:bg-slate-700 dark:text-white rounded-lg focus:ring-emerald-500 focus:border-emerald-500"
                      />
                    </div>
                     <div>
                      <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">Supervisor / Approver</label>
                      <select 
                        value={formData.approverId}
                        onChange={(e) => handleInputChange('approverId', e.target.value)}
                        className="w-full px-3 py-2 border border-slate-300 dark:border-slate-600 dark:bg-slate-700 dark:text-white rounded-lg focus:ring-emerald-500 focus:border-emerald-500"
                      >
                        <option value="">-- Select Supervisor --</option>
                        {potentialApprovers.map(approver => (
                            <option key={approver.id} value={approver.id}>
                                {approver.firstName} {approver.lastName} ({approver.role})
                            </option>
                        ))}
                      </select>
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">Status</label>
                      <select 
                        value={formData.status}
                        onChange={(e) => handleInputChange('status', e.target.value)}
                        className="w-full px-3 py-2 border border-slate-300 dark:border-slate-600 dark:bg-slate-700 dark:text-white rounded-lg focus:ring-emerald-500 focus:border-emerald-500"
                      >
                        <option value="Active">Active</option>
                        <option value="On Leave">On Leave</option>
                        <option value="Terminated">Terminated</option>
                      </select>
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">Join Date</label>
                      <input 
                        required
                        type="date" 
                        value={formData.joinDate}
                        onChange={(e) => handleInputChange('joinDate', e.target.value)}
                        className="w-full px-3 py-2 border border-slate-300 dark:border-slate-600 dark:bg-slate-700 dark:text-white rounded-lg focus:ring-emerald-500 focus:border-emerald-500"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">Annual Salary</label>
                      <div className="relative">
                        <span className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500">₱</span>
                        <input 
                          required
                          type="number" 
                          value={formData.baseSalary || ''}
                          onChange={(e) => handleInputChange('baseSalary', Number(e.target.value))}
                          className="w-full pl-7 pr-3 py-2 border border-slate-300 dark:border-slate-600 dark:bg-slate-700 dark:text-white rounded-lg focus:ring-emerald-500 focus:border-emerald-500"
                        />
                      </div>
                    </div>
                  </div>
              </div>

              <div className="flex justify-end gap-3 pt-4 border-t border-slate-100 dark:border-slate-700 mt-6">
                <button 
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="px-4 py-2 text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-700 rounded-lg font-medium transition"
                >
                  Cancel
                </button>
                <button 
                  type="submit"
                  disabled={!!usernameError}
                  className="px-6 py-2 bg-emerald-600 text-white rounded-lg hover:bg-emerald-700 font-medium transition shadow-sm flex items-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  <Save size={18} /> {editingId ? 'Update Account' : 'Create User Account'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
