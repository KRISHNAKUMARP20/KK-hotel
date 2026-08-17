import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import { INITIAL_USERS } from '../../data/mockData';
import { User as UserType } from '../../types';
import { X, ShieldCheck, User, Phone, Mail, Lock, Sparkles, MapPin, CheckCircle2, ArrowRight, Eye, EyeOff } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

export const AuthModal: React.FC = () => {
  const { isAuthModalOpen, setIsAuthModalOpen, loginUser, states, showToast, setCurrentView } = useApp();
  const [tab, setTab] = useState<'login' | 'register'>('login');
  const [authMethod, setAuthMethod] = useState<'mobile' | 'email'>('mobile');

  // Form states
  const [otpSent, setOtpSent] = useState(false);
  const [otpValue, setOtpValue] = useState('');
  const [emailForOtp, setEmailForOtp] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  // Register states
  const [regName, setRegName] = useState('');
  const [regEmail, setRegEmail] = useState('');
  const [regPhone, setRegPhone] = useState('');
  const [regState, setRegState] = useState('Tamil Nadu');
  const [regCity, setRegCity] = useState('Chennai');
  const [regIdType, setRegIdType] = useState('Aadhaar Card');

  // Admin Login states
  const [adminEmail, setAdminEmail] = useState('');
  const [adminPassword, setAdminPassword] = useState('');
  const [showAdminPassword, setShowAdminPassword] = useState(false);

  if (!isAuthModalOpen) return null;

  const handleAdminLoginSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const response = await fetch('/api/admin-login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username: adminEmail, password: adminPassword })
      });
      const data = await response.json();
      if (data.success) {
        loginUser(data.user);
        showToast('success', 'Admin Authenticated', `Welcome back, ${data.user.name}. Logged in with full inventory controls.`);
        setIsAuthModalOpen(false);
        setAdminEmail('');
        setAdminPassword('');
        setCurrentView('admin');
      } else {
        showToast('error', 'Authentication Failed', data.message || 'Invalid admin credentials.');
      }
    } catch (error) {
      showToast('error', 'Connection Error', 'Failed to connect to authentication server.');
    }
  };

  const handleSendOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    const cleanedEmail = emailForOtp.trim();
    if (cleanedEmail && !isLoading) {
      setIsLoading(true);
      try {
        const response = await fetch('/api/send-otp', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ email: cleanedEmail })
        });
        const data = await response.json();
        if (data.success) {
          setOtpSent(true);
          showToast('success', 'OTP Sent', `A verification code has been sent to ${cleanedEmail}`);
        } else {
          showToast('error', 'Failed to Send OTP', data.message || 'Check your configuration.');
        }
      } catch (error) {
        showToast('error', 'Connection Error', 'Failed to connect to authentication server.');
      } finally {
        setIsLoading(false);
      }
    }
  };

  const handleVerifyOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    const cleanedEmail = emailForOtp.trim();
    if (!isLoading) {
      setIsLoading(true);
      try {
        const response = await fetch('/api/verify-otp', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ email: cleanedEmail, otp: otpValue })
        });
        const data = await response.json();
        if (data.success) {
          const existing = INITIAL_USERS.find(u => u.email.toLowerCase() === cleanedEmail.toLowerCase());
          const isAdminEmail = cleanedEmail.toLowerCase() === 'kk6308608@gmail.com' || 
                               cleanedEmail.toLowerCase() === 'admin@bharatstays.in';
                               
          const mockUser: UserType = existing ? {
            ...existing,
            role: isAdminEmail ? 'admin' : existing.role
          } : {
            id: 'usr-' + Date.now(),
            name: cleanedEmail.split('@')[0],
            email: cleanedEmail,
            phone: '+91 98765 00000',
            role: isAdminEmail ? 'admin' : 'customer',
            avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=200&q=80',
            city: 'Chennai',
            state: 'Tamil Nadu',
            joinedDate: new Date().toISOString().split('T')[0]
          };
          loginUser(mockUser);
          showToast('success', 'Authenticated', 'Email address successfully verified.');
          setIsAuthModalOpen(false);
          if (isAdminEmail) {
            setCurrentView('admin');
          }
        } else {
          showToast('error', 'Verification Failed', data.message || 'Invalid or expired OTP.');
        }
      } catch (error) {
        showToast('error', 'Connection Error', 'Failed to connect to authentication server.');
      } finally {
        setIsLoading(false);
      }
    }
  };

  const handleEmailLogin = (e: React.FormEvent) => {
    e.preventDefault();
    if (email.toLowerCase() === 'kk6308608@gmail.com') {
      showToast('error', 'Access Denied', 'Administrators must log in via the dedicated Admin Portal.');
      return;
    }
    const existing = INITIAL_USERS.find(u => u.email.toLowerCase() === email.toLowerCase());
    if (existing) {
      if (existing.role === 'admin') {
        showToast('error', 'Access Denied', 'Administrators must log in via the dedicated Admin Portal.');
        return;
      }
      loginUser(existing);
    } else {
      loginUser({
        id: 'usr-' + Date.now(),
        name: email.split('@')[0],
        email: email,
        phone: '+91 98765 00000',
        role: 'customer',
        avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=200&q=80',
        city: 'Chennai',
        state: 'Tamil Nadu',
        joinedDate: new Date().toISOString().split('T')[0]
      });
    }
    setIsAuthModalOpen(false);
  };

  const handleRegister = (e: React.FormEvent) => {
    e.preventDefault();
    const newUser: UserType = {
      id: 'usr-' + Date.now(),
      name: regName || 'Indian Explorer',
      email: regEmail || 'explorer@bharatstays.in',
      phone: regPhone.startsWith('+91') ? regPhone : `+91 ${regPhone}`,
      role: 'customer',
      avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=200&q=80',
      city: regCity,
      state: regState,
      idType: regIdType,
      idNumber: 'XXXX-XXXX-' + Math.floor(1000 + Math.random() * 9000),
      joinedDate: new Date().toISOString().split('T')[0]
    };
    loginUser(newUser);
    setIsAuthModalOpen(false);
  };

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
      <motion.div
        initial={{ opacity: 0, scale: 0.96, y: 15 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.96 }}
        className="relative bg-white rounded-2xl max-w-lg w-full shadow-2xl border border-orange-100 overflow-hidden"
      >
        {/* Header Bar */}
        <div className="bg-linear-to-r from-orange-600 via-amber-600 to-emerald-700 p-6 text-white relative">
          <button
            onClick={() => setIsAuthModalOpen(false)}
            className="absolute top-4 right-4 p-2 text-white/80 hover:text-white rounded-full hover:bg-white/10 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
          <div className="flex items-center gap-2">
            <span className="text-xl">🇮🇳</span>
            <h3 className="text-xl font-bold font-serif">Welcome to BharatStays</h3>
          </div>
          <p className="text-xs text-orange-100 mt-1">
            Unlock Member Discounts, Verified Reviews & Instant WhatsApp E-Vouchers
          </p>
        </div>

        {/* Tab Toggle */}
        <div className="flex border-b border-slate-200 px-6 pt-3">
          <button
            onClick={() => setTab('login')}
            className={`pb-3 text-sm font-bold border-b-2 flex-1 transition-colors ${
              tab === 'login'
                ? 'border-orange-600 text-orange-600'
                : 'border-transparent text-slate-500 hover:text-slate-800'
            }`}
          >
            🔐 Sign In
          </button>
          <button
            onClick={() => setTab('register')}
            className={`pb-3 text-sm font-bold border-b-2 flex-1 transition-colors ${
              tab === 'register'
                ? 'border-orange-600 text-orange-600'
                : 'border-transparent text-slate-500 hover:text-slate-800'
            }`}
          >
            📝 Register
          </button>
          <button
            onClick={() => setTab('admin')}
            className={`pb-3 text-sm font-bold border-b-2 flex-1 transition-colors ${
              tab === 'admin'
                ? 'border-orange-600 text-orange-600'
                : 'border-transparent text-slate-500 hover:text-slate-800'
            }`}
          >
            🛡️ Admin Login
          </button>
        </div>

        {/* Form Body */}
        <div className="p-6">
          {tab === 'login' && (
            <div>
              {/* Method Toggle (Mobile OTP vs Email & Password) */}
              <div className="flex bg-slate-100 p-1 rounded-xl mb-4 text-xs font-semibold">
                <button
                  type="button"
                  onClick={() => setAuthMethod('mobile')}
                  className={`flex-1 py-1.5 rounded-lg transition-all ${
                    authMethod === 'mobile' ? 'bg-white shadow-2xs text-orange-600 font-bold' : 'text-slate-600'
                  }`}
                >
                  📧 Email OTP
                </button>
                <button
                  type="button"
                  onClick={() => setAuthMethod('email')}
                  className={`flex-1 py-1.5 rounded-lg transition-all ${
                    authMethod === 'email' ? 'bg-white shadow-2xs text-orange-600 font-bold' : 'text-slate-600'
                  }`}
                >
                  ✉️ Email & Password
                </button>
              </div>

              {authMethod === 'mobile' ? (
                <form onSubmit={otpSent ? handleVerifyOtp : handleSendOtp} className="space-y-4">
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">
                      Email Address
                    </label>
                    <div className="relative">
                      <div className="absolute left-3.5 inset-y-0 flex items-center pointer-events-none">
                        <Mail className="w-4 h-4 text-slate-400" />
                      </div>
                      <input
                        type="email"
                        placeholder="yourname@gmail.com"
                        value={emailForOtp}
                        onChange={(e) => setEmailForOtp(e.target.value)}
                        className="w-full pl-10 pr-3 py-2.5 text-sm rounded-xl border border-slate-300 text-slate-800 focus:ring-2 focus:ring-orange-500 focus:outline-hidden"
                        required
                      />
                    </div>
                  </div>

                  {otpSent && (
                    <div className="animate-in fade-in slide-in-from-top-2 duration-150">
                      <label className="block text-xs font-bold text-slate-700 mb-1">
                        Enter 6-Digit OTP
                      </label>
                      <input
                        type="text"
                        placeholder="123456"
                        maxLength={6}
                        value={otpValue}
                        onChange={(e) => setOtpValue(e.target.value.replace(/\D/g, ''))}
                        className="w-full px-3 py-2.5 rounded-xl border border-slate-300 text-center text-lg font-mono font-bold tracking-widest text-slate-800 focus:ring-2 focus:ring-orange-500 focus:outline-hidden"
                        required
                      />
                      <p className="text-[11px] text-emerald-600 mt-1 font-medium flex items-center gap-1">
                        <CheckCircle2 className="w-3 h-3" /> OTP sent to {emailForOtp}
                      </p>
                    </div>
                  )}

                  <button
                    type="submit"
                    disabled={isLoading}
                    className="w-full py-3 bg-orange-600 hover:bg-orange-700 disabled:bg-slate-400 text-white rounded-xl font-bold text-sm shadow-md hover:shadow-lg transition-all flex items-center justify-center gap-2"
                  >
                    {isLoading && (
                      <span className="inline-block animate-spin rounded-full h-4 w-4 border-2 border-white border-t-transparent"></span>
                    )}
                    {isLoading ? (otpSent ? 'Verifying...' : 'Sending...') : (otpSent ? 'Verify & Continue' : 'Send OTP via Email')}
                  </button>
                </form>
              ) : (
                <form onSubmit={handleEmailLogin} className="space-y-4">
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">Email Address</label>
                    <div className="relative">
                      <div className="absolute left-3.5 inset-y-0 flex items-center pointer-events-none">
                        <Mail className="w-4 h-4 text-slate-400" />
                      </div>
                      <input
                        type="email"
                        placeholder="yourname@gmail.com"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        className="w-full pl-10 pr-3 py-2.5 text-sm rounded-xl border border-slate-300 text-slate-800 focus:ring-2 focus:ring-orange-500 focus:outline-hidden"
                        required
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">Password</label>
                    <div className="relative">
                      <div className="absolute left-3.5 inset-y-0 flex items-center pointer-events-none">
                        <Lock className="w-4 h-4 text-slate-400" />
                      </div>
                      <input
                        type="password"
                        placeholder="••••••••"
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        className="w-full pl-10 pr-3 py-2.5 text-sm rounded-xl border border-slate-300 text-slate-800 focus:ring-2 focus:ring-orange-500 focus:outline-hidden"
                        required
                      />
                    </div>
                  </div>

                  <button
                    type="submit"
                    className="w-full py-3 bg-orange-600 hover:bg-orange-700 text-white rounded-xl font-bold text-sm shadow-md transition-all"
                  >
                    Sign In
                  </button>
                </form>
              )}
            </div>
          )}

          {tab === 'register' && (
            <form onSubmit={handleRegister} className="space-y-3">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Full Name (As per Aadhaar/Passport)</label>
                <div className="relative">
                  <div className="absolute left-3.5 inset-y-0 flex items-center pointer-events-none">
                    <User className="w-4 h-4 text-slate-400" />
                  </div>
                  <input
                    type="text"
                    placeholder="e.g. Ramesh Krishnan"
                    value={regName}
                    onChange={(e) => setRegName(e.target.value)}
                    className="w-full pl-10 pr-3 py-2.5 text-sm rounded-xl border border-slate-300 text-slate-800 focus:ring-2 focus:ring-orange-500 focus:outline-hidden"
                    required
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Email</label>
                  <input
                    type="email"
                    placeholder="ramesh@gmail.com"
                    value={regEmail}
                    onChange={(e) => setRegEmail(e.target.value)}
                    className="w-full px-3 py-2.5 text-sm rounded-xl border border-slate-300 text-slate-800 focus:ring-2 focus:ring-orange-500 focus:outline-hidden"
                    required
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Phone (+91)</label>
                  <input
                    type="tel"
                    placeholder="98765 12345"
                    maxLength={10}
                    value={regPhone}
                    onChange={(e) => setRegPhone(e.target.value.replace(/\D/g, ''))}
                    className="w-full px-3 py-2.5 text-sm rounded-xl border border-slate-300 text-slate-800 focus:ring-2 focus:ring-orange-500 focus:outline-hidden"
                    required
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Home State</label>
                  <select
                    value={regState}
                    onChange={(e) => setRegState(e.target.value)}
                    className="w-full px-3 py-2.5 text-sm rounded-xl border border-slate-300 text-slate-800 focus:ring-2 focus:ring-orange-500 focus:outline-hidden"
                  >
                    {states.map(s => (
                      <option key={s.id} value={s.name}>{s.name}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Home City</label>
                  <input
                    type="text"
                    placeholder="Chennai"
                    value={regCity}
                    onChange={(e) => setRegCity(e.target.value)}
                    className="w-full px-3 py-2.5 text-sm rounded-xl border border-slate-300 text-slate-800 focus:ring-2 focus:ring-orange-500 focus:outline-hidden"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Preferred Government ID</label>
                <select
                  value={regIdType}
                  onChange={(e) => setRegIdType(e.target.value)}
                  className="w-full px-3 py-2.5 text-sm rounded-xl border border-slate-300 text-slate-800 focus:ring-2 focus:ring-orange-500 focus:outline-hidden"
                >
                  <option value="Aadhaar Card">Aadhaar Card (UIDAI)</option>
                  <option value="Passport">Passport (Republic of India)</option>
                  <option value="Voter ID">Voter ID Card (ECI)</option>
                  <option value="Driving License">Driving License</option>
                </select>
              </div>

              <button
                type="submit"
                className="w-full mt-2 py-3 bg-emerald-700 hover:bg-emerald-800 text-white rounded-xl font-bold text-sm shadow-md transition-all"
              >
                Create Account & Claim ₹1,000 Welcome Coupon
              </button>
            </form>
          )}

          {tab === 'admin' && (
            <form onSubmit={handleAdminLoginSubmit} className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Admin Username / Email</label>
                <div className="relative">
                  <div className="absolute left-3.5 inset-y-0 flex items-center pointer-events-none">
                    <Mail className="w-4 h-4 text-slate-400" />
                  </div>
                  <input
                    type="text"
                    placeholder="Enter Admin Username or Email"
                    value={adminEmail}
                    onChange={(e) => setAdminEmail(e.target.value)}
                    className="w-full pl-10 pr-3 py-2.5 text-sm rounded-xl border border-slate-300 text-slate-800 focus:ring-2 focus:ring-orange-500 focus:outline-hidden"
                    required
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Password</label>
                <div className="relative">
                  <div className="absolute left-3.5 inset-y-0 flex items-center pointer-events-none">
                    <Lock className="w-4 h-4 text-slate-400" />
                  </div>
                  <input
                    type={showAdminPassword ? 'text' : 'password'}
                    placeholder="••••••••"
                    value={adminPassword}
                    onChange={(e) => setAdminPassword(e.target.value)}
                    className="w-full pl-10 pr-10 py-2.5 text-sm rounded-xl border border-slate-300 text-slate-800 focus:ring-2 focus:ring-orange-500 focus:outline-hidden"
                    required
                  />
                  <button
                    type="button"
                    onClick={() => setShowAdminPassword(!showAdminPassword)}
                    className="absolute right-3 inset-y-0 flex items-center text-slate-400 hover:text-slate-600"
                  >
                    {showAdminPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              <button
                type="submit"
                className="w-full py-3 bg-slate-900 hover:bg-slate-800 text-amber-300 rounded-xl font-bold text-sm shadow-md transition-all flex items-center justify-center gap-2 mt-2"
              >
                <span>🔐 Authenticate Securely</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </form>
          )}
        </div>
      </motion.div>
    </div>
  );
};
