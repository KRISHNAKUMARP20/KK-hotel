import React from 'react';
import { useApp } from '../../context/AppContext';
import { 
  Building2, 
  ShieldCheck, 
  Headphones, 
  CreditCard, 
  Sparkles, 
  MapPin, 
  Mail, 
  Phone
} from 'lucide-react';

export const Footer: React.FC = () => {
  const { setCurrentView, states, navigateToState } = useApp();

  return (
    <footer className="bg-slate-950 text-slate-300 pt-16 pb-12 border-t border-slate-800">
      {/* Top Value Propositions */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-12 border-b border-slate-800/80">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          <div className="flex items-start gap-4">
            <div className="w-12 h-12 rounded-2xl bg-orange-950/80 border border-orange-600/30 flex items-center justify-center shrink-0 text-orange-400">
              <ShieldCheck className="w-6 h-6" />
            </div>
            <div>
              <h4 className="text-base font-bold text-white tracking-tight">100% Verified Indian Stays</h4>
              <p className="text-xs text-slate-400 mt-1 leading-relaxed">
                Handpicked boutique stays, heritage palaces, and luxury tea estate resorts inspected for hygiene and safety.
              </p>
            </div>
          </div>

          <div className="flex items-start gap-4">
            <div className="w-12 h-12 rounded-2xl bg-amber-950/80 border border-amber-600/30 flex items-center justify-center shrink-0 text-amber-400">
              <CreditCard className="w-6 h-6" />
            </div>
            <div>
              <h4 className="text-base font-bold text-white tracking-tight">Zero Extra Fee on UPI</h4>
              <p className="text-xs text-slate-400 mt-1 leading-relaxed">
                Instant confirmation via Google Pay, PhonePe, Paytm, BHIM & Indian RuPay cards with zero payment gateway surcharge.
              </p>
            </div>
          </div>

          <div className="flex items-start gap-4">
            <div className="w-12 h-12 rounded-2xl bg-emerald-950/80 border border-emerald-600/30 flex items-center justify-center shrink-0 text-emerald-400">
              <Headphones className="w-6 h-6" />
            </div>
            <div>
              <h4 className="text-base font-bold text-white tracking-tight">24/7 Desi Hospitality Support</h4>
              <p className="text-xs text-slate-400 mt-1 leading-relaxed">
                Multilingual customer support in Hindi, Tamil, Malayalam, Kannada, Marathi, Bengali, and English.
              </p>
            </div>
          </div>

          <div className="flex items-start gap-4">
            <div className="w-12 h-12 rounded-2xl bg-purple-950/80 border border-purple-600/30 flex items-center justify-center shrink-0 text-purple-400">
              <Sparkles className="w-6 h-6" />
            </div>
            <div>
              <h4 className="text-base font-bold text-white tracking-tight">Instant WhatsApp E-Ticket</h4>
              <p className="text-xs text-slate-400 mt-1 leading-relaxed">
                Receive valid QR check-in voucher and tax invoice straight to your phone with navigation maps.
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Main Footer Links */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-10">
          
          {/* Brand & Mission */}
          <div className="lg:col-span-2 space-y-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-linear-to-br from-orange-500 via-amber-500 to-emerald-600 p-0.5 flex items-center justify-center">
                <div className="w-full h-full bg-slate-900 rounded-[9px] flex items-center justify-center">
                  <span className="text-sm">🇮🇳</span>
                </div>
              </div>
              <span className="text-xl font-bold text-white font-serif">BharatStays</span>
            </div>
            <p className="text-xs text-slate-400 leading-relaxed pr-6">
              BharatStays is India’s premier bespoke accommodation discovery platform. From the misty Nilgiri tea hills of Tamil Nadu and serene backwaters of Kerala, to the regal marble palaces of Rajasthan and golden beaches of Goa, we connect travelers to authentic Indian warmth and comfort.
            </p>
            
            <div className="pt-2 flex flex-col gap-2 text-xs text-slate-300">
              <div className="flex items-center gap-2">
                <MapPin className="w-4 h-4 text-orange-400 shrink-0" />
                <span>BharatStays House, Connaught Place, New Delhi 110001</span>
              </div>
              <div className="flex items-center gap-2">
                <Phone className="w-4 h-4 text-emerald-400 shrink-0" />
                <span>Toll-Free Booking Desk: 1800-120-BHARAT (+91 1800 120 2427)</span>
              </div>
              <div className="flex items-center gap-2">
                <Mail className="w-4 h-4 text-amber-400 shrink-0" />
                <span>support@bharatstays.in</span>
              </div>
            </div>
          </div>

          {/* Explore States */}
          <div>
            <h5 className="text-sm font-bold text-white tracking-wide uppercase font-mono text-orange-400 mb-4">
              Explore States
            </h5>
            <ul className="space-y-2 text-xs">
              {states.slice(0, 7).map((state) => (
                <li key={state.id}>
                  <button
                    onClick={() => navigateToState(state)}
                    className="text-slate-400 hover:text-orange-400 transition-colors flex items-center gap-1.5"
                  >
                    <span>{state.name}</span>
                    <span className="text-[10px] text-slate-600">({state.hotelCount}+)</span>
                  </button>
                </li>
              ))}
              <li>
                <button
                  onClick={() => {
                    setCurrentView('states');
                    window.scrollTo({ top: 0, behavior: 'smooth' });
                  }}
                  className="text-orange-400 hover:underline font-semibold mt-1 inline-block"
                >
                  View All 28 States & UTs →
                </button>
              </li>
            </ul>
          </div>

          {/* Quick Categories */}
          <div>
            <h5 className="text-sm font-bold text-white tracking-wide uppercase font-mono text-emerald-400 mb-4">
              Stay Collections
            </h5>
            <ul className="space-y-2 text-xs">
              <li><button onClick={() => setCurrentView('hotels')} className="text-slate-400 hover:text-white transition-colors">🏰 Royal Heritage Palaces</button></li>
              <li><button onClick={() => setCurrentView('hotels')} className="text-slate-400 hover:text-white transition-colors">🏔️ Western Ghats & Himalayan Hills</button></li>
              <li><button onClick={() => setCurrentView('hotels')} className="text-slate-400 hover:text-white transition-colors">🛶 Kerala Houseboats & Backwaters</button></li>
              <li><button onClick={() => setCurrentView('hotels')} className="text-slate-400 hover:text-white transition-colors">🛕 Temple Darshan & Spiritual Stays</button></li>
              <li><button onClick={() => setCurrentView('hotels')} className="text-slate-400 hover:text-white transition-colors">🌊 Goa & Coastal Beach Resorts</button></li>
              <li><button onClick={() => setCurrentView('hotels')} className="text-slate-400 hover:text-white transition-colors">🌱 Pure Veg & Jain-Friendly Hotels</button></li>
              <li><button onClick={() => setCurrentView('hotels')} className="text-slate-400 hover:text-white transition-colors">⭐ 5-Star Luxury Suites</button></li>
            </ul>
          </div>

          {/* Quick Navigation & Admin */}
          <div>
            <h5 className="text-sm font-bold text-white tracking-wide uppercase font-mono text-amber-400 mb-4">
              Portal Access
            </h5>
            <ul className="space-y-2 text-xs">
              <li><button onClick={() => setCurrentView('home')} className="text-slate-400 hover:text-white">🏠 Home</button></li>
              <li><button onClick={() => setCurrentView('states')} className="text-slate-400 hover:text-white">🇮🇳 States Directory</button></li>
              <li><button onClick={() => setCurrentView('cities')} className="text-slate-400 hover:text-white">📍 City Guides</button></li>
              <li><button onClick={() => setCurrentView('my-bookings')} className="text-slate-400 hover:text-white">📋 My Bookings & Vouchers</button></li>
              <li><button onClick={() => setCurrentView('wishlist')} className="text-slate-400 hover:text-white">❤️ Saved Wishlist</button></li>
              <li><button onClick={() => setCurrentView('account')} className="text-slate-400 hover:text-white">👤 Profile & KYC</button></li>
              <li className="pt-2">
                <button 
                  onClick={() => setCurrentView('admin')} 
                  className="px-3 py-1 rounded bg-amber-950/80 text-amber-300 border border-amber-600/40 hover:bg-amber-900/60 font-semibold"
                >
                  👨💼 Admin Portal (Management)
                </button>
              </li>
            </ul>
          </div>
        </div>

        {/* Payment Partners & Badges */}
        <div className="mt-12 pt-8 border-t border-slate-800/80 flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex flex-wrap items-center gap-3">
            <span className="text-[11px] text-slate-500 font-semibold uppercase tracking-wider">Accepted Indian Payments:</span>
            <div className="flex items-center gap-2">
              <span className="px-2 py-0.5 rounded bg-slate-900 border border-slate-700 text-[11px] font-bold text-white">UPI / GPay</span>
              <span className="px-2 py-0.5 rounded bg-slate-900 border border-slate-700 text-[11px] font-bold text-white">PhonePe</span>
              <span className="px-2 py-0.5 rounded bg-slate-900 border border-slate-700 text-[11px] font-bold text-white">Paytm</span>
              <span className="px-2 py-0.5 rounded bg-slate-900 border border-slate-700 text-[11px] font-bold text-orange-400">RuPay</span>
              <span className="px-2 py-0.5 rounded bg-slate-900 border border-slate-700 text-[11px] font-bold text-blue-400">Visa / Mastercard</span>
              <span className="px-2 py-0.5 rounded bg-slate-900 border border-slate-700 text-[11px] font-bold text-emerald-400">NetBanking</span>
            </div>
          </div>

          <p className="text-xs text-slate-500 text-center sm:text-right">
            © 2026 BharatStays Technologies India Pvt. Ltd. All rights reserved.
          </p>
        </div>
      </div>
    </footer>
  );
};
