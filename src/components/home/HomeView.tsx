import React from 'react';
import { useApp } from '../../context/AppContext';
import { HeroSearch } from './HeroSearch';
import { HotelCard } from '../hotels/HotelCard';
import { 
  MapPin, 
  Sparkles, 
  ChevronRight, 
  ArrowRight, 
  Tag, 
  ShieldCheck, 
  Award, 
  Heart, 
  Coffee, 
  Compass,
  Star,
  Quote
} from 'lucide-react';
import { AVAILABLE_COUPONS } from '../../data/mockData';

export const HomeView: React.FC = () => {
  const { 
    states, 
    cities, 
    hotels, 
    setCurrentView, 
    navigateToState, 
    navigateToCity, 
    setSearchParams 
  } = useApp();

  const featuredHotels = hotels.filter(h => h.featured);

  return (
    <div className="space-y-16 pb-20">
      
      {/* 1. Hero Search Engine */}
      <HeroSearch />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-16">
        
        {/* 2. Explore India by State */}
        <section id="states-spotlight-section">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between mb-8 gap-4">
            <div>
              <div className="flex items-center gap-1.5 text-xs font-bold text-orange-600 uppercase tracking-widest mb-1">
                <span>🇮🇳</span>
                <span>Incredible India Destinations</span>
              </div>
              <h2 className="text-2xl sm:text-3xl font-black text-slate-900 font-serif">
                Explore Stays by State
              </h2>
              <p className="text-sm text-slate-500 mt-1">
                From temple gopurams of Tamil Nadu to snow peaks of Himachal and royal forts of Rajasthan
              </p>
            </div>

            <button
              onClick={() => {
                setCurrentView('states');
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
              className="inline-flex items-center gap-1.5 text-xs font-bold text-orange-600 hover:text-orange-700 bg-orange-50 px-4 py-2 rounded-xl hover:bg-orange-100 transition-colors shrink-0"
            >
              <span>View All 28 States & UTs</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>

          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
            {states.slice(0, 6).map((state) => (
              <div
                key={state.id}
                onClick={() => navigateToState(state)}
                className="group relative h-48 rounded-2xl overflow-hidden cursor-pointer shadow-xs hover:shadow-lg transition-all duration-300 transform hover:-translate-y-1"
              >
                <img
                  src={state.image}
                  alt={state.name}
                  className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
                />
                <div className="absolute inset-0 bg-linear-to-t from-black/80 via-black/30 to-transparent"></div>
                <div className="absolute bottom-3 left-3 right-3 text-white">
                  <span className="text-[10px] font-semibold text-orange-300 uppercase tracking-wider block">
                    {state.region}
                  </span>
                  <h4 className="text-sm font-bold font-serif leading-tight">{state.name}</h4>
                  <span className="text-[10px] text-slate-300 mt-0.5 block">
                    {state.hotelCount}+ Verified Stays
                  </span>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* 3. Featured & Trending Luxury Hotels */}
        <section id="featured-hotels-section">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between mb-8 gap-4">
            <div>
              <div className="flex items-center gap-1.5 text-xs font-bold text-emerald-600 uppercase tracking-widest mb-1">
                <Sparkles className="w-3.5 h-3.5" />
                <span>Handcrafted Luxury</span>
              </div>
              <h2 className="text-2xl sm:text-3xl font-black text-slate-900 font-serif">
                Featured Stays Across India
              </h2>
              <p className="text-sm text-slate-500 mt-1">
                Top rated palaces, tea plantations, and beach resorts chosen by over 50,000+ happy travelers
              </p>
            </div>

            <button
              onClick={() => {
                setCurrentView('hotels');
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
              className="inline-flex items-center gap-1.5 text-xs font-bold text-slate-700 hover:text-slate-900 bg-slate-100 hover:bg-slate-200 px-4 py-2 rounded-xl transition-colors shrink-0"
            >
              <span>Explore All Hotels</span>
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {featuredHotels.slice(0, 6).map((hotel) => (
              <HotelCard key={hotel.id} hotel={hotel} />
            ))}
          </div>
        </section>

        {/* 4. Festive Discount Codes Banner */}
        <section className="bg-linear-to-r from-orange-600 via-amber-600 to-emerald-700 rounded-3xl p-6 sm:p-10 text-white shadow-xl relative overflow-hidden">
          <div className="absolute -right-10 -bottom-10 opacity-10 pointer-events-none text-9xl">🇮🇳</div>
          <div className="relative z-10 max-w-3xl space-y-4">
            <div className="inline-flex items-center gap-1.5 bg-white/20 backdrop-blur-md px-3 py-1 rounded-full text-xs font-bold">
              <Sparkles className="w-3.5 h-3.5 text-amber-200" />
              <span>Special Indian Festive Discounts 2026</span>
            </div>
            <h3 className="text-2xl sm:text-4xl font-black font-serif">
              Save Up to 20% on Heritage Palaces & Mountain Resorts
            </h3>
            <p className="text-xs sm:text-sm text-orange-100">
              Apply coupon codes during instant checkout with zero convenience fee on all UPI & Indian card transactions.
            </p>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 pt-3">
              {AVAILABLE_COUPONS.slice(0, 3).map((coupon) => (
                <div key={coupon.code} className="bg-white/10 backdrop-blur-md border border-white/20 rounded-xl p-3 text-left">
                  <div className="flex items-center justify-between mb-1">
                    <span className="font-mono text-xs font-black tracking-wider bg-white text-orange-700 px-2 py-0.5 rounded">
                      {coupon.code}
                    </span>
                    <span className="text-[10px] font-bold bg-amber-300 text-amber-950 px-1.5 py-0.2 rounded-full">
                      {coupon.badge}
                    </span>
                  </div>
                  <p className="text-[11px] text-white/90 font-medium line-clamp-2 mt-1">
                    {coupon.description}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* 5. Curated Indian Collections */}
        <section id="collections-section">
          <div className="text-center max-w-2xl mx-auto mb-10 space-y-2">
            <div className="inline-flex items-center gap-1.5 text-xs font-bold text-orange-600 uppercase tracking-widest">
              <span>Curated Collections</span>
            </div>
            <h2 className="text-2xl sm:text-3xl font-black text-slate-900 font-serif">
              Themes Tailored for Indian Travelers
            </h2>
            <p className="text-sm text-slate-500">
              Choose your ideal holiday archetype crafted with personalized amenities
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            
            {/* 1. Heritage Palaces */}
            <div 
              onClick={() => {
                setSearchParams(prev => ({ ...prev, category: 'Heritage Palace' }));
                setCurrentView('hotels');
              }}
              className="group relative rounded-2xl overflow-hidden cursor-pointer h-72 shadow-md hover:shadow-xl transition-all"
            >
              <img 
                src="https://images.unsplash.com/photo-1599661046289-e31897846e41?auto=format&fit=crop&w=800&q=80" 
                alt="Royal Heritage Palaces"
                className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500" 
              />
              <div className="absolute inset-0 bg-linear-to-t from-black/85 via-black/40 to-transparent" />
              <div className="absolute bottom-4 left-4 right-4 text-white">
                <span className="text-2xl mb-1 block">🏰</span>
                <h4 className="text-lg font-bold font-serif">Royal Heritage Palaces</h4>
                <p className="text-xs text-slate-300 mt-1">Live like Maharajas in Udaipur, Jaipur & Mysuru</p>
                <span className="inline-flex items-center gap-1 text-[11px] font-bold text-amber-300 mt-2">
                  <span>Explore Stays</span>
                  <ChevronRight className="w-3.5 h-3.5" />
                </span>
              </div>
            </div>

            {/* 2. Misty Hill Stations */}
            <div 
              onClick={() => {
                setSearchParams(prev => ({ ...prev, category: 'Hill Resort' }));
                setCurrentView('hotels');
              }}
              className="group relative rounded-2xl overflow-hidden cursor-pointer h-72 shadow-md hover:shadow-xl transition-all"
            >
              <img 
                src="https://images.unsplash.com/photo-1596401057633-54a8fe8ef647?auto=format&fit=crop&w=800&q=80" 
                alt="Misty Hill Stations"
                className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500" 
              />
              <div className="absolute inset-0 bg-linear-to-t from-black/85 via-black/40 to-transparent" />
              <div className="absolute bottom-4 left-4 right-4 text-white">
                <span className="text-2xl mb-1 block">🏔️</span>
                <h4 className="text-lg font-bold font-serif">Hill Station Retreats</h4>
                <p className="text-xs text-slate-300 mt-1">Tea estates in Munnar, Ooty & snows of Manali</p>
                <span className="inline-flex items-center gap-1 text-[11px] font-bold text-emerald-300 mt-2">
                  <span>Explore Stays</span>
                  <ChevronRight className="w-3.5 h-3.5" />
                </span>
              </div>
            </div>

            {/* 3. Beachside & Coastal */}
            <div 
              onClick={() => {
                setSearchParams(prev => ({ ...prev, category: 'Beachside' }));
                setCurrentView('hotels');
              }}
              className="group relative rounded-2xl overflow-hidden cursor-pointer h-72 shadow-md hover:shadow-xl transition-all"
            >
              <img 
                src="https://images.unsplash.com/photo-1512343879784-a960bf40e7f2?auto=format&fit=crop&w=800&q=80" 
                alt="Beachside Villas"
                className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500" 
              />
              <div className="absolute inset-0 bg-linear-to-t from-black/85 via-black/40 to-transparent" />
              <div className="absolute bottom-4 left-4 right-4 text-white">
                <span className="text-2xl mb-1 block">🌊</span>
                <h4 className="text-lg font-bold font-serif">Coastal & Beachfront</h4>
                <p className="text-xs text-slate-300 mt-1">Sunsets in Goa, Kovalam & Chennai shores</p>
                <span className="inline-flex items-center gap-1 text-[11px] font-bold text-sky-300 mt-2">
                  <span>Explore Stays</span>
                  <ChevronRight className="w-3.5 h-3.5" />
                </span>
              </div>
            </div>

            {/* 4. Spiritual & Temple Darshan */}
            <div 
              onClick={() => {
                setSearchParams(prev => ({ ...prev, category: 'Spiritual & Temple' }));
                setCurrentView('hotels');
              }}
              className="group relative rounded-2xl overflow-hidden cursor-pointer h-72 shadow-md hover:shadow-xl transition-all"
            >
              <img 
                src="https://images.unsplash.com/photo-1561361513-2d000a50f0dc?auto=format&fit=crop&w=800&q=80" 
                alt="Spiritual & Temple"
                className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500" 
              />
              <div className="absolute inset-0 bg-linear-to-t from-black/85 via-black/40 to-transparent" />
              <div className="absolute bottom-4 left-4 right-4 text-white">
                <span className="text-2xl mb-1 block">🛕</span>
                <h4 className="text-lg font-bold font-serif">Sacred Spiritual Stays</h4>
                <p className="text-xs text-slate-300 mt-1">Varanasi Ganga Ghats, Madurai & Rameshwaram</p>
                <span className="inline-flex items-center gap-1 text-[11px] font-bold text-orange-300 mt-2">
                  <span>Explore Stays</span>
                  <ChevronRight className="w-3.5 h-3.5" />
                </span>
              </div>
            </div>

          </div>
        </section>

        {/* 6. Popular City Gateways */}
        <section id="cities-preview-section">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between mb-8 gap-4">
            <div>
              <div className="flex items-center gap-1.5 text-xs font-bold text-amber-600 uppercase tracking-widest mb-1">
                <MapPin className="w-3.5 h-3.5" />
                <span>Top City Gateways</span>
              </div>
              <h2 className="text-2xl sm:text-3xl font-black text-slate-900 font-serif">
                Popular Cities for Quick Getaways
              </h2>
            </div>

            <button
              onClick={() => {
                setCurrentView('cities');
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
              className="text-xs font-bold text-orange-600 hover:underline inline-flex items-center gap-1"
            >
              <span>View All City Guides</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>

          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {cities.slice(0, 8).map((city) => (
              <div
                key={city.id}
                onClick={() => navigateToCity(city)}
                className="p-3 bg-white rounded-2xl border border-slate-200 hover:border-orange-400 hover:shadow-md transition-all cursor-pointer flex items-center gap-3 group"
              >
                <img
                  src={city.image}
                  alt={city.name}
                  className="w-14 h-14 rounded-xl object-cover shrink-0 group-hover:scale-105 transition-transform"
                />
                <div className="min-w-0">
                  <h4 className="text-sm font-bold text-slate-900 group-hover:text-orange-600 truncate">
                    {city.name}
                  </h4>
                  <p className="text-[11px] text-slate-400 truncate">{city.stateName}</p>
                  <span className="text-[10px] font-semibold text-emerald-700 bg-emerald-50 px-1.5 py-0.2 rounded mt-1 inline-block">
                    {city.hotelCount}+ Stays
                  </span>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* 7. Verified Guest Testimonials */}
        <section className="bg-slate-50 border border-slate-200 rounded-3xl p-8 sm:p-12">
          <div className="text-center max-w-xl mx-auto mb-8">
            <h3 className="text-xl sm:text-2xl font-black text-slate-900 font-serif">
              Loved by Travelers Across Bharat
            </h3>
            <p className="text-xs text-slate-500 mt-1">Real verified stays and authentic experiences</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="bg-white p-6 rounded-2xl border border-slate-100 shadow-xs space-y-3">
              <div className="flex items-center text-amber-400 gap-0.5">
                {[...Array(5)].map((_, i) => <Star key={i} className="w-4 h-4 fill-current" />)}
              </div>
              <p className="text-xs text-slate-600 italic leading-relaxed">
                "Our stay at Taj Coromandel in Chennai was flawless. The Chettinad breakfast and filter coffee hospitality made our family pilgrimage so memorable."
              </p>
              <div className="pt-2 border-t border-slate-100 flex items-center gap-3">
                <div className="w-8 h-8 rounded-full bg-orange-100 text-orange-800 font-bold text-xs flex items-center justify-center">
                  SN
                </div>
                <div>
                  <h5 className="text-xs font-bold text-slate-800">Suresh Narayanan</h5>
                  <p className="text-[10px] text-slate-400">Coimbatore • Stayed at Taj Coromandel</p>
                </div>
              </div>
            </div>

            <div className="bg-white p-6 rounded-2xl border border-slate-100 shadow-xs space-y-3">
              <div className="flex items-center text-amber-400 gap-0.5">
                {[...Array(5)].map((_, i) => <Star key={i} className="w-4 h-4 fill-current" />)}
              </div>
              <p className="text-xs text-slate-600 italic leading-relaxed">
                "Watching the Ganga sunrise and the evening flute music on the terrace of BrijRama Palace in Kashi brought tears of joy. Outstanding service!"
              </p>
              <div className="pt-2 border-t border-slate-100 flex items-center gap-3">
                <div className="w-8 h-8 rounded-full bg-emerald-100 text-emerald-800 font-bold text-xs flex items-center justify-center">
                  AS
                </div>
                <div>
                  <h5 className="text-xs font-bold text-slate-800">Aniruddh Shastri</h5>
                  <p className="text-[10px] text-slate-400">New Delhi • Stayed in Varanasi</p>
                </div>
              </div>
            </div>

            <div className="bg-white p-6 rounded-2xl border border-slate-100 shadow-xs space-y-3">
              <div className="flex items-center text-amber-400 gap-0.5">
                {[...Array(5)].map((_, i) => <Star key={i} className="w-4 h-4 fill-current" />)}
              </div>
              <p className="text-xs text-slate-600 italic leading-relaxed">
                "Booking through BharatStays was so smooth. Paid via Google Pay with zero extra fee, and received the WhatsApp voucher with QR code instantly."
              </p>
              <div className="pt-2 border-t border-slate-100 flex items-center gap-3">
                <div className="w-8 h-8 rounded-full bg-purple-100 text-purple-800 font-bold text-xs flex items-center justify-center">
                  AP
                </div>
                <div>
                  <h5 className="text-xs font-bold text-slate-800">Aishwarya Pillai</h5>
                  <p className="text-[10px] text-slate-400">Kochi • Stayed in Munnar</p>
                </div>
              </div>
            </div>
          </div>
        </section>

      </div>
    </div>
  );
};
