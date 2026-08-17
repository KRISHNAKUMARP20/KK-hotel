import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import { Currency, ViewMode } from '../../types';
import { 
  Building2, 
  MapPin, 
  Map, 
  Heart, 
  TicketCheck, 
  User, 
  ShieldCheck, 
  ChevronDown, 
  Menu, 
  X, 
  LogOut, 
  Compass, 
  Sparkles,
  PhoneCall
} from 'lucide-react';

export const Header: React.FC = () => {
  const { 
    currentView, 
    setCurrentView, 
    currentUser, 
    logoutUser, 
    setIsAuthModalOpen,
    wishlist,
    bookings,
    currency,
    setCurrency,
    isAdmin,
    setAuthModalTab
  } = useApp();

  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [isUserDropdownOpen, setIsUserDropdownOpen] = useState(false);
  const [isCurrencyDropdownOpen, setIsCurrencyDropdownOpen] = useState(false);

  const activeBookingsCount = bookings.filter(b => b.status === 'Confirmed' || b.status === 'Checked-in').length;

  const navItems = [
    { id: 'home' as const, label: 'Home', icon: <Building2 className="w-4 h-4" /> },
    { id: 'states' as const, label: 'States of India', icon: <Map className="w-4 h-4" /> },
    { id: 'cities' as const, label: 'Top Cities', icon: <MapPin className="w-4 h-4" /> },
    ...(currentUser ? [
      { id: 'wishlist' as const, label: 'Wishlist', icon: <Heart className="w-4 h-4" />, badge: wishlist.length },
      { id: 'my-bookings' as const, label: 'My Bookings', icon: <TicketCheck className="w-4 h-4" />, badge: activeBookingsCount }
    ] : [])
  ];

  const handleNavClick = (view: ViewMode) => {
    setCurrentView(view);
    setIsMobileMenuOpen(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-md border-b border-orange-100/70 shadow-xs">
      {/* Top Banner with Indian Helpline & Festive Offers */}
      <div className="bg-linear-to-r from-orange-600 via-amber-600 to-emerald-700 text-white text-xs py-1.5 px-4">
        <div className="max-w-7xl mx-auto flex items-center justify-between">
          <div className="flex items-center gap-2 font-medium">
            <span className="inline-flex items-center gap-1 bg-white/20 px-2 py-0.5 rounded-full text-[11px]">
              <Sparkles className="w-3 h-3 text-amber-200" /> Festive Deals 2026
            </span>
            <span className="hidden sm:inline">Use code <strong className="text-amber-200 underline font-bold tracking-wider">NAMASTE15</strong> for 15% OFF across 10,000+ Indian Stays</span>
          </div>

          <div className="flex items-center gap-4 text-[11px]">
            <a href="tel:1363" className="flex items-center gap-1 hover:text-amber-100 transition-colors">
              <PhoneCall className="w-3 h-3" />
              <span>Incredible India Helpline: <strong>1363</strong></span>
            </a>
            <span className="hidden md:inline text-white/60">|</span>
            <span className="hidden md:inline font-semibold">100% Verified Indian Properties</span>
          </div>
        </div>
      </div>

      {/* Main Navbar */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-18">
          
          {/* Brand Logo */}
          <div 
            id="brand-logo-btn"
            onClick={() => handleNavClick('home')}
            className="flex items-center gap-2 sm:gap-3 cursor-pointer group select-none shrink-0"
          >
            <img 
              src="/logo.png" 
              alt="KK HOTEL APP Logo" 
              className="w-10 h-10 sm:w-11 sm:h-11 rounded-xl shadow-md group-hover:scale-105 transition-transform duration-200 object-cover shrink-0"
            />

            <div className="min-w-0 leading-none">
              <div className="flex items-center gap-1 sm:gap-1.5">
                <span className="text-base sm:text-lg lg:text-base xl:text-xl font-black tracking-tight text-slate-900 font-serif whitespace-nowrap">KK HOTEL APP</span>
                <span className="text-[8px] sm:text-[9px] lg:text-[8px] xl:text-[10px] font-semibold bg-orange-100 text-orange-800 px-1.5 py-0.5 rounded-md border border-orange-200 whitespace-nowrap">
                  Real Pay
                </span>
              </div>
              <p className="text-[9px] sm:text-[10px] lg:text-[9px] xl:text-[11px] text-slate-500 font-medium whitespace-nowrap truncate mt-0.5">Verified Bookings via Google AI Studio</p>
            </div>
          </div>

          {/* Desktop Navigation Links */}
          <nav className="hidden lg:flex items-center gap-0.5 xl:gap-1 min-w-0">
            {navItems.map((item) => {
              const isActive = currentView === item.id;
              return (
                <button
                  key={item.id}
                  id={`nav-link-${item.id}`}
                  onClick={() => handleNavClick(item.id)}
                  className={`relative flex items-center gap-1.5 lg:px-2.5 lg:py-1.5 xl:px-3.5 xl:py-2 rounded-lg lg:text-xs xl:text-sm font-medium transition-all whitespace-nowrap ${
                    isActive
                      ? 'text-orange-600 bg-orange-50/80 font-semibold shadow-2xs'
                      : 'text-slate-600 hover:text-slate-900 hover:bg-slate-50'
                  }`}
                >
                  <span className={isActive ? 'text-orange-600' : 'text-slate-400'}>
                    {item.icon}
                  </span>
                  <span>{item.label}</span>
                  {item.badge !== undefined && item.badge > 0 && (
                    <span className="ml-0.5 px-1.5 py-0.2 text-[10px] xl:text-[11px] font-bold rounded-full bg-orange-600 text-white leading-tight">
                      {item.badge}
                    </span>
                  )}
                </button>
              );
            })}
          </nav>

          {/* Right Action Controls (Currency, Admin, User Profile) */}
          <div className="flex items-center gap-1.5 sm:gap-2.5 shrink-0">
            
            {/* Currency Selector */}
            {currentUser && (
              <div className="relative">
                <button
                  id="currency-selector-btn"
                  onClick={() => setIsCurrencyDropdownOpen(!isCurrencyDropdownOpen)}
                  className="flex items-center gap-1 px-2.5 py-1.5 text-xs font-semibold text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-lg transition-colors border border-slate-200"
                >
                  <span>{currency === 'INR' ? '₹ INR' : currency}</span>
                  <ChevronDown className="w-3.5 h-3.5 text-slate-500" />
                </button>

                {isCurrencyDropdownOpen && (
                  <div 
                    className="absolute right-0 mt-2 w-36 bg-white rounded-xl shadow-lg border border-slate-100 py-1.5 z-50 animate-in fade-in zoom-in-95 duration-150"
                    onMouseLeave={() => setIsCurrencyDropdownOpen(false)}
                  >
                    {(['INR', 'USD', 'EUR', 'GBP', 'AED'] as Currency[]).map((curr) => (
                      <button
                        key={curr}
                        onClick={() => {
                          setCurrency(curr);
                          setIsCurrencyDropdownOpen(false);
                        }}
                        className={`w-full text-left px-3 py-1.5 text-xs flex items-center justify-between hover:bg-orange-50 transition-colors ${
                          currency === curr ? 'font-bold text-orange-600 bg-orange-50/50' : 'text-slate-700'
                        }`}
                      >
                        <span>{curr === 'INR' ? '₹ INR (India)' : curr}</span>
                        {currency === curr && <span className="text-orange-600 text-xs">✓</span>}
                      </button>
                    ))}
                  </div>
                )}
              </div>
            )}

            {/* Admin Switch Quick Button */}
            {currentUser && (
              <button
                id="header-admin-portal-btn"
                onClick={() => {
                  if (isAdmin) {
                    handleNavClick('admin');
                  } else {
                    setAuthModalTab('admin');
                    setIsAuthModalOpen(true);
                  }
                }}
                className={`flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-lg border transition-all ${
                  currentView === 'admin'
                    ? 'bg-slate-900 text-amber-300 border-slate-900 shadow-xs'
                    : 'bg-amber-50 text-amber-800 border-amber-200 hover:bg-amber-100'
                }`}
              >
                <ShieldCheck className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">Admin Portal</span>
              </button>
            )}

            {/* User Account / Login Button */}
            {currentUser ? (
              <div className="relative">
                <button
                  id="user-profile-menu-btn"
                  onClick={() => setIsUserDropdownOpen(!isUserDropdownOpen)}
                  className="flex items-center gap-2 p-1.5 sm:px-3 sm:py-1.5 rounded-xl border border-slate-200 hover:border-orange-300 hover:bg-orange-50/40 transition-all"
                >
                  <img
                    src={currentUser.avatar}
                    alt={currentUser.name}
                    className="w-7 h-7 rounded-full object-cover border border-orange-200"
                  />
                  <div className="hidden md:block text-left">
                    <p className="text-xs font-bold text-slate-800 leading-none">{currentUser.name.split(' ')[0]}</p>
                    <p className="text-[10px] text-slate-400 capitalize">{currentUser.role}</p>
                  </div>
                  <ChevronDown className="w-3.5 h-3.5 text-slate-400" />
                </button>

                {isUserDropdownOpen && (
                  <div 
                    className="absolute right-0 mt-2 w-56 bg-white rounded-xl shadow-xl border border-slate-100 py-2 z-50 animate-in fade-in zoom-in-95 duration-150"
                    onMouseLeave={() => setIsUserDropdownOpen(false)}
                  >
                    <div className="px-4 py-2 border-b border-slate-100">
                      <p className="text-xs font-bold text-slate-800">{currentUser.name}</p>
                      <p className="text-[11px] text-slate-400 truncate">{currentUser.email}</p>
                      <div className="mt-1.5 inline-flex items-center gap-1 px-2 py-0.5 rounded text-[10px] font-semibold bg-emerald-50 text-emerald-700 border border-emerald-200">
                        🇮🇳 Verified Traveler
                      </div>
                    </div>

                    <button
                      onClick={() => {
                        setIsUserDropdownOpen(false);
                        handleNavClick('account');
                      }}
                      className="w-full text-left px-4 py-2 text-xs text-slate-700 hover:bg-slate-50 flex items-center gap-2"
                    >
                      <User className="w-4 h-4 text-slate-400" />
                      <span>My Profile & Preferences</span>
                    </button>

                    <button
                      onClick={() => {
                        setIsUserDropdownOpen(false);
                        handleNavClick('my-bookings');
                      }}
                      className="w-full text-left px-4 py-2 text-xs text-slate-700 hover:bg-slate-50 flex items-center gap-2"
                    >
                      <TicketCheck className="w-4 h-4 text-slate-400" />
                      <span>My Bookings ({bookings.length})</span>
                    </button>

                    <button
                      onClick={() => {
                        setIsUserDropdownOpen(false);
                        handleNavClick('wishlist');
                      }}
                      className="w-full text-left px-4 py-2 text-xs text-slate-700 hover:bg-slate-50 flex items-center gap-2"
                    >
                      <Heart className="w-4 h-4 text-rose-500" />
                      <span>Saved Hotels ({wishlist.length})</span>
                    </button>

                    {currentUser.role === 'admin' && (
                      <button
                        onClick={() => {
                          setIsUserDropdownOpen(false);
                          handleNavClick('admin');
                        }}
                        className="w-full text-left px-4 py-2 text-xs text-amber-800 bg-amber-50 hover:bg-amber-100 flex items-center gap-2 font-semibold"
                      >
                        <ShieldCheck className="w-4 h-4 text-amber-600" />
                        <span>Admin Management</span>
                      </button>
                    )}

                    <div className="border-t border-slate-100 my-1"></div>

                    <button
                      onClick={() => {
                        setIsUserDropdownOpen(false);
                        logoutUser();
                      }}
                      className="w-full text-left px-4 py-2 text-xs text-rose-600 hover:bg-rose-50 flex items-center gap-2"
                    >
                      <LogOut className="w-4 h-4 text-rose-500" />
                      <span>Log Out</span>
                    </button>
                  </div>
                )}
              </div>
            ) : (
              <button
                id="login-btn-header"
                onClick={() => {
                  setAuthModalTab('login');
                  setIsAuthModalOpen(true);
                }}
                className="flex items-center gap-1.5 px-4 py-2 rounded-xl bg-orange-600 hover:bg-orange-700 text-white text-xs font-bold shadow-xs hover:shadow-md transition-all"
              >
                <User className="w-3.5 h-3.5" />
                <span>Login / Sign Up</span>
              </button>
            )}

            {/* Mobile Menu Toggle */}
            <button
              id="mobile-menu-toggle-btn"
              onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
              className="lg:hidden p-2 text-slate-600 hover:text-slate-900 rounded-lg hover:bg-slate-100"
              aria-label="Toggle menu"
            >
              {isMobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Drawer Menu */}
      {isMobileMenuOpen && (
        <div className="lg:hidden border-t border-slate-200 bg-white px-4 pt-2 pb-6 space-y-1 shadow-lg animate-in slide-in-from-top duration-200">
          {navItems.map((item) => (
            <button
              key={item.id}
              onClick={() => handleNavClick(item.id)}
              className={`w-full flex items-center justify-between px-4 py-2.5 rounded-xl text-sm font-medium ${
                currentView === item.id
                  ? 'text-orange-600 bg-orange-50 font-bold'
                  : 'text-slate-700 hover:bg-slate-50'
              }`}
            >
              <div className="flex items-center gap-3">
                {item.icon}
                <span>{item.label}</span>
              </div>
              {item.badge !== undefined && item.badge > 0 && (
                <span className="px-2 py-0.5 text-xs font-bold rounded-full bg-orange-600 text-white">
                  {item.badge}
                </span>
              )}
            </button>
          ))}

          <div className="pt-3 border-t border-slate-100 flex flex-col gap-2">
            <button
              onClick={() => handleNavClick('admin')}
              className="w-full flex items-center justify-center gap-2 py-2.5 rounded-xl bg-amber-50 text-amber-900 font-bold text-sm border border-amber-200"
            >
              <ShieldCheck className="w-4 h-4 text-amber-600" />
              <span>Admin Management Portal</span>
            </button>

            {!currentUser ? (
              <button
                onClick={() => {
                  setIsMobileMenuOpen(false);
                  setIsAuthModalOpen(true);
                }}
                className="w-full py-2.5 rounded-xl bg-orange-600 text-white font-bold text-sm shadow-xs"
              >
                Login / Register
              </button>
            ) : (
              <button
                onClick={() => {
                  setIsMobileMenuOpen(false);
                  handleNavClick('account');
                }}
                className="w-full py-2.5 rounded-xl bg-slate-100 text-slate-800 font-bold text-sm"
              >
                View Profile ({currentUser.name})
              </button>
            )}
          </div>
        </div>
      )}
    </header>
  );
};
