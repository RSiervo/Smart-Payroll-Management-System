
import React, { useMemo, useState } from 'react';
import { 
  AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, BarChart, Bar
} from 'recharts';
import { 
  Users, DollarSign, AlertCircle, Clock, Calendar, TrendingUp, 
  ChevronRight, CheckCircle, XCircle, Plus, FileText, Briefcase, Gift, Megaphone, Trash2, X
} from 'lucide-react';
import { MOCK_REQUESTS, MOCK_EMPLOYEES } from '../constants';
import { RequestStatus, Announcement, Employee } from '../types';

const salaryData = [
  { name: 'Jan', amount: 180000 },
  { name: 'Feb', amount: 195000 },
  { name: 'Mar', amount: 190000 },
  { name: 'Apr', amount: 210000 },
  { name: 'May', amount: 205000 },
  { name: 'Jun', amount: 230000 },
  { name: 'Jul', amount: 245000 },
];

const deptData = [
  { name: 'Eng', employees: 40, payroll: 85000 },
  { name: 'Sales', employees: 30, payroll: 65000 },
  { name: 'Mktg', employees: 20, payroll: 45000 },
  { name: 'HR', employees: 10, payroll: 25000 },
  { name: 'Ops', employees: 42, payroll: 70000 },
];

interface AdminDashboardProps {
    announcements?: Announcement[];
    onAddAnnouncement?: (announcement: Announcement) => void;
    onDeleteAnnouncement?: (id: string) => void;
    currentUser?: Employee;
}

