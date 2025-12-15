
import React, { useState, useEffect } from 'react';
import { ShieldCheck, Lock, User, Loader, Eye, EyeOff, ArrowRight, CheckCircle } from 'lucide-react';
import { Employee } from '../types';

interface LoginProps {
  employees: Employee[];
  onLogin: (user: Employee) => void;
}

export const Login: React.FC<LoginProps> = ({ employees, onLogin }) => {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [rememberMe, setRememberMe] = useState(false);
  const [isForgotPasswordOpen, setIsForgotPasswordOpen] = useState(false);
  const [resetEmail, setResetEmail] = useState('');
  const [resetStatus, setResetStatus] = useState<'idle' | 'sending' | 'sent'>('idle');
  const [mounted, setMounted] = useState(false);
  const [sloganIndex, setSloganIndex] = useState(0);

  const slogans = [
    "Sign in to your employee portal",
    "Secure & Modern Payroll System",
    "AI-Powered HR Solutions",
    "Seamless Attendance Tracking"
  ];

  // Trigger entrance animations and cycle slogans
  useEffect(() => {
    setMounted(true);
    
    const interval = setInterval(() => {
      setSloganIndex((prev) => (prev + 1) % slogans.length);
    }, 3000);
    
    return () => clearInterval(interval);
  }, []);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setIsLoading(true);

    setTimeout(() => {
      const user = employees.find(
        u => u.username.toLowerCase() === username.toLowerCase() && (u.password === password)
      );

      if (user) {
        onLogin(user);
      } else {
        setError('Invalid username or password');
        setIsLoading(false);
      }
    }, 1500);
  };

  const handleForgotPassword = (e: React.FormEvent) => {
      e.preventDefault();
      setResetStatus('sending');
      setTimeout(() => {
          setResetStatus('sent');
      }, 1500);
  }

  // Custom Geometric Logo Component - Updated to match 3-part green geometric shape
  const AFPMBAILogo = () => (
    <svg viewBox="0 0 100 100" fill="currentColor" className="w-20 h-20 text-emerald-600 drop-shadow-sm">
      {/* Center Piece: Pointed top, flat bottom */}
      <path d="M50 0 L62 25 L62 100 L38 100 L38 25 Z" />
      {/* Left Piece: Angled top, angled bottom */}
      <path d="M36 25 L0 45 L0 80 L36 100 Z" />
      {/* Right Piece: Angled top, angled bottom */}
      <path d="M64 25 L100 45 L100 80 L64 100 Z" />
    </svg>
  );

  return (
    <div className="min-h-screen w-full flex items-center justify-center bg-slate-900 font-sans relative overflow-hidden">
      
      {/* Background Ambience */}
      <div className={`absolute inset-0 transition-opacity duration-[2000ms] ${mounted ? 'opacity-100' : 'opacity-0'}`}>
          <div className="absolute inset-0 bg-[url('https://images.unsplash.com/photo-1486406146926-c627a92ad1ab?ixlib=rb-4.0.3&auto=format&fit=crop&w=2070&q=80')] bg-cover bg-center opacity-10 mix-blend-overlay"></div>
          <div className="absolute inset-0 bg-gradient-to-br from-emerald-950 via-slate-900 to-slate-950"></div>
          
          {/* Animated Orbs */}
          <div className="absolute top-[-10%] left-[-10%] w-[500px] h-[500px] bg-emerald-600/20 rounded-full blur-[100px] animate-pulse"></div>
          <div className="absolute bottom-[-10%] right-[-10%] w-[500px] h-[500px] bg-teal-600/10 rounded-full blur-[100px] animate-pulse delay-1000"></div>
      </div>

      {/* Centered Card */}
      <div className={`relative z-10 w-full max-w-[400px] mx-4 transition-all duration-1000 transform ${mounted ? 'translate-y-0 opacity-100' : 'translate-y-8 opacity-0'}`}>
          
          <div className="bg-white/95 dark:bg-slate-900/80 backdrop-blur-xl rounded-2xl shadow-2xl border border-white/10 dark:border-slate-700 p-6 md:p-8">
              
              {/* Header - Logo Background Removed */}
              <div className="text-center mb-6">
                  <div className="flex justify-center mb-4">
                     <AFPMBAILogo />
                  </div>
                  <h1 className="text-2xl font-bold text-slate-800 dark:text-white tracking-tight mb-1">AFPMBAI</h1>
                  <div className="h-5 relative w-full flex justify-center overflow-hidden">
                    <p 
                        key={sloganIndex} 
                        className="text-slate-500 dark:text-slate-400 text-xs animate-in fade-in slide-in-from-bottom-2 duration-500 absolute w-full text-center"
                    >
                        {slogans[sloganIndex]}
                    </p>
                  </div>
              </div>

              {/* Form */}
              <form onSubmit={handleSubmit} className="space-y-4">
                <div className="space-y-4">
                    {/* Username Input */}
                    <div className="relative group">
                        <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none z-10">
                            <User className="h-5 w-5 text-slate-400 group-focus-within:text-emerald-600 transition-colors duration-300" />
                        </div>
                        <input
                            id="username"
                            type="text"
                            value={username}
                            onChange={(e) => setUsername(e.target.value)}
                            className="block w-full pl-10 pr-4 pt-5 pb-2 bg-slate-50 dark:bg-slate-950/50 border border-slate-200 dark:border-slate-700 rounded-lg text-slate-900 dark:text-white placeholder-transparent focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 transition-all duration-300 peer text-sm"
                            placeholder="Username"
                            required
                        />
                        <label 
                            htmlFor="username"
                            className="absolute left-10 top-1.5 text-[10px] font-semibold text-slate-500 dark:text-slate-400 transition-all duration-300 peer-placeholder-shown:text-sm peer-placeholder-shown:top-3.5 peer-placeholder-shown:text-slate-400 peer-focus:top-1.5 peer-focus:text-[10px] peer-focus:text-emerald-600 dark:peer-focus:text-emerald-400"
                        >
                            Username or ID
                        </label>
                    </div>

                    {/* Password Input */}
                    <div className="relative group">
                        <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none z-10">
                            <Lock className="h-5 w-5 text-slate-400 group-focus-within:text-emerald-600 transition-colors duration-300" />
                        </div>
                        <input
                            id="password"
                            type={showPassword ? "text" : "password"}
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                            className="block w-full pl-10 pr-10 pt-5 pb-2 bg-slate-50 dark:bg-slate-950/50 border border-slate-200 dark:border-slate-700 rounded-lg text-slate-900 dark:text-white placeholder-transparent focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 transition-all duration-300 peer text-sm"
                            placeholder="Password"
                            required
                        />
                         <label 
                            htmlFor="password"
                            className="absolute left-10 top-1.5 text-[10px] font-semibold text-slate-500 dark:text-slate-400 transition-all duration-300 peer-placeholder-shown:text-sm peer-placeholder-shown:top-3.5 peer-placeholder-shown:text-slate-400 peer-focus:top-1.5 peer-focus:text-[10px] peer-focus:text-emerald-600 dark:peer-focus:text-emerald-400"
                        >
                            Password
                        </label>
                        <button
                            type="button"
                            onClick={() => setShowPassword(!showPassword)}
                            className="absolute inset-y-0 right-0 pr-3 flex items-center text-slate-400 hover:text-emerald-600 dark:hover:text-emerald-400 transition-colors duration-200"
                        >
                            {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                        </button>
                    </div>
                </div>

                <div className="flex items-center justify-between">
                    <label className="flex items-center cursor-pointer group select-none">
                        <div className="relative flex items-center">
                            <input
                                id="remember-me"
                                name="remember-me"
                                type="checkbox"
                                checked={rememberMe}
                                onChange={(e) => setRememberMe(e.target.checked)}
                                className="peer h-3.5 w-3.5 cursor-pointer appearance-none rounded border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-800 checked:border-emerald-500 checked:bg-emerald-500 transition-all duration-200"
                            />
                            <CheckCircle className="absolute left-0 top-0 h-3.5 w-3.5 text-white opacity-0 peer-checked:opacity-100 pointer-events-none transform scale-50 peer-checked:scale-100 transition-all duration-200" size={10} />
                        </div>
                        <span className="ml-2 block text-xs text-slate-600 dark:text-slate-400 group-hover:text-emerald-600 dark:group-hover:text-emerald-400 transition-colors">Remember me</span>
                    </label>

                    <button 
                        type="button" 
                        onClick={() => setIsForgotPasswordOpen(true)}
                        className="text-xs font-semibold text-emerald-600 hover:text-emerald-700 dark:text-emerald-400 dark:hover:text-emerald-300 transition-colors"
                    >
                        Forgot password?
                    </button>
                </div>

                {/* Error Message Animation */}
                {error && (
                    <div className="animate-pulse p-3 bg-red-50 dark:bg-red-900/20 border border-red-100 dark:border-red-800 text-red-600 dark:text-red-400 text-xs rounded-lg flex items-center gap-2">
                        <div className="w-1.5 h-1.5 bg-red-500 rounded-full"></div> 
                        {error}
                    </div>
                )}

                <button
                    type="submit"
                    disabled={isLoading}
                    className="w-full relative overflow-hidden group flex justify-center items-center gap-2 py-3 px-4 border border-transparent rounded-xl shadow-lg shadow-emerald-600/20 text-sm font-bold text-white bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-emerald-500 transition-all duration-300 transform active:scale-[0.99] disabled:opacity-70 disabled:cursor-not-allowed disabled:transform-none"
                >
                    <span className="absolute inset-0 w-full h-full bg-gradient-to-r from-transparent via-white/10 to-transparent -translate-x-full group-hover:translate-x-full transition-transform duration-1000"></span>
                    {isLoading ? (
                        <Loader className="animate-spin w-5 h-5" />
                    ) : (
                        <>
                            Sign In <ArrowRight size={18} className="group-hover:translate-x-1 transition-transform" />
                        </>
                    )}
                </button>
              </form>

              <div className="mt-6 pt-6 border-t border-slate-100 dark:border-slate-800 text-center">
                  <p className="text-[10px] text-slate-400 dark:text-slate-500">
                    &copy; {new Date().getFullYear()} AFPMBAI. System v2.6.0
                  </p>
              </div>

          </div>
          
          <div className="text-center mt-6">
               <p className="text-[10px] text-slate-500 dark:text-slate-500 flex items-center justify-center gap-2 opacity-70">
                   <ShieldCheck size={12} /> 256-bit SSL Encrypted Connection
               </p>
          </div>
      </div>
      
      {/* Forgot Password Modal (Compact) */}
      {isForgotPasswordOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-md transition-opacity duration-300">
            <div className="bg-white dark:bg-slate-800 rounded-2xl shadow-2xl w-full max-w-sm p-6 animate-in fade-in zoom-in-95 slide-in-from-bottom-4 duration-300 border border-slate-100 dark:border-slate-700">
                  {resetStatus === 'sent' ? (
                      <div className="text-center py-4">
                          <div className="mx-auto flex items-center justify-center h-16 w-16 rounded-full bg-emerald-100 dark:bg-emerald-900/30 mb-4 animate-bounce">
                              <CheckCircle className="h-8 w-8 text-emerald-600 dark:text-emerald-400" />
                          </div>
                          <h3 className="text-xl font-bold text-slate-900 dark:text-white mb-2">Check your email</h3>
                          <p className="text-sm text-slate-500 dark:text-slate-400 mb-6 leading-relaxed">
                              We've sent a secure password reset link to <br/>
                              <span className="font-bold text-slate-800 dark:text-slate-200 bg-slate-100 dark:bg-slate-700 px-2 py-1 rounded mt-1 inline-block">{resetEmail}</span>
                          </p>
                          <button 
                             onClick={() => { setIsForgotPasswordOpen(false); setResetStatus('idle'); setResetEmail(''); }}
                             className="w-full py-3 bg-emerald-600 text-white rounded-xl font-bold hover:bg-emerald-700 transition shadow-lg shadow-emerald-500/20 text-sm"
                          >
                              Return to Login
                          </button>
                      </div>
                  ) : (
                      <>
                        <div className="flex justify-between items-start mb-4">
                            <div>
                                <h3 className="text-xl font-bold text-slate-900 dark:text-white">Reset Password</h3>
                                <p className="text-slate-500 dark:text-slate-400 text-xs mt-1">
                                    Recover access to your account.
                                </p>
                            </div>
                            <button 
                                onClick={() => setIsForgotPasswordOpen(false)} 
                                className="text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 bg-slate-50 dark:bg-slate-700 p-1.5 rounded-full transition-colors hover:rotate-90 duration-200"
                            >
                                <span className="sr-only">Close</span>
                                <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" /></svg>
                            </button>
                        </div>
                        
                        <form onSubmit={handleForgotPassword} className="space-y-4">
                            <div className="bg-blue-50 dark:bg-blue-900/20 p-3 rounded-lg flex items-start gap-3 border border-blue-100 dark:border-blue-800/50">
                                <div className="mt-0.5"><ShieldCheck size={16} className="text-blue-600 dark:text-blue-400"/></div>
                                <p className="text-[10px] text-blue-700 dark:text-blue-300 leading-relaxed">
                                    Enter your registered email address. We will send you a one-time link to create a new password.
                                </p>
                            </div>

                            <div className="relative group">
                                <input 
                                    id="reset-email"
                                    type="email" 
                                    required
                                    value={resetEmail}
                                    onChange={(e) => setResetEmail(e.target.value)}
                                    className="block w-full px-4 pt-5 pb-2 border border-slate-300 dark:border-slate-600 dark:bg-slate-700 dark:text-white rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 outline-none transition-all peer text-sm"
                                    placeholder="email"
                                />
                                <label 
                                    htmlFor="reset-email"
                                    className="absolute left-4 top-1.5 text-[10px] font-semibold text-slate-500 dark:text-slate-400 transition-all peer-placeholder-shown:text-sm peer-placeholder-shown:top-3.5 peer-placeholder-shown:text-slate-400 peer-focus:top-1.5 peer-focus:text-[10px] peer-focus:text-emerald-600 dark:peer-focus:text-emerald-400"
                                >
                                    Email Address
                                </label>
                            </div>

                            <div className="flex gap-3 pt-2">
                                <button 
                                    type="button"
                                    onClick={() => setIsForgotPasswordOpen(false)}
                                    className="flex-1 py-3 text-slate-700 dark:text-slate-300 font-bold hover:bg-slate-50 dark:hover:bg-slate-700 rounded-xl transition border border-slate-200 dark:border-slate-600 text-sm"
                                >
                                    Cancel
                                </button>
                                <button 
                                    type="submit"
                                    disabled={resetStatus === 'sending'}
                                    className="flex-1 py-3 bg-emerald-600 text-white font-bold hover:bg-emerald-700 rounded-xl transition shadow-lg shadow-emerald-500/20 flex items-center justify-center gap-2 text-sm"
                                >
                                    {resetStatus === 'sending' ? <Loader className="animate-spin w-4 h-4"/> : 'Send Link'}
                                </button>
                            </div>
                        </form>
                      </>
                  )}
            </div>
        </div>
      )}
    </div>
  );
};
    