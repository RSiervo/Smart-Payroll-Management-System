
import React, { useState, useEffect } from 'react';
import { Sidebar } from './components/Sidebar';
import { AdminDashboard } from './views/AdminDashboard';
import { EmployeeDashboard } from './views/EmployeeDashboard';
import { ManagerDashboard } from './views/ManagerDashboard'; 
import { EmployeeProfile } from './views/EmployeeProfile'; 
import { EmployeePayslips } from './views/EmployeePayslips';
import { EmployeeApplications } from './views/EmployeeApplications';
import { EmployeeRequests } from './views/EmployeeRequests'; // Import new component
import { EmployeeForms } from './views/EmployeeForms'; 
import { RequestApprovals } from './views/RequestApprovals'; 
import { PayrollProcessing } from './views/PayrollProcessing';
import { AiAssistant } from './views/AiAssistant';
import { EmployeeManagement } from './views/EmployeeManagement';
import { TimeAttendance } from './views/TimeAttendance'; 
import { EmployeeAttendance } from './views/EmployeeAttendance'; 
import { Login } from './views/Login';
import { Role, Employee, ApplicationRequest, RequestType, RequestStatus, PayrollRecord, Notification, PayrollConfig, AttendanceLog, AttendanceConfig, Announcement } from './types';
import { MOCK_EMPLOYEES, MOCK_REQUESTS, MOCK_PAYROLL_HISTORY, MOCK_ATTENDANCE, MOCK_ANNOUNCEMENTS } from './constants';
import { 
  Clock, Sparkles, FilePlus, ChevronDown, Settings, Lock, Smartphone, Shield, LayoutDashboard,
  Calendar, Briefcase, Timer, FileText, FileCheck, Home, ShieldAlert, Bell, X, Check, CreditCard, Save,
  Activity, Globe, Key, QrCode, LogOut, UserCircle, CheckCircle, AlertCircle, Menu
} from 'lucide-react';