export const AdminDashboard: React.FC<AdminDashboardProps> = ({ 
    announcements = [], 
    onAddAnnouncement, 
    onDeleteAnnouncement,
    currentUser
}) => {
  const [isAnnouncementModalOpen, setIsAnnouncementModalOpen] = useState(false);
  const [newTitle, setNewTitle] = useState('');
  const [newContent, setNewContent] = useState('');
  const [newType, setNewType] = useState<'General' | 'Urgent' | 'Event' | 'HR'>('General');

  // Helper for MM-DD-YYYY Date format
  const formatDate = (dateStr: string | Date) => {
      const d = new Date(dateStr);
      return d.toLocaleDateString('en-US', { year: 'numeric', month: '2-digit', day: '2-digit' }).replace(/\//g, '-');
  };

  // Derived State
  const pendingRequests = useMemo(() => 
    MOCK_REQUESTS.filter(r => r.status === RequestStatus.PENDING).slice(0, 5), 
  []);

  const pendingCount = MOCK_REQUESTS.filter(r => r.status === RequestStatus.PENDING).length;
  
  const upcomingEvents = useMemo(() => {
      const today = new Date();
      const currentMonth = today.getMonth() + 1;
      
      return MOCK_EMPLOYEES
        .filter(emp => {
            const birthMonth = parseInt(emp.birthDate.split('-')[1]);
            const joinMonth = parseInt(emp.joinDate.split('-')[1]);
            return birthMonth === currentMonth || joinMonth === currentMonth;
        })
        .map(emp => {
            const isBirthday = parseInt(emp.birthDate.split('-')[1]) === currentMonth;
            return {
                id: emp.id,
                name: `${emp.firstName} ${emp.lastName}`,
                type: isBirthday ? 'Birthday' : 'Work Anniversary',
                date: isBirthday ? emp.birthDate : emp.joinDate,
                avatar: emp.avatarUrl
            };
        })
        .sort((a, b) => new Date(a.date).getDate() - new Date(b.date).getDate())
        .slice(0, 3);
  }, []);

  const stats = [
    { label: 'Total Employees', value: MOCK_EMPLOYEES.length.toString(), subtext: '12 New this month', icon: Users, color: 'bg-blue-500', trend: '+8%' },
    { label: 'Payroll Cost', value: '₱245k', subtext: 'Projected for Oct 30', icon: DollarSign, color: 'bg-emerald-500', trend: '+12%' },
    { label: 'Pending Requests', value: pendingCount.toString(), subtext: 'Requires attention', icon: AlertCircle, color: 'bg-amber-500', trend: 'Urgent' },
    { label: 'Attendance Rate', value: '96.5%', subtext: 'Average this week', icon: Clock, color: 'bg-indigo-500', trend: '+2%' },
  ];

  const currentDate = new Date().toLocaleDateString('en-US', { weekday: 'long', year: 'numeric', month: '2-digit', day: '2-digit' }).replace(/\//g, '-');

  const handlePostAnnouncement = (e: React.FormEvent) => {
      e.preventDefault();
      if(onAddAnnouncement && currentUser) {
          const newAnnouncement: Announcement = {
              id: `ANN-${Date.now()}`,
              title: newTitle,
              content: newContent,
              date: new Date().toISOString().split('T')[0],
              type: newType,
              postedBy: `${currentUser.firstName} ${currentUser.lastName}`
          };
          onAddAnnouncement(newAnnouncement);
          setNewTitle('');
          setNewContent('');
          setNewType('General');
      }
  };

  return (
    <div className="space-y-6 animate-in fade-in duration-500">
      
      {/* Header */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-end gap-4">
          <div>
              <p className="text-sm font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wide mb-1">{currentDate}</p>
              <h1 className="text-3xl font-bold text-slate-800 dark:text-white">Welcome back, Admin</h1>
          </div>
          <div className="flex gap-2">
              <button className="flex items-center gap-2 bg-emerald-600 hover:bg-emerald-700 text-white px-4 py-2 rounded-lg font-medium shadow-sm transition">
                  <Plus size={18} /> Add Employee
              </button>
              <button className="flex items-center gap-2 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 px-4 py-2 rounded-lg font-medium hover:bg-slate-50 dark:hover:bg-slate-700 transition">
                  <FileText size={18} /> Generate Report
              </button>
          </div>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {stats.map((stat, index) => {
          const Icon = stat.icon;
          return (
            <div key={index} className="bg-white dark:bg-slate-800 p-5 rounded-xl shadow-sm border border-slate-200 dark:border-slate-700 hover:shadow-md transition-all group">
              <div className="flex justify-between items-start mb-4">
                  <div className={`p-3 rounded-xl ${stat.color} bg-opacity-10 dark:bg-opacity-20 text-${stat.color.split('-')[1]}-600 dark:text-${stat.color.split('-')[1]}-400 group-hover:scale-110 transition-transform`}>
                    <Icon size={22} className={stat.color.replace('bg-', 'text-')} />
                  </div>
                  <span className={`text-xs font-bold px-2 py-1 rounded-full ${
                      stat.trend === 'Urgent' 
                        ? 'bg-red-100 text-red-600 dark:bg-red-900/30 dark:text-red-400' 
                        : 'bg-emerald-100 text-emerald-600 dark:bg-emerald-900/30 dark:text-emerald-400'
                  }`}>
                      {stat.trend}
                  </span>
              </div>
              <h3 className="text-3xl font-bold text-slate-800 dark:text-white mb-1">{stat.value}</h3>
              <p className="text-sm font-medium text-slate-500 dark:text-slate-400">{stat.label}</p>
              <p className="text-xs text-slate-400 mt-2">{stat.subtext}</p>
            </div>
          );
        })}
      </div>

      {/* Main Content Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Left Column: Charts & Tables (2/3) */}
        <div className="lg:col-span-2 space-y-6">
            
            {/* Charts Row */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {/* Salary Trend */}
                <div className="bg-white dark:bg-slate-800 p-6 rounded-xl shadow-sm border border-slate-200 dark:border-slate-700 transition-colors">
                    <div className="flex justify-between items-center mb-6">
                        <h3 className="font-bold text-slate-800 dark:text-white flex items-center gap-2">
                            <TrendingUp size={18} className="text-emerald-500" /> Payroll Trend
                        </h3>
                        <select className="text-xs border-none bg-slate-50 dark:bg-slate-700 rounded-md px-2 py-1 text-slate-600 dark:text-slate-300 cursor-pointer focus:ring-0">
                            <option>Last 6 Months</option>
                            <option>YTD</option>
                        </select>
                    </div>
                    <div className="h-64">
                        <ResponsiveContainer width="100%" height="100%">
                        <AreaChart data={salaryData}>
                            <defs>
                            <linearGradient id="colorAmount" x1="0" y1="0" x2="0" y2="1">
                                <stop offset="5%" stopColor="#10b981" stopOpacity={0.2}/>
                                <stop offset="95%" stopColor="#10b981" stopOpacity={0}/>
                            </linearGradient>
                            </defs>
                            <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" className="dark:stroke-slate-700" />
                            <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{fill: '#94a3b8', fontSize: 11}} dy={10} />
                            <YAxis axisLine={false} tickLine={false} tick={{fill: '#94a3b8', fontSize: 11}} tickFormatter={(val) => `₱${val/1000}k`} />
                            <Tooltip 
                                contentStyle={{ backgroundColor: '#fff', borderRadius: '8px', border: '1px solid #e2e8f0', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }}
                                formatter={(value: number) => [`₱${value.toLocaleString()}`, 'Total']}
                            />
                            <Area type="monotone" dataKey="amount" stroke="#10b981" strokeWidth={2} fillOpacity={1} fill="url(#colorAmount)" />
                        </AreaChart>
                        </ResponsiveContainer>
                    </div>
                </div>

                {/* Dept Cost */}
                <div className="bg-white dark:bg-slate-800 p-6 rounded-xl shadow-sm border border-slate-200 dark:border-slate-700 transition-colors">
                    <div className="flex justify-between items-center mb-6">
                        <h3 className="font-bold text-slate-800 dark:text-white flex items-center gap-2">
                            <Briefcase size={18} className="text-blue-500" /> Dept. Cost
                        </h3>
                    </div>
                    <div className="h-64">
                        <ResponsiveContainer width="100%" height="100%">
                        <BarChart data={deptData} layout="vertical" margin={{ left: 0, right: 0 }}>
                            <CartesianGrid strokeDasharray="3 3" horizontal={true} vertical={false} stroke="#e2e8f0" className="dark:stroke-slate-700" />
                            <XAxis type="number" hide />
                            <YAxis dataKey="name" type="category" axisLine={false} tickLine={false} tick={{fill: '#64748b', fontSize: 12, fontWeight: 600}} width={40} />
                            <Tooltip 
                                cursor={{fill: 'transparent'}}
                                contentStyle={{ backgroundColor: '#fff', borderRadius: '8px', border: '1px solid #e2e8f0' }}
                                formatter={(value: number) => `₱${value.toLocaleString()}`}
                            />
                            <Bar dataKey="payroll" fill="#3b82f6" radius={[0, 4, 4, 0]} barSize={24} />
                        </BarChart>
                        </ResponsiveContainer>
                    </div>
                </div>
            </div>

            {/* Pending Requests Table */}
            <div className="bg-white dark:bg-slate-800 rounded-xl shadow-sm border border-slate-200 dark:border-slate-700 overflow-hidden transition-colors">
                <div className="p-5 border-b border-slate-100 dark:border-slate-700 flex justify-between items-center">
                    <h3 className="font-bold text-slate-800 dark:text-white flex items-center gap-2">
                        <AlertCircle size={18} className="text-amber-500" /> Pending Approvals
                    </h3>
                    <button className="text-xs font-bold text-emerald-600 hover:text-emerald-700 dark:text-emerald-400">View All</button>
                </div>
                <div className="overflow-x-auto">
                    <table className="w-full text-sm text-left">
                        <thead className="bg-slate-50 dark:bg-slate-900 text-slate-500 dark:text-slate-400 uppercase text-xs font-semibold">
                            <tr>
                                <th className="px-6 py-3">Employee</th>
                                <th className="px-6 py-3">Type</th>
                                <th className="px-6 py-3">Details</th>
                                <th className="px-6 py-3">Date Filed</th>
                                <th className="px-6 py-3 text-right">Actions</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100 dark:divide-slate-700">
                            {pendingRequests.length === 0 ? (
                                <tr>
                                    <td colSpan={5} className="px-6 py-8 text-center text-slate-500 dark:text-slate-400">
                                        No pending requests found.
                                    </td>
                                </tr>
                            ) : (
                                pendingRequests.map((req) => (
                                    <tr key={req.id} className="hover:bg-slate-50 dark:hover:bg-slate-700/50 transition-colors">
                                        <td className="px-6 py-3 font-medium text-slate-800 dark:text-white">
                                            {req.employeeName}
                                        </td>
                                        <td className="px-6 py-3">
                                            <span className="text-[10px] uppercase font-bold bg-slate-100 dark:bg-slate-700 px-2 py-1 rounded text-slate-600 dark:text-slate-300">
                                                {req.type}
                                            </span>
                                        </td>
                                        <td className="px-6 py-3 text-slate-600 dark:text-slate-300 truncate max-w-[150px]">
                                            {req.details.reason || req.details.leaveType || req.details.purpose}
                                        </td>
                                        <td className="px-6 py-3 text-slate-500 text-xs">
                                            {formatDate(req.dateFiled)}
                                        </td>
                                        <td className="px-6 py-3 text-right">
                                            <div className="flex items-center justify-end gap-2">
                                                <button className="p-1.5 text-emerald-600 hover:bg-emerald-50 dark:hover:bg-emerald-900/30 rounded transition" title="Approve">
                                                    <CheckCircle size={16} />
                                                </button>
                                                <button className="p-1.5 text-red-500 hover:bg-red-50 dark:hover:bg-red-900/30 rounded transition" title="Reject">
                                                    <XCircle size={16} />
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
        </div>

        {/* Right Column: Widgets (1/3) */}
        <div className="space-y-6">
            
            {/* Quick Actions Widget */}
            <div className="bg-white dark:bg-slate-800 rounded-xl shadow-sm border border-slate-200 dark:border-slate-700 p-5 transition-colors">
                <h3 className="font-bold text-slate-800 dark:text-white mb-4">Quick Actions</h3>
                <div className="grid grid-cols-2 gap-3">
                    <button className="p-3 bg-slate-50 dark:bg-slate-700 rounded-lg text-center hover:bg-emerald-50 dark:hover:bg-emerald-900/30 group transition">
                        <Plus size={20} className="mx-auto mb-2 text-slate-400 group-hover:text-emerald-500 transition-colors"/>
                        <span className="text-xs font-bold text-slate-600 dark:text-slate-300">New Hire</span>
                    </button>
                    <button className="p-3 bg-slate-50 dark:bg-slate-700 rounded-lg text-center hover:bg-emerald-50 dark:hover:bg-emerald-900/30 group transition">
                        <DollarSign size={20} className="mx-auto mb-2 text-slate-400 group-hover:text-emerald-500 transition-colors"/>
                        <span className="text-xs font-bold text-slate-600 dark:text-slate-300">Run Payroll</span>
                    </button>
                    <button 
                        onClick={() => setIsAnnouncementModalOpen(true)}
                        className="p-3 bg-slate-50 dark:bg-slate-700 rounded-lg text-center hover:bg-emerald-50 dark:hover:bg-emerald-900/30 group transition"
                    >
                        <Megaphone size={20} className="mx-auto mb-2 text-slate-400 group-hover:text-emerald-500 transition-colors"/>
                        <span className="text-xs font-bold text-slate-600 dark:text-slate-300">Post Announcement</span>
                    </button>
                    <button className="p-3 bg-slate-50 dark:bg-slate-700 rounded-lg text-center hover:bg-emerald-50 dark:hover:bg-emerald-900/30 group transition">
                        <Clock size={20} className="mx-auto mb-2 text-slate-400 group-hover:text-emerald-500 transition-colors"/>
                        <span className="text-xs font-bold text-slate-600 dark:text-slate-300">Attendance</span>
                    </button>
                </div>
            </div>

            {/* Upcoming Events */}
            <div className="bg-white dark:bg-slate-800 rounded-xl shadow-sm border border-slate-200 dark:border-slate-700 p-5 transition-colors">
                <h3 className="font-bold text-slate-800 dark:text-white mb-4 flex items-center gap-2">
                    <Calendar size={18} className="text-purple-500" /> Upcoming Events
                </h3>
                <div className="space-y-4">
                    {upcomingEvents.length > 0 ? upcomingEvents.map((event, idx) => (
                        <div key={idx} className="flex items-center gap-3">
                            <img src={event.avatar} alt={event.name} className="w-10 h-10 rounded-full bg-slate-200 object-cover" />
                            <div className="flex-1">
                                <p className="text-sm font-bold text-slate-800 dark:text-white">{event.name}</p>
                                <p className="text-xs text-slate-500 dark:text-slate-400 flex items-center gap-1">
                                    {event.type === 'Birthday' ? <Gift size={12} className="text-pink-500" /> : <Briefcase size={12} className="text-blue-500" />}
                                    {event.type} &bull; {formatDate(event.date).substring(0, 5)}
                                </p>
                            </div>
                        </div>
                    )) : (
                        <p className="text-sm text-slate-400 text-center py-4">No upcoming events this month.</p>
                    )}
                </div>
                <button className="w-full mt-4 py-2 text-xs font-bold text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-white transition flex items-center justify-center gap-1">
                    View Calendar <ChevronRight size={14} />
                </button>
            </div>

            {/* System Status Banner */}
            <div className="bg-gradient-to-br from-indigo-600 to-purple-700 rounded-xl p-5 text-white shadow-lg relative overflow-hidden">
                <div className="relative z-10">
                    <h3 className="font-bold text-lg mb-1">System Status</h3>
                    <p className="text-xs text-indigo-100 mb-3">All systems operational.</p>
                    <div className="flex items-center gap-2 text-xs font-mono bg-white/10 p-2 rounded-lg">
                        <div className="w-2 h-2 bg-emerald-400 rounded-full animate-pulse"></div>
                        Last Backup: 2h ago
                    </div>
                </div>
                <div className="absolute -right-4 -bottom-4 opacity-20">
                    <Briefcase size={80} />
                </div>
            </div>

        </div>
      </div>

      {/* Announcement Management Modal */}
      {isAnnouncementModalOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-sm">
              <div className="bg-white dark:bg-slate-800 rounded-xl shadow-xl w-full max-w-lg max-h-[85vh] flex flex-col transition-colors animate-in fade-in zoom-in-95 duration-200">
                  <div className="p-6 border-b border-slate-100 dark:border-slate-700 flex justify-between items-center">
                      <h3 className="text-xl font-bold text-slate-800 dark:text-white flex items-center gap-2">
                          <Megaphone size={20} className="text-emerald-500" /> Manage Announcements
                      </h3>
                      <button 
                          onClick={() => setIsAnnouncementModalOpen(false)}
                          className="text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 p-1 rounded-full"
                      >
                          <X size={20} />
                      </button>
                  </div>
                  
                  <div className="p-6 overflow-y-auto space-y-6">
                      
                      {/* Create New */}
                      <form onSubmit={handlePostAnnouncement} className="bg-slate-50 dark:bg-slate-700/30 p-4 rounded-xl border border-slate-100 dark:border-slate-700">
                          <h4 className="text-sm font-bold text-slate-800 dark:text-white mb-3">Post New Announcement</h4>
                          <div className="space-y-3">
                              <input 
                                  type="text" 
                                  placeholder="Title" 
                                  required
                                  value={newTitle}
                                  onChange={e => setNewTitle(e.target.value)}
                                  className="w-full p-2 text-sm border border-slate-200 dark:border-slate-600 rounded-lg dark:bg-slate-700 dark:text-white"
                              />
                              <textarea 
                                  placeholder="Announcement content..." 
                                  required
                                  rows={3}
                                  value={newContent}
                                  onChange={e => setNewContent(e.target.value)}
                                  className="w-full p-2 text-sm border border-slate-200 dark:border-slate-600 rounded-lg dark:bg-slate-700 dark:text-white"
                              />
                              <div className="flex gap-2">
                                  <select 
                                      value={newType}
                                      onChange={e => setNewType(e.target.value as any)}
                                      className="p-2 text-sm border border-slate-200 dark:border-slate-600 rounded-lg dark:bg-slate-700 dark:text-white"
                                  >
                                      <option value="General">General</option>
                                      <option value="Urgent">Urgent</option>
                                      <option value="Event">Event</option>
                                      <option value="HR">HR</option>
                                  </select>
                                  <button type="submit" className="flex-1 bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-bold rounded-lg transition">
                                      Post
                                  </button>
                              </div>
                          </div>
                      </form>

                      {/* List Existing */}
                      <div>
                          <h4 className="text-sm font-bold text-slate-800 dark:text-white mb-3">Active Announcements</h4>
                          {announcements.length === 0 ? (
                              <p className="text-sm text-slate-400 italic">No active announcements.</p>
                          ) : (
                              <div className="space-y-3">
                                  {announcements.map(ann => (
                                      <div key={ann.id} className="flex justify-between items-start p-3 bg-white dark:bg-slate-800 border border-slate-100 dark:border-slate-700 rounded-lg shadow-sm">
                                          <div>
                                              <p className="text-sm font-bold text-slate-800 dark:text-white flex items-center gap-2">
                                                  {ann.title}
                                                  <span className={`text-[10px] px-1.5 py-0.5 rounded uppercase ${
                                                      ann.type === 'Urgent' ? 'bg-red-100 text-red-700' : 'bg-slate-100 text-slate-600'
                                                  }`}>{ann.type}</span>
                                              </p>
                                              <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 line-clamp-1">{ann.content}</p>
                                              <p className="text-[10px] text-slate-400 mt-1">{formatDate(ann.date)} by {ann.postedBy}</p>
                                          </div>
                                          <button 
                                              onClick={() => onDeleteAnnouncement && onDeleteAnnouncement(ann.id)}
                                              className="text-slate-400 hover:text-red-500 p-1"
                                              title="Delete"
                                          >
                                              <Trash2 size={16} />
                                          </button>
                                      </div>
                                  ))}
                              </div>
                          )}
                      </div>
                  </div>
              </div>
          </div>
      )}
    </div>
  );
};
