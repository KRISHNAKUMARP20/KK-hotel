import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import { 
  User, 
  Mail, 
  Phone, 
  MapPin, 
  ShieldCheck, 
  Award, 
  CreditCard, 
  Building, 
  Edit3, 
  Save, 
  Sparkles, 
  LogOut
} from 'lucide-react';

export const MyAccountView: React.FC = () => {
  const { 
    currentUser, 
    setCurrentUser, 
    bookings, 
    wishlist, 
    users,
    showToast, 
    logout, 
    setCurrentView,
    setIsAuthModalOpen 
  } = useApp();

  const [isEditing, setIsEditing] = useState(false);
  const [name, setName] = useState(currentUser?.name || '');
  const [email, setEmail] = useState(currentUser?.email || '');
  const [phone, setPhone] = useState(currentUser?.phone || '');
  const [city, setCity] = useState(currentUser?.city || '');
  const [state, setState] = useState(currentUser?.state || '');
  const [idType, setIdType] = useState(currentUser?.idType || 'Aadhaar Card');
  const [idNumber, setIdNumber] = useState(currentUser?.idNumber || '');

  if (!currentUser) {
    return (
      <div className="max-w-xl mx-auto px-4 py-20 text-center space-y-4">
        <div className="w-16 h-16 rounded-full bg-orange-50 text-orange-600 flex items-center justify-center mx-auto text-2xl">
          👤
        </div>
        <h2 className="text-2xl font-bold text-slate-800 font-serif">Sign in to Access Your Account</h2>
        <p className="text-xs text-slate-500">
          Save your Aadhaar details, Indian billing preferences, and view your loyalty club status.
        </p>
        <button
          onClick={() => setIsAuthModalOpen(true)}
          className="px-6 py-2.5 bg-orange-600 hover:bg-orange-700 text-white rounded-xl text-xs font-bold shadow-md"
        >
          Login / Register
        </button>
      </div>
    );
  }

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    const updated = {
      ...currentUser,
      name,
      email,
      phone,
      city,
      state,
      idType,
      idNumber
    };
    setCurrentUser(updated);
    setIsEditing(false);
    showToast('success', 'Profile Updated', 'Your profile details have been securely saved.');
  };

  const userBookings = bookings.filter(b => b.userId === currentUser.id);

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      
      {/* Top Banner with Profile Header */}
      <div className="bg-linear-to-r from-orange-600 via-amber-600 to-emerald-700 rounded-3xl p-6 sm:p-8 text-white shadow-xl relative overflow-hidden flex flex-col sm:flex-row items-center sm:items-start justify-between gap-6">
        <div className="flex flex-col sm:flex-row items-center gap-5 text-center sm:text-left">
          <div className="w-20 h-20 rounded-2xl bg-white text-orange-600 font-black text-2xl flex items-center justify-center shadow-lg border-2 border-orange-200">
            {currentUser.name[0]}
          </div>
          <div>
            <div className="flex flex-wrap items-center justify-center sm:justify-start gap-2 mb-1">
              <h1 className="text-2xl font-black font-serif">{currentUser.name}</h1>
              <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-white/20 backdrop-blur-md uppercase tracking-wider">
                {currentUser.role === 'admin' ? '🛡️ Administrator' : '⭐ Royal Heritage Member'}
              </span>
            </div>
            <p className="text-xs text-orange-100 flex items-center justify-center sm:justify-start gap-1">
              <Mail className="w-3.5 h-3.5" />
              <span>{currentUser.email}</span>
              <span className="mx-1">•</span>
              <Phone className="w-3.5 h-3.5" />
              <span>{currentUser.phone}</span>
            </p>
          </div>
        </div>

        <div className="flex gap-2">
          <button
            onClick={() => setIsEditing(!isEditing)}
            className="px-4 py-2 bg-white/20 hover:bg-white/30 text-white rounded-xl text-xs font-bold backdrop-blur-md transition-colors flex items-center gap-1.5"
          >
            <Edit3 className="w-3.5 h-3.5" />
            <span>{isEditing ? 'Cancel Edit' : 'Edit Profile'}</span>
          </button>
          <button
            onClick={logout}
            className="px-3 py-2 bg-black/20 hover:bg-black/30 text-white rounded-xl text-xs font-semibold backdrop-blur-md"
            title="Logout"
          >
            <LogOut className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {/* Quick Stats Cards */}
      <div className="grid grid-cols-3 gap-4">
        <div className="bg-white p-4 rounded-2xl border border-slate-200 text-center shadow-2xs">
          <span className="text-2xl font-black text-orange-600 font-serif">{userBookings.length}</span>
          <p className="text-xs font-bold text-slate-700 mt-1">Total Stays</p>
          <p className="text-[10px] text-slate-400">All India reservations</p>
        </div>

        <div className="bg-white p-4 rounded-2xl border border-slate-200 text-center shadow-2xs">
          <span className="text-2xl font-black text-rose-600 font-serif">{wishlist.length}</span>
          <p className="text-xs font-bold text-slate-700 mt-1">Wishlist</p>
          <p className="text-[10px] text-slate-400">Saved properties</p>
        </div>

        <div className="bg-white p-4 rounded-2xl border border-slate-200 text-center shadow-2xs">
          <span className="text-2xl font-black text-emerald-600 font-serif">4,500</span>
          <p className="text-xs font-bold text-slate-700 mt-1">Reward Coins</p>
          <p className="text-[10px] text-slate-400">₹450 value for next stay</p>
        </div>
      </div>

      {/* Profile Form / View */}
      <div className="bg-white rounded-3xl border border-slate-200 p-6 sm:p-8 shadow-xs space-y-6">
        <div className="flex items-center justify-between border-b border-slate-100 pb-4">
          <div>
            <h3 className="text-lg font-bold text-slate-900 font-serif">Account & Verification Details</h3>
            <p className="text-xs text-slate-500">Government ID details used for seamless hotel check-in across India</p>
          </div>
        </div>

        {isEditing ? (
          <form onSubmit={handleSave} className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Full Name</label>
                <input
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full px-3 py-2 text-xs rounded-xl border border-slate-300"
                  required
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Email Address</label>
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full px-3 py-2 text-xs rounded-xl border border-slate-300"
                  required
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Mobile (+91)</label>
                <input
                  type="tel"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  className="w-full px-3 py-2 text-xs rounded-xl border border-slate-300"
                  required
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Home State</label>
                <input
                  type="text"
                  value={state}
                  onChange={(e) => setState(e.target.value)}
                  className="w-full px-3 py-2 text-xs rounded-xl border border-slate-300"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Home City</label>
                <input
                  type="text"
                  value={city}
                  onChange={(e) => setCity(e.target.value)}
                  className="w-full px-3 py-2 text-xs rounded-xl border border-slate-300"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Govt ID Type</label>
                <select
                  value={idType}
                  onChange={(e) => setIdType(e.target.value)}
                  className="w-full px-3 py-2 text-xs rounded-xl border border-slate-300 bg-white"
                >
                  <option value="Aadhaar Card">Aadhaar Card</option>
                  <option value="Passport">Passport</option>
                  <option value="Voter ID">Voter ID</option>
                  <option value="Driving License">Driving License</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">ID Number</label>
                <input
                  type="text"
                  value={idNumber}
                  onChange={(e) => setIdNumber(e.target.value)}
                  className="w-full px-3 py-2 text-xs rounded-xl border border-slate-300 font-mono"
                />
              </div>
            </div>

            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setIsEditing(false)}
                className="px-4 py-2 rounded-xl text-xs font-semibold text-slate-600 bg-slate-100"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-6 py-2 bg-orange-600 text-white rounded-xl text-xs font-bold shadow-xs hover:bg-orange-700 flex items-center gap-1.5"
              >
                <Save className="w-3.5 h-3.5" />
                <span>Save Changes</span>
              </button>
            </div>
          </form>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 text-xs">
            <div className="space-y-1">
              <span className="text-slate-400 font-medium">Home Location:</span>
              <p className="font-bold text-slate-800 text-sm">
                {currentUser.city ? `${currentUser.city}, ${currentUser.state}` : 'Not Specified'}
              </p>
            </div>

            <div className="space-y-1">
              <span className="text-slate-400 font-medium">Verified Identity Document:</span>
              <p className="font-bold text-slate-800 text-sm font-mono">
                {currentUser.idType || 'Aadhaar Card'} • {currentUser.idNumber || 'XXXX-XXXX-4819'}
              </p>
            </div>

            <div className="space-y-1">
              <span className="text-slate-400 font-medium">Account Created:</span>
              <p className="font-bold text-slate-800 text-sm">
                {currentUser.createdAt}
              </p>
            </div>

            <div className="space-y-1">
              <span className="text-slate-400 font-medium">App Role:</span>
              <p className="font-bold text-slate-800 text-sm capitalize">
                {currentUser.role}
              </p>
            </div>
          </div>
        )}
      </div>

      {/* Switch Demo Profile Box */}
      <div className="bg-slate-50 p-6 rounded-2xl border border-slate-200 space-y-3">
        <h4 className="text-xs font-bold text-slate-800 uppercase tracking-wider">
          Switch Demo Account (Quick Testing)
        </h4>
        <div className="flex flex-wrap gap-2">
          {users.map((user) => (
            <button
              key={user.id}
              onClick={() => {
                setCurrentUser(user);
                showToast('info', 'Account Switched', `Logged in as ${user.name} (${user.role})`);
              }}
              className={`px-3 py-2 rounded-xl text-xs font-semibold border transition-all ${
                currentUser.id === user.id
                  ? 'bg-orange-600 text-white border-orange-600 shadow-2xs'
                  : 'bg-white text-slate-700 border-slate-300 hover:bg-slate-100'
              }`}
            >
              {user.role === 'admin' ? '🛡️ Admin: ' : '👤 Guest: '} {user.name}
            </button>
          ))}
        </div>
      </div>

    </div>
  );
};