const App: React.FC = () => {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [employees, setEmployees] = useState<Employee[]>(MOCK_EMPLOYEES);
  const [currentUser, setCurrentUser] = useState<Employee | null>(null);
  const [activeView, setActiveView] = useState<string>('dashboard');
  const [isAiOpen, setIsAiOpen] = useState(false);
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  
  // Global Toast State
  const [toast, setToast] = useState<{ message: string; type: 'success' | 'error' | 'info' } | null>(null);

  const showToast = (message: string, type: 'success' | 'error' | 'info' = 'success') => {
    setToast({ message, type });
    setTimeout(() => setToast(null), 3000);
  };

  // Payroll State
  const [payrollHistory, setPayrollHistory] = useState<PayrollRecord[]>(MOCK_PAYROLL_HISTORY);
  const [payrollConfig, setPayrollConfig] = useState<PayrollConfig>({
      frequency: 'Semi-Monthly',
      cutoffDay1: 15,
      cutoffDay2: 30,
      nextPayoutDate: '2023-10-30'
  });

  // Attendance State
  const [attendanceLogs, setAttendanceLogs] = useState<AttendanceLog[]>(MOCK_ATTENDANCE);
  const [attendanceConfig, setAttendanceConfig] = useState<AttendanceConfig>({
      workDayStart: "08:00",
      workDayEnd: "17:00",
      lateThreshold: "08:05",
      earlyOutThreshold: "16:50"
  });

  // Announcements State
  const [announcements, setAnnouncements] = useState<Announcement[]>(MOCK_ANNOUNCEMENTS);

  // Payroll Config Modal State
  const [isPayrollModalOpen, setIsPayrollModalOpen] = useState(false);
  const [tempPayrollConfig, setTempPayrollConfig] = useState<PayrollConfig>(payrollConfig);

  // Attendance Config Modal State
  const [isAttendanceModalOpen, setIsAttendanceModalOpen] = useState(false);
  const [tempAttendanceConfig, setTempAttendanceConfig] = useState<AttendanceConfig>(attendanceConfig);

  // Settings Modals State
  const [isChangePasswordOpen, setIsChangePasswordOpen] = useState(false);
  const [isTwoFactorOpen, setIsTwoFactorOpen] = useState(false);
  const [isSecurityLogOpen, setIsSecurityLogOpen] = useState(false);
  const [isProfileModalOpen, setIsProfileModalOpen] = useState(false);

  // Security Logic State
  const [passwordForm, setPasswordForm] = useState({ current: '', new: '', confirm: '' });
  const [passMessage, setPassMessage] = useState({ text: '', type: '' });
  const [is2FAEnabled, setIs2FAEnabled] = useState(false);
  
  // Mock Security Logs Data (Moved to State)
  const [securityLogs, setSecurityLogs] = useState([
      { id: 1, action: 'Login Success', ip: '192.168.1.105', device: 'Chrome on Windows', location: 'Makati, PH', date: 'Just now' },
      { id: 2, action: 'Password Changed', ip: '192.168.1.105', device: 'Chrome on Windows', location: 'Makati, PH', date: '2 days ago' },
      { id: 3, action: 'Login Success', ip: '192.168.1.105', device: 'Chrome on Windows', location: 'Makati, PH', date: '2 days ago' },
      { id: 4, action: 'Failed Login Attempt', ip: '45.12.99.10', device: 'Unknown Browser', location: 'Quezon City, PH', date: '5 days ago' },
  ]);

  // Notifications State
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [isNotificationsOpen, setIsNotificationsOpen] = useState(false);

  // Header Dropdown States
  const [isAppMenuOpen, setIsAppMenuOpen] = useState(false);
  const [isSettingsMenuOpen, setIsSettingsMenuOpen] = useState(false);
  
  // Shared state for Requests/Applications
  const [requests, setRequests] = useState<ApplicationRequest[]>(MOCK_REQUESTS);
  
  // Application Links for Dropdown
  const appSubLinks = [
    { id: 'app-leave', label: 'Leave', icon: Calendar },
    { id: 'app-overtime', label: 'Overtime', icon: Clock },
    { id: 'app-ob', label: 'Official Business', icon: Briefcase },
    { id: 'app-cto', label: 'Compensatory Time Off', icon: Timer },
    { id: 'app-par', label: 'Performance Appraisal', icon: FileText },
    { id: 'app-coe', label: 'Cert. of Employment', icon: FileCheck },
    { id: 'app-wfh', label: 'Work From Home', icon: Home },
    { id: 'app-csto', label: 'Calamity Safety Off', icon: ShieldAlert },
  ];

  // Dark Mode State - Default to true
  const [darkMode, setDarkMode] = useState(true);

  useEffect(() => {
    if (darkMode) {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  }, [darkMode]);

  const toggleTheme = () => setDarkMode(!darkMode);

  // Helper to add security logs
  const addSecurityLog = (action: string) => {
    const newLog = {
        id: Date.now(),
        action: action,
        ip: '192.168.1.105', // Mock IP
        device: 'Chrome on Windows',
        location: 'Makati, PH',
        date: 'Just now'
    };
    setSecurityLogs(prev => [newLog, ...prev]);
  };

  const handleLogin = (user: Employee) => {
    setCurrentUser(user);
    setIsAuthenticated(true);
    // Manager or Employee goes to portal-dashboard, Admin goes to dashboard
    setActiveView(user.role === Role.ADMIN ? 'dashboard' : 'portal-dashboard');
    addSecurityLog('Login Success');
    showToast(`Welcome back, ${user.firstName}!`, 'success');
  };

  const handleLogout = () => {
    addSecurityLog('Logout');
    setIsAuthenticated(false);
    setCurrentUser(null);
    setIsAiOpen(false);
    setIsAppMenuOpen(false);
    setIsSettingsMenuOpen(false);
    setIsNotificationsOpen(false);
    setIsSidebarOpen(false);
  };

  // Clock In/Out Handlers
  const handleClockIn = () => {
    if (!currentUser) return;
    const now = new Date();
    const timeStr = now.toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit', hour12: false });
    const dateStr = now.toISOString().split('T')[0];

    // Determine status based on config
    let status: 'Present' | 'Late' | 'Early Out' = 'Present';
    if (timeStr > attendanceConfig.lateThreshold) {
        status = 'Late';
    }

    const newLog: AttendanceLog = {
        id: `LOG-${Date.now()}`,
        employeeId: currentUser.id,
        date: dateStr,
        timeIn: timeStr,
        timeOut: null,
        status: status,
        verified: false
    };

    setAttendanceLogs(prev => [newLog, ...prev]);
    showToast('Clocked in successfully!', 'success');
  };

  const handleClockOut = () => {
      if (!currentUser) return;
      const now = new Date();
      const timeStr = now.toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit', hour12: false });
      const dateStr = now.toISOString().split('T')[0];

      setAttendanceLogs(prev => prev.map(log => {
          if (log.employeeId === currentUser.id && log.date === dateStr && !log.timeOut) {
              // Check for Early Out
              let newStatus = log.status;
              if (timeStr < attendanceConfig.earlyOutThreshold) {
                 newStatus = 'Early Out';
              }

              return { ...log, timeOut: timeStr, status: newStatus };
          }
          return log;
      }));
      showToast('Clocked out successfully!', 'success');
  };

  // Notification Handlers
  const handleAddNotifications = (newNotifs: Notification[]) => {
      setNotifications(prev => [...newNotifs, ...prev]);
  };

  const markAsRead = (id: string) => {
      setNotifications(prev => prev.map(n => n.id === id ? { ...n, isRead: true } : n));
  };

  const markAllAsRead = () => {
    if (!currentUser) return;
    setNotifications(prev => prev.map(n => n.userId === currentUser.id ? { ...n, isRead: true } : n));
  };

  // Request Handlers
  const handleAddRequest = (newRequest: ApplicationRequest) => {
    setRequests(prev => [newRequest, ...prev]);
  };

  const handleRequestStatusUpdate = (id: string, status: RequestStatus, comment?: string) => {
    setRequests(prev => prev.map(req => {
        if (req.id === id) {
            return {
                ...req,
                status,
                adminComment: comment,
                approvedBy: status === RequestStatus.APPROVED && currentUser 
                    ? `${currentUser.firstName} ${currentUser.lastName}` 
                    : undefined
            };
        }
        return req;
    }));

    // Send notification to the employee
    const request = requests.find(r => r.id === id);
    if (request && currentUser) {
        const notif: Notification = {
            id: `NOTIF-${Date.now()}`,
            userId: request.employeeId,
            title: `Request ${status}`,
            message: `Your ${request.type} request dated ${request.dateFiled} has been ${status.toLowerCase()} by ${currentUser.firstName} ${currentUser.lastName}.`,
            type: status === RequestStatus.APPROVED ? 'success' : 'error',
            isRead: false,
            timestamp: new Date()
        };
        handleAddNotifications([notif]);
    }
  };

  // Manager Specific: Verify Attendance
  const handleAttendanceVerification = (logId: string) => {
      if(!currentUser) return;
      
      setAttendanceLogs(prev => prev.map(log => {
          if(log.id === logId) {
              return { ...log, verified: true, approvedBy: `${currentUser.firstName} ${currentUser.lastName}` };
          }
          return log;
      }));

      // Notify Employee
      const log = attendanceLogs.find(l => l.id === logId);
      if(log) {
          const notif: Notification = {
              id: `NOTIF-VERIFY-${Date.now()}`,
              userId: log.employeeId,
              title: 'Attendance Verified',
              message: `Your attendance log for ${log.date} has been verified by ${currentUser.firstName} ${currentUser.lastName}.`,
              type: 'success',
              isRead: false,
              timestamp: new Date()
          };
          handleAddNotifications([notif]);
          showToast('Attendance log verified successfully.', 'success');
      }
  };

  // Announcement Handlers
  const handleAddAnnouncement = (announcement: Announcement) => {
      setAnnouncements(prev => [announcement, ...prev]);
      showToast('Announcement posted successfully.', 'success');
  };

  const handleDeleteAnnouncement = (id: string) => {
      setAnnouncements(prev => prev.filter(a => a.id !== id));
      showToast('Announcement removed.', 'info');
  };

  // Avatar Update Handler
  const handleAvatarUpdate = (newUrl: string) => {
      if (!currentUser) return;

      const updatedUser = { ...currentUser, avatarUrl: newUrl };
      setCurrentUser(updatedUser);
      setEmployees(prev => prev.map(emp => 
        emp.id === currentUser.id ? updatedUser : emp
      ));
      addSecurityLog('Profile Picture Updated');
      showToast('Profile picture updated.', 'success');
  };

  // Payroll Config Handlers
  const openPayrollConfig = () => {
      setTempPayrollConfig(payrollConfig);
      setIsPayrollModalOpen(true);
      setIsSettingsMenuOpen(false);
  };

  const savePayrollConfig = () => {
      setPayrollConfig(tempPayrollConfig);
      setIsPayrollModalOpen(false);
      showToast('Payroll configuration saved.', 'success');
  };

  // Attendance Config Handlers
  const openAttendanceConfig = () => {
    setTempAttendanceConfig(attendanceConfig);
    setIsAttendanceModalOpen(true);
    setIsSettingsMenuOpen(false);
  };

  const saveAttendanceConfig = () => {
    setAttendanceConfig(tempAttendanceConfig);
    setIsAttendanceModalOpen(false);
    showToast('Attendance configuration saved.', 'success');
  };

  // Settings Handlers
  const openChangePassword = () => {
      setPasswordForm({ current: '', new: '', confirm: '' });
      setPassMessage({ text: '', type: '' });
      setIsChangePasswordOpen(true);
      setIsSettingsMenuOpen(false);
  };

  const handlePasswordSubmit = (e: React.FormEvent) => {
      e.preventDefault();
      
      if (!currentUser) return;

      if (passwordForm.current !== currentUser.password) {
          setPassMessage({ text: 'Current password is incorrect.', type: 'error' });
          addSecurityLog('Failed Password Change (Invalid Credentials)');
          return;
      }

      if(passwordForm.new !== passwordForm.confirm) {
          setPassMessage({ text: 'New passwords do not match.', type: 'error' });
          return;
      }
      if(passwordForm.new.length < 6) {
          setPassMessage({ text: 'Password must be at least 6 characters.', type: 'error' });
          return;
      }
      
      const updatedEmployees = employees.map(emp => 
        emp.id === currentUser.id ? { ...emp, password: passwordForm.new } : emp
      );
      setEmployees(updatedEmployees);
      setCurrentUser({ ...currentUser, password: passwordForm.new });

      setPassMessage({ text: 'Password successfully updated!', type: 'success' });
      addSecurityLog('Password Changed');
      showToast('Password updated successfully.', 'success');

      setTimeout(() => {
          setIsChangePasswordOpen(false);
      }, 1500);
  };

  const openTwoFactor = () => {
      setIsTwoFactorOpen(true);
      setIsSettingsMenuOpen(false);
  };

  const handleToggle2FA = () => {
      const newState = !is2FAEnabled;
      setIs2FAEnabled(newState);
      addSecurityLog(newState ? 'Two-Factor Authentication Enabled' : 'Two-Factor Authentication Disabled');
      showToast(newState ? '2FA Enabled' : '2FA Disabled', 'info');
  };

  const openSecurityLog = () => {
      setIsSecurityLogOpen(true);
      setIsSettingsMenuOpen(false);
  };

  // Get Request Type from activeView ID
  const getRequestTypeFromView = (view: string): RequestType => {
      switch(view) {
          case 'app-leave': return RequestType.LEAVE;
          case 'app-overtime': return RequestType.OVERTIME;
          case 'app-ob': return RequestType.OFFICIAL_BUSINESS;
          case 'app-cto': return RequestType.COMPENSATORY_TIME_OFF;
          case 'app-par': return RequestType.PERFORMANCE_APPRAISAL;
          case 'app-coe': return RequestType.CERTIFICATE_OF_EMPLOYMENT;
          case 'app-wfh': return RequestType.WORK_FROM_HOME;
          case 'app-csto': return RequestType.CALAMITY_LEAVE;
          default: return RequestType.LEAVE;
      }
  };

  // Render content based on authentication and role
  const renderContent = () => {
    if (!currentUser) return null;

    if (currentUser.role === Role.EMPLOYEE || currentUser.role === Role.MANAGER) {
      // Common Application Views
      if (activeView.startsWith('app-')) {
          const type = getRequestTypeFromView(activeView);
          return (
             <EmployeeApplications 
                employee={currentUser} 
                requestType={type} 
                requests={requests} 
                onSubmit={handleAddRequest} 
             />
          );
      }

      switch (activeView) {
        case 'portal-dashboard':
          const today = new Date().toISOString().split('T')[0];
          const todaysLog = attendanceLogs.find(l => l.employeeId === currentUser.id && l.date === today);
          const myLogs = attendanceLogs.filter(l => l.employeeId === currentUser.id);
          
          if (currentUser.role === Role.MANAGER) {
              return <ManagerDashboard 
                  currentUser={currentUser}
                  allEmployees={employees}
                  requests={requests}
                  attendanceLogs={attendanceLogs}
                  todayLog={todaysLog}
                  onClockIn={handleClockIn}
                  onClockOut={handleClockOut}
                  onUpdateRequestStatus={handleRequestStatusUpdate}
                  onVerifyAttendance={handleAttendanceVerification}
                  announcements={announcements}
              />
          }

          return <EmployeeDashboard 
                    employee={currentUser} 
                    allEmployees={employees}
                    todayLog={todaysLog}
                    logs={myLogs}
                    onClockIn={handleClockIn}
                    onClockOut={handleClockOut}
                    onNavigate={setActiveView}
                    announcements={announcements}
                 />;
        case 'portal-requests':
          return <EmployeeRequests 
                    currentUser={currentUser}
                    requests={requests}
                 />;
        case 'portal-payslips':
          return <EmployeePayslips payrollHistory={payrollHistory} currentUser={currentUser} />;
        case 'portal-attendance':
           return <EmployeeAttendance logs={attendanceLogs} currentUser={currentUser} />; 
        case 'portal-forms':
           return <EmployeeForms showToast={showToast} />;
        default:
           // Fallback to dashboard logic
           return currentUser.role === Role.MANAGER 
             ? <ManagerDashboard 
                  currentUser={currentUser}
                  allEmployees={employees}
                  requests={requests}
                  attendanceLogs={attendanceLogs}
                  todayLog={attendanceLogs.find(l => l.employeeId === currentUser.id && l.date === new Date().toISOString().split('T')[0])}
                  onClockIn={handleClockIn}
                  onClockOut={handleClockOut}
                  onUpdateRequestStatus={handleRequestStatusUpdate}
                  onVerifyAttendance={handleAttendanceVerification}
                  announcements={announcements}
               />
             : <EmployeeDashboard 
                    employee={currentUser} 
                    allEmployees={employees}
                    logs={attendanceLogs.filter(l => l.employeeId === currentUser.id)} 
                    onClockIn={handleClockIn} 
                    onClockOut={handleClockOut}
                    onNavigate={setActiveView}
                    announcements={announcements}
                  />;
      }
    } else {
      switch (activeView) {
        case 'dashboard':
          return <AdminDashboard 
            announcements={announcements}
            onAddAnnouncement={handleAddAnnouncement}
            onDeleteAnnouncement={handleDeleteAnnouncement}
            currentUser={currentUser}
          />;
        case 'approvals':
          return <RequestApprovals 
            requests={requests} 
            onUpdateStatus={handleRequestStatusUpdate} 
            showToast={showToast}
          />;
        case 'payroll':
          return <PayrollProcessing 
            employees={employees} 
            payrollHistory={payrollHistory} 
            setPayrollHistory={setPayrollHistory} 
            onSendNotifications={handleAddNotifications}
            config={payrollConfig}
            attendanceLogs={attendanceLogs}
          />;
        case 'employees':
          return <EmployeeManagement 
            employees={employees} 
            setEmployees={setEmployees} 
            showToast={showToast} 
          />;
         case 'attendance':
          return <TimeAttendance 
            logs={attendanceLogs} 
            employees={employees} 
            config={attendanceConfig}
            onOpenConfig={() => setIsAttendanceModalOpen(true)}
          />;
        case 'reports':
             return (
                 <div className="bg-white dark:bg-slate-800 p-12 rounded-xl shadow-sm border border-slate-200 dark:border-slate-700 text-center">
                    <h2 className="text-2xl font-bold text-slate-800 dark:text-white">Reports Module</h2>
                    <p className="text-slate-500 dark:text-slate-400">Generate BIR, SSS, and Internal Audit reports.</p>
                 </div>
             )
        default:
          return <AdminDashboard 
            announcements={announcements}
            onAddAnnouncement={handleAddAnnouncement}
            onDeleteAnnouncement={handleDeleteAnnouncement}
            currentUser={currentUser}
          />;
      }
    }
  };

  if (!isAuthenticated || !currentUser) {
    return <Login employees={employees} onLogin={handleLogin} />;
  }

  const pendingCount = requests.filter(r => r.status === RequestStatus.PENDING).length;
  const myNotifications = notifications.filter(n => n.userId === currentUser.id);
  const unreadCount = myNotifications.filter(n => !n.isRead).length;

  return (
    <div className="flex min-h-screen bg-slate-50 dark:bg-slate-900 transition-colors duration-200">
      
      {/* Global Toast Notification */}
      {toast && (
        <div className="fixed top-6 right-6 z-[60] animate-in fade-in slide-in-from-top-4 duration-300">
            <div className={`flex items-center gap-3 px-6 py-4 rounded-xl shadow-2xl border ${
                toast.type === 'success' ? 'bg-emerald-600 border-emerald-500 text-white' : 
                toast.type === 'error' ? 'bg-red-600 border-red-500 text-white' :
                'bg-slate-800 border-slate-700 text-white'
            }`}>
                {toast.type === 'success' && <CheckCircle size={24} className="text-emerald-200" />}
                {toast.type === 'error' && <AlertCircle size={24} className="text-red-200" />}
                {toast.type === 'info' && <Bell size={24} className="text-blue-200" />}
                <div>
                    <p className="font-bold text-sm">{toast.type === 'success' ? 'Success' : toast.type === 'error' ? 'Error' : 'Notification'}</p>
                    <p className="text-xs opacity-90">{toast.message}</p>
                </div>
                <button onClick={() => setToast(null)} className="ml-2 opacity-70 hover:opacity-100"><X size={18}/></button>
            </div>
        </div>
      )}

      <Sidebar 
        currentRole={currentUser.role}
        activeView={activeView}
        onNavigate={setActiveView}
        onLogout={handleLogout}
        darkMode={darkMode}
        toggleTheme={toggleTheme}
        pendingRequestsCount={pendingCount}
        isOpen={isSidebarOpen}
        onClose={() => setIsSidebarOpen(false)}
      />
      
      <main className="flex-1 ml-0 md:ml-64 overflow-y-auto h-screen relative transition-all duration-300 ease-in-out">
        {/* Minimalist Sticky Header */}
        <header className="sticky top-0 z-40 flex justify-between md:justify-end items-center px-4 md:px-8 py-4 bg-transparent pointer-events-none">
            
            {/* Mobile Menu Button */}
            <button 
                onClick={() => setIsSidebarOpen(true)}
                className="pointer-events-auto md:hidden p-2 bg-white/50 dark:bg-slate-800/50 backdrop-blur-sm rounded-full shadow-sm text-slate-700 dark:text-slate-200 hover:bg-white dark:hover:bg-slate-700 transition-colors"
            >
                <Menu size={24} />
            </button>

            <div className="flex items-center gap-2 md:gap-4 pointer-events-auto">
                
                {/* Applications Dropdown (Employees only) */}
                {(currentUser.role === Role.EMPLOYEE || currentUser.role === Role.MANAGER) && (
                    <div className="relative">
                        <button 
                            onClick={() => { setIsAppMenuOpen(!isAppMenuOpen); setIsSettingsMenuOpen(false); setIsNotificationsOpen(false); }}
                            className="flex items-center gap-2 text-slate-600 dark:text-slate-300 hover:text-emerald-600 dark:hover:text-emerald-400 font-medium transition-colors px-3 py-2 rounded-full bg-white/50 dark:bg-slate-800/50 backdrop-blur-sm border border-transparent hover:border-slate-200 dark:hover:border-slate-700 shadow-sm"
                        >
                            <FilePlus size={18} className="text-emerald-500" />
                            <span className="hidden sm:inline">Applications</span>
                            <ChevronDown size={16} className={`transition-transform duration-200 ${isAppMenuOpen ? 'rotate-180' : ''}`}/>
                        </button>

                        {isAppMenuOpen && (
                            <div className="absolute top-full right-0 mt-2 w-64 bg-white dark:bg-slate-800 rounded-xl shadow-xl border border-slate-100 dark:border-slate-700 py-2 z-50 animate-in fade-in zoom-in-95 duration-200">
                                {appSubLinks.map(link => {
                                    const Icon = link.icon;
                                    return (
                                        <button
                                            key={link.id}
                                            onClick={() => {
                                                setActiveView(link.id);
                                                setIsAppMenuOpen(false);
                                            }}
                                            className="w-full text-left px-4 py-2.5 text-sm text-slate-700 dark:text-slate-300 hover:bg-emerald-50 dark:hover:bg-slate-700 hover:text-emerald-600 transition-colors flex items-center gap-3 group"
                                        >
                                           <Icon size={16} className="text-slate-400 group-hover:text-emerald-500 transition-colors" />
                                           {link.label}
                                        </button>
                                    );
                                })}
                            </div>
                        )}
                    </div>
                )}

                 {/* Notifications */}
                 <div className="relative">
                     <button 
                        onClick={() => { setIsNotificationsOpen(!isNotificationsOpen); setIsAppMenuOpen(false); setIsSettingsMenuOpen(false); }}
                        className="relative p-2 text-slate-400 hover:text-emerald-600 dark:hover:text-emerald-400 bg-white/50 dark:bg-slate-800/50 backdrop-blur-sm rounded-full transition-colors shadow-sm"
                     >
                        <Bell size={22} />
                        {unreadCount > 0 && (
                            <span className="absolute top-0 right-0 w-3 h-3 bg-red-500 rounded-full border-2 border-white dark:border-slate-800 animate-pulse"></span>
                        )}
                     </button>

                     {isNotificationsOpen && (
                        <div className="absolute top-full right-0 mt-2 w-80 bg-white dark:bg-slate-800 rounded-xl shadow-xl border border-slate-100 dark:border-slate-700 z-50 animate-in fade-in zoom-in-95 duration-200 overflow-hidden">
                             <div className="px-4 py-3 border-b border-slate-100 dark:border-slate-700 flex justify-between items-center bg-slate-50 dark:bg-slate-800">
                                <h4 className="font-bold text-sm text-slate-700 dark:text-white">Notifications</h4>
                                {unreadCount > 0 && (
                                    <button onClick={markAllAsRead} className="text-xs text-emerald-600 hover:text-emerald-700 font-medium">Mark all read</button>
                                )}
                             </div>
                             <div className="max-h-80 overflow-y-auto">
                                {myNotifications.length === 0 ? (
                                    <div className="p-8 text-center text-slate-400 text-sm">
                                        <Bell className="w-8 h-8 mx-auto mb-2 opacity-30" />
                                        No new notifications.
                                    </div>
                                ) : (
                                    myNotifications.map(notif => (
                                        <div 
                                            key={notif.id} 
                                            onClick={() => markAsRead(notif.id)}
                                            className={`p-4 border-b border-slate-100 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-700 transition cursor-pointer relative ${!notif.isRead ? 'bg-emerald-50/50 dark:bg-emerald-900/10' : ''}`}
                                        >
                                            <div className="flex gap-3">
                                                <div className={`mt-1 w-2 h-2 rounded-full flex-shrink-0 ${!notif.isRead ? 'bg-emerald-500' : 'bg-transparent'}`}></div>
                                                <div>
                                                    <p className={`text-sm ${!notif.isRead ? 'font-bold text-slate-800 dark:text-white' : 'font-medium text-slate-600 dark:text-slate-300'}`}>
                                                        {notif.title}
                                                    </p>
                                                    <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 leading-relaxed">
                                                        {notif.message}
                                                    </p>
                                                    <p className="text-[10px] text-slate-400 mt-2">
                                                        {notif.timestamp.toLocaleTimeString([], {hour: '2-digit', minute:'2-digit', hour12: true})}
                                                    </p>
                                                </div>
                                            </div>
                                        </div>
                                    ))
                                )}
                             </div>
                        </div>
                     )}
                 </div>

                {/* Settings Dropdown */}
                <div className="relative">
                     <button 
                        onClick={() => { setIsSettingsMenuOpen(!isSettingsMenuOpen); setIsAppMenuOpen(false); setIsNotificationsOpen(false); }}
                        className="p-2 text-slate-400 hover:text-emerald-600 dark:hover:text-emerald-400 bg-white/50 dark:bg-slate-800/50 backdrop-blur-sm rounded-full transition-colors shadow-sm"
                        title="Settings"
                     >
                        <Settings size={22} />
                     </button>
                     
                     {isSettingsMenuOpen && (
                        <div className="absolute top-full right-0 mt-2 w-64 bg-white dark:bg-slate-800 rounded-xl shadow-xl border border-slate-100 dark:border-slate-700 py-2 z-50 animate-in fade-in zoom-in-95 duration-200">
                            <div className="px-4 py-2 border-b border-slate-100 dark:border-slate-700 mb-1">
                                <p className="text-xs font-bold text-slate-400 uppercase">Account Settings</p>
                            </div>
                            
                            {/* Admin-Only Configurations */}
                            {currentUser.role === Role.ADMIN && (
                                <>
                                    <button 
                                        onClick={openPayrollConfig}
                                        className="w-full text-left px-4 py-2.5 text-sm text-slate-700 dark:text-slate-300 hover:bg-emerald-50 dark:hover:bg-slate-700 hover:text-emerald-600 transition-colors flex items-center gap-3"
                                    >
                                        <CreditCard size={16} /> Payroll Configuration
                                    </button>
                                    <button 
                                        onClick={openAttendanceConfig}
                                        className="w-full text-left px-4 py-2.5 text-sm text-slate-700 dark:text-slate-300 hover:bg-emerald-50 dark:hover:bg-slate-700 hover:text-emerald-600 transition-colors flex items-center gap-3 border-b border-slate-50 dark:border-slate-700/50"
                                    >
                                        <Clock size={16} /> Attendance Configuration
                                    </button>
                                </>
                            )}

                            <button 
                                onClick={openChangePassword}
                                className="w-full text-left px-4 py-2.5 text-sm text-slate-700 dark:text-slate-300 hover:bg-emerald-50 dark:hover:bg-slate-700 hover:text-emerald-600 transition-colors flex items-center gap-3"
                            >
                                <Lock size={16} /> Change Password
                            </button>
                            <button 
                                onClick={openTwoFactor}
                                className="w-full text-left px-4 py-2.5 text-sm text-slate-700 dark:text-slate-300 hover:bg-emerald-50 dark:hover:bg-slate-700 hover:text-emerald-600 transition-colors flex items-center gap-3"
                            >
                                <Smartphone size={16} /> Two-Factor Auth
                            </button>
                            <button 
                                onClick={openSecurityLog}
                                className="w-full text-left px-4 py-2.5 text-sm text-slate-700 dark:text-slate-300 hover:bg-emerald-50 dark:hover:bg-slate-700 hover:text-emerald-600 transition-colors flex items-center gap-3"
                            >
                                <Shield size={16} /> Security Log
                            </button>
                        </div>
                     )}
                </div>

                {/* User Profile (Clickable) */}
                <button 
                    onClick={() => setIsProfileModalOpen(true)}
                    className="flex items-center gap-3 bg-white/50 dark:bg-slate-800/50 backdrop-blur-sm pl-1 sm:pl-4 pr-1 py-1 rounded-full shadow-sm hover:bg-white dark:hover:bg-slate-700 transition-colors"
                >
                    <div className="text-right hidden md:block">
                        <p className="text-sm font-bold text-slate-800 dark:text-slate-200">{currentUser.firstName} {currentUser.lastName}</p>
                        <p className="text-xs text-slate-500 dark:text-slate-400 uppercase tracking-wide">{currentUser.position}</p>
                    </div>
                    <img 
                        src={currentUser.avatarUrl} 
                        alt="User" 
                        className="w-10 h-10 rounded-full border-2 border-white dark:border-slate-700 shadow-sm object-cover" 
                    />
                </button>
            </div>
        </header>

        {/* Content Area */}
        <div className="px-4 md:px-8 pb-20 animate-in fade-in duration-500">
            {renderContent()}
        </div>

        {/* Floating AI Button */}
        <button
           onClick={() => setIsAiOpen(true)}
           className="fixed bottom-6 right-6 bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 text-white px-5 py-4 rounded-full shadow-xl hover:shadow-2xl transition-all duration-300 z-30 flex items-center gap-2 group animate-bounce-slow"
        >
           <Sparkles className="w-6 h-6 animate-pulse" />
           <span className="font-bold tracking-wide pr-1 hidden sm:inline">AFPMB AI</span>
        </button>

        {/* AI Drawer (Overlay) */}
        <AiAssistant 
            isOpen={isAiOpen} 
            onClose={() => setIsAiOpen(false)} 
            currentUser={currentUser} 
            payrollHistory={payrollHistory}
        />

        {/* Profile Modal */}
        {isProfileModalOpen && (
             <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-sm">
                <div className="bg-white dark:bg-slate-800 rounded-xl shadow-xl w-full max-w-4xl max-h-[90vh] overflow-y-auto transition-colors animate-in fade-in zoom-in-95 duration-200">
                    <div className="p-4 border-b border-slate-100 dark:border-slate-700 flex justify-between items-center sticky top-0 bg-white dark:bg-slate-800 z-10">
                         <h3 className="text-xl font-bold text-slate-800 dark:text-white flex items-center gap-2">
                             <UserCircle size={20} className="text-emerald-500" /> Employee Profile
                        </h3>
                        <button 
                            onClick={() => setIsProfileModalOpen(false)}
                            className="text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 p-1 hover:bg-slate-100 dark:hover:bg-slate-700 rounded-full"
                        >
                            <X size={24} />
                        </button>
                    </div>
                    <div className="p-6">
                        <EmployeeProfile 
                            employee={currentUser} 
                            onUpdateAvatar={handleAvatarUpdate}
                        />
                    </div>
                </div>
            </div>
        )}

        {/* Payroll Configuration Modal */}
        {isPayrollModalOpen && (
            <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-sm">
                <div className="bg-white dark:bg-slate-800 rounded-xl shadow-xl w-full max-w-md transition-colors animate-in fade-in zoom-in-95 duration-200">
                    <div className="p-6 border-b border-slate-100 dark:border-slate-700 flex justify-between items-center">
                        <h3 className="text-xl font-bold text-slate-800 dark:text-white flex items-center gap-2">
                             <CreditCard size={20} className="text-emerald-500" /> Payroll Configuration
                        </h3>
                        <button 
                            onClick={() => setIsPayrollModalOpen(false)}
                            className="text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 p-1 hover:bg-slate-100 dark:hover:bg-slate-700 rounded-full"
                        >
                            <X size={20} />
                        </button>
                    </div>
                    
                    <div className="p-6 space-y-4">
                         <div>
                             <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-2">Pay Frequency</label>
                             <select 
                                 value={tempPayrollConfig.frequency}
                                 onChange={(e) => setTempPayrollConfig({...tempPayrollConfig, frequency: e.target.value as any})}
                                 className="w-full p-2.5 border border-slate-300 dark:border-slate-600 dark:bg-slate-700 dark:text-white rounded-lg focus:ring-emerald-500 focus:border-emerald-500"
                             >
                                 <option value="Weekly">Weekly</option>
                                 <option value="Semi-Monthly">Semi-Monthly (15/30)</option>
                                 <option value="Monthly">Monthly</option>
                             </select>
                         </div>
                         <div>
                             <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-2">Next Scheduled Payout</label>
                             <input 
                                 type="date"
                                 value={tempPayrollConfig.nextPayoutDate}
                                 onChange={(e) => setTempPayrollConfig({...tempPayrollConfig, nextPayoutDate: e.target.value})}
                                 className="w-full p-2.5 border border-slate-300 dark:border-slate-600 dark:bg-slate-700 dark:text-white rounded-lg focus:ring-emerald-500 focus:border-emerald-500"
                             />
                         </div>
                         <div className="grid grid-cols-2 gap-4">
                             <div>
                                 <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-2">Cut-off Day 1</label>
                                 <input 
                                     type="number"
                                     min="1" max="31"
                                     value={tempPayrollConfig.cutoffDay1}
                                     onChange={(e) => setTempPayrollConfig({...tempPayrollConfig, cutoffDay1: parseInt(e.target.value)})}
                                     className="w-full p-2.5 border border-slate-300 dark:border-slate-600 dark:bg-slate-700 dark:text-white rounded-lg focus:ring-emerald-500 focus:border-emerald-500"
                                     placeholder="e.g., 15"
                                 />
                             </div>
                             {tempPayrollConfig.frequency === 'Semi-Monthly' && (
                                 <div>
                                     <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-2">Cut-off Day 2</label>
                                     <input 
                                         type="number"
                                         min="1" max="31"
                                         value={tempPayrollConfig.cutoffDay2}
                                         onChange={(e) => setTempPayrollConfig({...tempPayrollConfig, cutoffDay2: parseInt(e.target.value)})}
                                         className="w-full p-2.5 border border-slate-300 dark:border-slate-600 dark:bg-slate-700 dark:text-white rounded-lg focus:ring-emerald-500 focus:border-emerald-500"
                                         placeholder="e.g., 30"
                                     />
                                 </div>
                             )}
                         </div>
                    </div>

                    <div className="p-6 border-t border-slate-100 dark:border-slate-700 flex justify-end gap-3 bg-slate-50 dark:bg-slate-900/50 rounded-b-xl">
                        <button 
                            onClick={() => setIsPayrollModalOpen(false)}
                            className="px-4 py-2 text-slate-700 dark:text-slate-300 hover:bg-white dark:hover:bg-slate-700 rounded-lg font-medium transition border border-slate-200 dark:border-slate-600"
                        >
                            Cancel
                        </button>
                        <button 
                            onClick={savePayrollConfig}
                            className="px-6 py-2 bg-emerald-600 text-white rounded-lg hover:bg-emerald-700 font-medium transition shadow-sm flex items-center gap-2"
                        >
                            <Save size={18} /> Save Config
                        </button>
                    </div>
                </div>
            </div>
        )}

        {/* Attendance Configuration Modal */}
        {isAttendanceModalOpen && (
            <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-sm">
                <div className="bg-white dark:bg-slate-800 rounded-xl shadow-xl w-full max-w-sm transition-colors animate-in fade-in zoom-in-95 duration-200">
                    <div className="p-6 border-b border-slate-100 dark:border-slate-700 flex justify-between items-center">
                        <h3 className="text-lg font-bold text-slate-800 dark:text-white flex items-center gap-2">
                                <Clock size={18} className="text-emerald-500" /> Schedule Configuration
                        </h3>
                        <button onClick={() => setIsAttendanceModalOpen(false)} className="text-slate-400 hover:text-slate-600 dark:hover:text-slate-200"><X size={20}/></button>
                    </div>
                    
                    <div className="p-6 space-y-4">
                        <div className="bg-blue-50 dark:bg-blue-900/20 p-3 rounded-lg border border-blue-100 dark:border-blue-800 text-xs text-blue-700 dark:text-blue-300 leading-relaxed">
                            Configure standard working hours and thresholds for automatic status tagging (Late/Early Out).
                        </div>

                        <div className="grid grid-cols-2 gap-4">
                            <div>
                                <label className="block text-xs font-bold text-slate-500 dark:text-slate-400 mb-1">Work Day Start</label>
                                <input 
                                    type="time" 
                                    value={tempAttendanceConfig.workDayStart}
                                    onChange={(e) => setTempAttendanceConfig({...tempAttendanceConfig, workDayStart: e.target.value})}
                                    className="w-full p-2 border border-slate-300 dark:border-slate-600 dark:bg-slate-700 dark:text-white rounded-lg text-sm"
                                />
                            </div>
                            <div>
                                <label className="block text-xs font-bold text-slate-500 dark:text-slate-400 mb-1">Late Threshold</label>
                                <input 
                                    type="time" 
                                    value={tempAttendanceConfig.lateThreshold}
                                    onChange={(e) => setTempAttendanceConfig({...tempAttendanceConfig, lateThreshold: e.target.value})}
                                    className="w-full p-2 border border-slate-300 dark:border-slate-600 dark:bg-slate-700 dark:text-white rounded-lg text-sm"
                                />
                            </div>
                        </div>

                        <div className="grid grid-cols-2 gap-4">
                            <div>
                                <label className="block text-xs font-bold text-slate-500 dark:text-slate-400 mb-1">Work Day End</label>
                                <input 
                                    type="time" 
                                    value={tempAttendanceConfig.workDayEnd}
                                    onChange={(e) => setTempAttendanceConfig({...tempAttendanceConfig, workDayEnd: e.target.value})}
                                    className="w-full p-2 border border-slate-300 dark:border-slate-600 dark:bg-slate-700 dark:text-white rounded-lg text-sm"
                                />
                            </div>
                             <div>
                                <label className="block text-xs font-bold text-slate-500 dark:text-slate-400 mb-1">Early Out Threshold</label>
                                <input 
                                    type="time" 
                                    value={tempAttendanceConfig.earlyOutThreshold}
                                    onChange={(e) => setTempAttendanceConfig({...tempAttendanceConfig, earlyOutThreshold: e.target.value})}
                                    className="w-full p-2 border border-slate-300 dark:border-slate-600 dark:bg-slate-700 dark:text-white rounded-lg text-sm"
                                />
                            </div>
                        </div>
                    </div>

                    <div className="p-6 border-t border-slate-100 dark:border-slate-700 flex justify-end gap-3 bg-slate-50 dark:bg-slate-900/50 rounded-b-xl">
                            <button 
                                onClick={() => setIsAttendanceModalOpen(false)}
                                className="px-4 py-2 text-slate-700 dark:text-slate-300 hover:bg-white dark:hover:bg-slate-700 rounded-lg font-medium transition border border-slate-200 dark:border-slate-600 text-sm"
                            >
                                Cancel
                            </button>
                            <button 
                                onClick={saveAttendanceConfig}
                                className="px-6 py-2 bg-emerald-600 text-white rounded-lg hover:bg-emerald-700 font-medium transition shadow-sm flex items-center gap-2 text-sm"
                            >
                                <Save size={16} /> Save Changes
                            </button>
                    </div>
                </div>
            </div>
        )}

        {/* Change Password Modal */}
        {isChangePasswordOpen && (
            <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-sm">
                <div className="bg-white dark:bg-slate-800 rounded-xl shadow-xl w-full max-w-sm transition-colors animate-in fade-in zoom-in-95 duration-200">
                    <div className="p-6 border-b border-slate-100 dark:border-slate-700 flex justify-between items-center">
                        <h3 className="text-lg font-bold text-slate-800 dark:text-white flex items-center gap-2">
                             <Key size={18} className="text-emerald-500" /> Change Password
                        </h3>
                        <button onClick={() => setIsChangePasswordOpen(false)} className="text-slate-400 hover:text-slate-600 dark:hover:text-slate-200"><X size={20}/></button>
                    </div>
                    <form onSubmit={handlePasswordSubmit} className="p-6 space-y-4">
                        {passMessage.text && (
                             <div className={`p-3 rounded-lg text-sm font-medium ${passMessage.type === 'error' ? 'bg-red-50 text-red-600' : 'bg-green-50 text-green-600'}`}>
                                 {passMessage.text}
                             </div>
                        )}
                        <div>
                             <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">Current Password</label>
                             <input type="password" value={passwordForm.current} onChange={e => setPasswordForm({...passwordForm, current: e.target.value})} className="w-full p-2.5 border border-slate-300 dark:border-slate-600 dark:bg-slate-700 dark:text-white rounded-lg" required />
                        </div>
                        <div>
                             <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">New Password</label>
                             <input type="password" value={passwordForm.new} onChange={e => setPasswordForm({...passwordForm, new: e.target.value})} className="w-full p-2.5 border border-slate-300 dark:border-slate-600 dark:bg-slate-700 dark:text-white rounded-lg" required />
                        </div>
                        <div>
                             <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">Confirm New Password</label>
                             <input type="password" value={passwordForm.confirm} onChange={e => setPasswordForm({...passwordForm, confirm: e.target.value})} className="w-full p-2.5 border border-slate-300 dark:border-slate-600 dark:bg-slate-700 dark:text-white rounded-lg" required />
                        </div>
                        <button type="submit" className="w-full py-2.5 bg-emerald-600 text-white rounded-lg hover:bg-emerald-700 font-medium transition shadow-sm">Update Password</button>
                    </form>
                </div>
            </div>
        )}

        {/* Two-Factor Auth Modal */}
        {isTwoFactorOpen && (
             <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-sm">
                <div className="bg-white dark:bg-slate-800 rounded-xl shadow-xl w-full max-w-md transition-colors animate-in fade-in zoom-in-95 duration-200">
                    <div className="p-6 border-b border-slate-100 dark:border-slate-700 flex justify-between items-center">
                        <h3 className="text-lg font-bold text-slate-800 dark:text-white flex items-center gap-2">
                             <Smartphone size={18} className="text-emerald-500" /> Two-Factor Authentication
                        </h3>
                        <button onClick={() => setIsTwoFactorOpen(false)} className="text-slate-400 hover:text-slate-600 dark:hover:text-slate-200"><X size={20}/></button>
                    </div>
                    <div className="p-6 space-y-6">
                        <div className="flex items-center justify-between p-4 bg-slate-50 dark:bg-slate-700/50 rounded-xl border border-slate-200 dark:border-slate-700">
                            <div>
                                <p className="font-bold text-slate-800 dark:text-white">Authenticator App</p>
                                <p className="text-xs text-slate-500 dark:text-slate-400">Use Google Authenticator or Authy</p>
                            </div>
                            <button 
                                onClick={handleToggle2FA}
                                className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors focus:outline-none ${is2FAEnabled ? 'bg-emerald-600' : 'bg-slate-300 dark:bg-slate-600'}`}
                            >
                                <span className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${is2FAEnabled ? 'translate-x-6' : 'translate-x-1'}`} />
                            </button>
                        </div>
                        
                        {is2FAEnabled && (
                            <div className="text-center space-y-4 animate-in fade-in slide-in-from-top-2">
                                <div className="bg-white p-4 inline-block rounded-xl border border-slate-200">
                                    <QrCode size={120} className="text-slate-900"/>
                                </div>
                                <div>
                                    <p className="text-sm font-medium text-slate-700 dark:text-slate-300">Scan this QR code</p>
                                    <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">Or enter code manually: <span className="font-mono bg-slate-100 dark:bg-slate-700 px-1 py-0.5 rounded">K2J5 N9M1 P4X8</span></p>
                                </div>
                                <input type="text" placeholder="Enter 6-digit verification code" className="w-full p-2.5 border border-slate-300 dark:border-slate-600 dark:bg-slate-700 dark:text-white rounded-lg text-center tracking-widest" />
                                <button onClick={() => { setIsTwoFactorOpen(false); }} className="w-full py-2 bg-emerald-600 text-white rounded-lg font-medium">Verify & Enable</button>
                            </div>
                        )}

                        {!is2FAEnabled && (
                            <p className="text-sm text-slate-500 dark:text-slate-400 text-center px-4">
                                Enable 2FA to add an extra layer of security to your account. You will need a mobile device.
                            </p>
                        )}
                    </div>
                </div>
            </div>
        )}

        {/* Security Logs Modal */}
        {isSecurityLogOpen && (
             <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-sm">
                <div className="bg-white dark:bg-slate-800 rounded-xl shadow-xl w-full max-w-2xl max-h-[80vh] overflow-y-auto transition-colors animate-in fade-in zoom-in-95 duration-200">
                    <div className="p-6 border-b border-slate-100 dark:border-slate-700 flex justify-between items-center sticky top-0 bg-white dark:bg-slate-800 z-10">
                        <h3 className="text-lg font-bold text-slate-800 dark:text-white flex items-center gap-2">
                             <Shield size={18} className="text-emerald-500" /> Recent Security Activity
                        </h3>
                        <button onClick={() => setIsSecurityLogOpen(false)} className="text-slate-400 hover:text-slate-600 dark:hover:text-slate-200"><X size={20}/></button>
                    </div>
                    <div className="p-0">
                         <table className="w-full text-sm text-left">
                            <thead className="bg-slate-50 dark:bg-slate-900 text-slate-500 dark:text-slate-400 font-semibold border-b dark:border-slate-700">
                                <tr>
                                    <th className="px-6 py-3">Action</th>
                                    <th className="px-6 py-3">Location & IP</th>
                                    <th className="px-6 py-3">Device</th>
                                    <th className="px-6 py-3">Date</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-slate-100 dark:divide-slate-700">
                                {securityLogs.map(log => (
                                    <tr key={log.id} className="hover:bg-slate-50 dark:hover:bg-slate-700/50">
                                        <td className="px-6 py-4">
                                            <div className="flex items-center gap-2">
                                                <Activity size={14} className={log.action.includes('Failed') ? 'text-red-500' : 'text-emerald-500'} />
                                                <span className={`font-medium ${log.action.includes('Failed') ? 'text-red-600 dark:text-red-400' : 'text-slate-700 dark:text-slate-300'}`}>{log.action}</span>
                                            </div>
                                        </td>
                                        <td className="px-6 py-4 text-slate-600 dark:text-slate-400">
                                            <div className="flex flex-col">
                                                <span>{log.location}</span>
                                                <span className="text-xs opacity-70">{log.ip}</span>
                                            </div>
                                        </td>
                                        <td className="px-6 py-4 text-slate-600 dark:text-slate-400">{log.device}</td>
                                        <td className="px-6 py-4 text-slate-500 dark:text-slate-500 text-xs">{log.date}</td>
                                    </tr>
                                ))}
                            </tbody>
                         </table>
                         <div className="p-4 text-center border-t border-slate-100 dark:border-slate-700 bg-slate-50 dark:bg-slate-900/30">
                             <button className="text-emerald-600 dark:text-emerald-400 text-sm font-medium hover:underline">View Full Logs</button>
                         </div>
                    </div>
                </div>
            </div>
        )}

      </main>
    </div>
  );
};

export default App;
