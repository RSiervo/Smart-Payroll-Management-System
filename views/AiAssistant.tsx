import React, { useState, useEffect, useRef } from 'react';
import { Send, Bot, User, Sparkles, AlertTriangle, X, Maximize2 } from 'lucide-react';
import { getGeminiChatResponse, analyzeAnomalies, forecastPayrollCost } from '../services/geminiService';
import { ChatMessage, Employee, Role, PayrollRecord } from '../types';
import { MOCK_EMPLOYEES, MOCK_ATTENDANCE } from '../constants';

interface AiAssistantProps {
  isOpen: boolean;
  onClose: () => void;
  currentUser: Employee;
  payrollHistory: PayrollRecord[];
}

export const AiAssistant: React.FC<AiAssistantProps> = ({ isOpen, onClose, currentUser, payrollHistory }) => {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [anomalyAnalysis, setAnomalyAnalysis] = useState<string | null>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  // Initialize greeting based on role
  useEffect(() => {
    if (messages.length === 0) {
        const greeting = currentUser.role === Role.ADMIN || currentUser.role === Role.MANAGER
            ? `Hello ${currentUser.firstName}! I am AFPMB AI, your Admin Assistant. I can help with payroll forecasting, workforce analytics, and anomaly detection.`
            : `Hi ${currentUser.firstName}! I'm your Personal HR Assistant. Ask me about your attendance, payslips, or leave credits.`;
        
        setMessages([{
            id: 'init',
            role: 'assistant',
            content: greeting,
            timestamp: new Date()
        }]);
    }
  }, [currentUser]);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages, isOpen]); // Scroll when opened too

  const handleSend = async () => {
    if (!input.trim()) return;

    const userMsg: ChatMessage = {
      id: Date.now().toString(),
      role: 'user',
      content: input,
      timestamp: new Date()
    };

    setMessages(prev => [...prev, userMsg]);
    setInput('');
    setIsLoading(true);

    try {
      // Filter context based on Role
      const isAdmin = currentUser.role === Role.ADMIN || currentUser.role === Role.MANAGER;
      
      const contextEmployees = isAdmin 
        ? MOCK_EMPLOYEES 
        : [currentUser];
      
      const contextPayroll = isAdmin 
        ? payrollHistory 
        : payrollHistory.filter(p => p.employeeId === currentUser.id);

      const contextAttendance = isAdmin
        ? MOCK_ATTENDANCE
        : MOCK_ATTENDANCE.filter(a => a.employeeId === currentUser.id);

      const responseText = await getGeminiChatResponse(input, {
        employees: contextEmployees,
        payroll: contextPayroll,
        attendance: contextAttendance
      }, currentUser);

      const botMsg: ChatMessage = {
        id: (Date.now() + 1).toString(),
        role: 'assistant',
        content: responseText,
        timestamp: new Date()
      };
      setMessages(prev => [...prev, botMsg]);
    } catch (error) {
      // Error handled silently
    } finally {
      setIsLoading(false);
    }
  };

  const runAnomalyDetection = async () => {
    setIsLoading(true);
    const result = await analyzeAnomalies(MOCK_ATTENDANCE);
    setAnomalyAnalysis(result);
    setIsLoading(false);
  };

  const isAdmin = currentUser.role === Role.ADMIN || currentUser.role === Role.MANAGER;

  // Render nothing if closed, or use CSS visibility/transform
  // Using transform for smooth slide animation
  return (
    <>
      {/* Backdrop */}
      <div 
        className={`fixed inset-0 bg-slate-900/50 backdrop-blur-sm z-40 transition-opacity duration-300 ${isOpen ? 'opacity-100' : 'opacity-0 pointer-events-none'}`}
        onClick={onClose}
      />

      {/* Drawer */}
      <div className={`fixed right-0 top-0 h-full w-full md:w-[450px] bg-white dark:bg-slate-800 shadow-2xl z-50 transform transition-transform duration-300 ease-in-out border-l border-slate-200 dark:border-slate-700 flex flex-col ${isOpen ? 'translate-x-0' : 'translate-x-full'}`}>
        
        {/* Header */}
        <div className="p-4 border-b border-slate-100 dark:border-slate-700 flex justify-between items-center bg-gradient-to-r from-emerald-600 to-teal-600 text-white">
          <div className="flex items-center gap-2">
            <div className="bg-white/20 p-1.5 rounded-lg">
               <Sparkles className="text-white w-5 h-5" />
            </div>
            <div>
               <h3 className="font-bold text-lg leading-tight">AFPMB AI</h3>
               <p className="text-xs text-emerald-100">
                 {isAdmin ? 'Admin Intelligence' : 'Personal Assistant'}
               </p>
            </div>
          </div>
          <button onClick={onClose} className="p-2 hover:bg-white/10 rounded-full transition">
            <X size={20} />
          </button>
        </div>

        {/* Content */}
        <div className="flex-1 overflow-y-auto p-4 space-y-4 bg-slate-50 dark:bg-slate-900/50">
           
           {/* Quick Actions if empty */}
           {messages.length === 1 && isAdmin && (
              <div className="grid grid-cols-2 gap-2 mb-4">
                 <button onClick={runAnomalyDetection} className="p-3 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-left hover:shadow-md transition text-xs">
                    <span className="flex items-center gap-2 font-bold text-slate-700 dark:text-slate-200 mb-1"><AlertTriangle size={14} className="text-amber-500"/> Scan Anomalies</span>
                    Check logs for errors
                 </button>
                 <button onClick={() => setInput("Forecast payroll costs")} className="p-3 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-left hover:shadow-md transition text-xs">
                    <span className="flex items-center gap-2 font-bold text-slate-700 dark:text-slate-200 mb-1"><Maximize2 size={14} className="text-emerald-500"/> Forecast</span>
                    Predict next costs
                 </button>
              </div>
           )}

           {messages.length === 1 && !isAdmin && (
               <div className="grid grid-cols-2 gap-2 mb-4">
                    <button onClick={() => setInput("Was I late this week?")} className="p-3 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-left hover:shadow-md transition text-xs">
                        <span className="flex items-center gap-2 font-bold text-slate-700 dark:text-slate-200 mb-1"><Bot size={14} className="text-emerald-500"/> Check Attendance</span>
                        "Was I late this week?"
                    </button>
                    <button onClick={() => setInput("How much is my net pay?")} className="p-3 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-left hover:shadow-md transition text-xs">
                        <span className="flex items-center gap-2 font-bold text-slate-700 dark:text-slate-200 mb-1"><Bot size={14} className="text-emerald-500"/> Check Payslip</span>
                        "How much is my net pay?"
                    </button>
               </div>
           )}

           {messages.map((msg) => (
            <div key={msg.id} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
              <div className={`flex max-w-[85%] gap-2 ${msg.role === 'user' ? 'flex-row-reverse' : 'flex-row'}`}>
                <div className={`w-6 h-6 rounded-full flex items-center justify-center flex-shrink-0 mt-1 ${msg.role === 'user' ? 'bg-emerald-600' : 'bg-gradient-to-br from-emerald-500 to-teal-600'}`}>
                  {msg.role === 'user' ? <User size={12} className="text-white" /> : <Bot size={12} className="text-white" />}
                </div>
                <div className={`p-3 rounded-2xl text-sm leading-relaxed whitespace-pre-wrap shadow-sm ${
                  msg.role === 'user' 
                    ? 'bg-emerald-600 text-white rounded-tr-none' 
                    : 'bg-white dark:bg-slate-700 border border-slate-100 dark:border-slate-600 text-slate-700 dark:text-slate-200 rounded-tl-none'
                }`}>
                  {msg.content}
                </div>
              </div>
            </div>
          ))}

          {anomalyAnalysis && (
            <div className="bg-amber-50 dark:bg-amber-900/20 border border-amber-200 dark:border-amber-800 rounded-xl p-3 text-sm animate-fade-in">
                <div className="flex justify-between items-start mb-2">
                    <strong className="text-amber-800 dark:text-amber-400">Analysis Result</strong>
                    <button onClick={() => setAnomalyAnalysis(null)} className="text-amber-500 hover:text-amber-700"><X size={14}/></button>
                </div>
                <div className="text-slate-700 dark:text-slate-300 whitespace-pre-wrap text-xs">
                    {anomalyAnalysis}
                </div>
            </div>
          )}

          {isLoading && (
             <div className="flex justify-start">
               <div className="flex gap-2 bg-white dark:bg-slate-700 p-3 rounded-2xl rounded-tl-none border border-slate-100 dark:border-slate-600 shadow-sm items-center ml-8">
                  <div className="w-1.5 h-1.5 bg-emerald-500 rounded-full animate-bounce"></div>
                  <div className="w-1.5 h-1.5 bg-emerald-500 rounded-full animate-bounce delay-100"></div>
                  <div className="w-1.5 h-1.5 bg-emerald-500 rounded-full animate-bounce delay-200"></div>
               </div>
             </div>
          )}
          <div ref={messagesEndRef} />
        </div>

        {/* Input */}
        <div className="p-4 bg-white dark:bg-slate-800 border-t border-slate-100 dark:border-slate-700">
          <div className="flex gap-2">
            <input 
              type="text" 
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && handleSend()}
              placeholder={isAdmin ? "Ask for analytics..." : "Ask about your records..."}
              className="flex-1 border border-slate-300 dark:border-slate-600 dark:bg-slate-700 dark:text-white rounded-lg px-4 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500"
              disabled={isLoading}
            />
            <button 
              onClick={handleSend}
              disabled={isLoading}
              className="bg-emerald-600 text-white p-2 rounded-lg hover:bg-emerald-700 disabled:opacity-50 transition"
            >
              <Send size={18} />
            </button>
          </div>
        </div>
      </div>
    </>
  );
};