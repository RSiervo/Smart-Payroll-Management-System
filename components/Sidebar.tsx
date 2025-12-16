
import React from 'react';
import { 
  LayoutDashboard, Users, Clock, Banknote, FileText, 
  LogOut, ShieldCheck, Moon, Sun, UserCircle, Inbox, Files, X, FileClock
} from 'lucide-react';
import { Role } from '../types';

interface SidebarProps {
  currentRole: Role;
  activeView: string;
  onNavigate: (view: string) => void;
  onLogout: () => void;
  darkMode?: boolean;
  toggleTheme?: () => void;
  pendingRequestsCount?: number;
  isOpen?: boolean;
  onClose?: () => void;
}

interface SidebarLink {
  id: string;
  label: string;
  icon: any;
  badge?: number;
}

export const Sidebar: React.FC<SidebarProps> = ({ 
  currentRole, activeView, onNavigate, onLogout, darkMode, toggleTheme, pendingRequestsCount = 0, isOpen = false, onClose
}) => {
  
  // Admin Navigation
  const adminLinks: SidebarLink[] = [
    { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { id: 'approvals', label: 'Approvals', icon: Inbox, badge: pendingRequestsCount > 0 ? pendingRequestsCount : undefined },
    { id: 'employees', label: 'Employees', icon: Users },
    { id: 'attendance', label: 'Time & Attendance', icon: Clock },
    { id: 'payroll', label: 'Payroll', icon: Banknote },
    { id: 'reports', label: 'Reports', icon: FileText },
  ];

  // Employee Navigation
  const employeeLinks: SidebarLink[] = [
    { id: 'portal-dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { id: 'portal-attendance', label: 'My Logs', icon: Clock },
    { id: 'portal-requests', label: 'My Requests', icon: FileClock },
    { id: 'portal-payslips', label: 'My Payslips', icon: Banknote },
    { id: 'portal-forms', label: 'Forms', icon: Files },
  ];

  const links = currentRole === Role.ADMIN ? adminLinks : employeeLinks;

  const handleNavigate = (id: string) => {
    onNavigate(id);
    if (onClose) onClose();
  };

  return (
    <>
      {/* Mobile Backdrop */}
      {isOpen && (
        <div 
          className="fixed inset-0 bg-slate-900/50 backdrop-blur-sm z-40 md:hidden"
          onClick={onClose}
        />
      )}

      <aside className={`
        fixed inset-y-0 left-0 z-50 w-64 bg-emerald-900 dark:bg-slate-900 border-r dark:border-slate-800 text-white flex flex-col h-screen shadow-xl transition-transform duration-300 ease-in-out
        ${isOpen ? 'translate-x-0' : '-translate-x-full'} md:translate-x-0
      `}>
        <div className="p-6 border-b border-emerald-800 dark:border-slate-800 flex items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="bg-white p-1.5 rounded-lg shadow-lg shadow-emerald-900/50 h-10 w-10 flex items-center justify-center">
                <svg viewBox="0 0 100 100" fill="currentColor" className="w-full h-full text-emerald-600">
                    <path d="M50 0 L62 25 L62 100 L38 100 L38 25 Z" />
                    <path d="M36 25 L0 45 L0 80 L36 100 Z" />
                    <path d="M64 25 L100 45 L100 80 L64 100 Z" />
                </svg>
            </div>
            <div>
              <h1 className="text-lg font-bold tracking-tight">AFPMBAI</h1>
              <p className="text-xs text-emerald-300 dark:text-slate-400">Payroll System</p>
            </div>
          </div>
          {/* Close button for mobile */}
          <button onClick={onClose} className="md:hidden text-emerald-300 hover:text-white transition-colors">
            <X size={24} />
          </button>
        </div>

        <nav className="flex-1 py-6 px-3 space-y-1 overflow-y-auto scrollbar-thin scrollbar-thumb-emerald-700">
          {links.map((link) => {
            const Icon = link.icon;
            const isActive = activeView === link.id;
            return (
              <button
                key={link.id}
                onClick={() => handleNavigate(link.id)}
                className={`w-full flex items-center justify-between px-4 py-3 rounded-lg text-sm font-medium transition-colors ${
                  isActive 
                    ? 'bg-emerald-700 dark:bg-slate-800 text-white shadow-md' 
                    : 'text-emerald-200 dark:text-slate-400 hover:bg-emerald-800 dark:hover:bg-slate-800 hover:text-white'
                }`}
              >
                <div className="flex items-center gap-3">
                  <Icon size={20} />
                  {link.label}
                </div>
                {link.badge && (
                  <span className="bg-red-500 text-white text-[10px] font-bold px-2 py-0.5 rounded-full">
                    {link.badge}
                  </span>
                )}
              </button>
            );
          })}
        </nav>

        <div className="p-4 border-t border-emerald-800 dark:border-slate-800 bg-emerald-900 dark:bg-slate-900 space-y-2">
          <div className="px-4 mb-2 text-center">
              <span className="text-xs font-semibold text-emerald-300 dark:text-slate-500 bg-emerald-950 dark:bg-slate-950 px-2 py-1 rounded">
                {currentRole} VIEW
              </span>
          </div>
          
          {toggleTheme && (
            <button
              onClick={toggleTheme}
              className="flex items-center gap-3 px-4 py-2 w-full text-left text-emerald-200 dark:text-slate-400 hover:text-white hover:bg-emerald-800 dark:hover:bg-slate-800 rounded-lg transition-colors"
            >
              {darkMode ? <Sun size={20} /> : <Moon size={20} />}
              <span className="text-sm font-medium">{darkMode ? 'Light Mode' : 'Dark Mode'}</span>
            </button>
          )}

          <button
            onClick={onLogout}
            className="flex items-center gap-3 px-4 py-3 w-full text-left text-emerald-200 dark:text-slate-400 hover:text-white hover:bg-red-900/40 dark:hover:bg-red-900/20 rounded-lg transition-colors"
          >
            <LogOut size={20} />
            <span className="text-sm font-medium">Sign Out</span>
          </button>
        </div>
      </aside>
    </>
  );
};
