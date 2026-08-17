import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import { 
  Search, 
  MapPin, 
  Calendar, 
  Users, 
  Building2, 
  Sparkles, 
  ChevronDown, 
  Plus, 
  Minus 
} from 'lucide-react';

export const HeroSearch: React.FC = () => {
  const { states, cities, searchParams, setSearchParams, handleSearch } = useApp();
  
  const [isGuestDropdownOpen, setIsGuestDropdownOpen] = useState(false);
  const [activeCategory, setActiveCategory] = useState<string>('');

  const calculateNights = () => {
    try {
      const d1 = new Date(searchParams.checkIn);
      const d2 = new Date(searchParams.checkOut);
      const diffTime = Math.abs(d2.getTime() - d1.getTime());
      const nights = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
      return isNaN(nights) || nights <= 0 ? 1 : nights;
    } catch {
      return 1;
    }
  };

  const handleDestinationChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const val = e.target.value;
    if (val.startsWith('state:')) {
      const stateName = val.replace('state:', '');
      setSearchParams(prev => ({ ...prev, state: stateName, city: '' }));
    } else if (val.startsWith('city:')) {
      const cityName = val.replace('city:', '');
      const matchedCity = cities.find(c => c.name === cityName);
      setSearchParams(prev => ({
        ...prev,
        city: cityName,
        state: matchedCity ? matchedCity.stateName : ''
      }));
    } else {
      setSearchParams(prev => ({ ...prev, state: '', city: '' }));
    }
  };

  const onSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    handleSearch({ category: activeCategory });
  };

  const categories = [
    { label: 'All Stays', value: '' },
    { label: '🏰 Heritage Palaces', value: 'Heritage Palace' },
    { label: '🏔️ Hill Resorts', value: 'Hill Resort' },
    { label: '🌊 Beachside', value: 'Beachside' },
    { label: '🛕 Spiritual & Temple', value: 'Spiritual & Temple' },
    { label: '⭐ 5-Star Luxury', value: '5 Star Luxury' }
  ];

  return (
    <div className="relative bg-slate-900 text-white pt-12 pb-20 px-4 sm:px-6 lg:px-8 overflow-hidden">
      {/* Background Ambience Image */}
      <div 
        className="absolute inset-0 bg-cover bg-center opacity-25 mix-blend-luminosity scale-105 transition-transform duration-1000"
        style={{
          backgroundImage: 'url("https://images.unsplash.com/photo-1599661046289-e31897846e41?auto=format&fit=crop&w=1800&q=80")'
        }}
      />
      <div className="absolute inset-0 bg-linear-to-b from-slate-950/80 via-slate-900/90 to-slate-950"></div>

      <div className="relative max-w-7xl mx-auto text-center space-y-4">
        
        {/* Badges */}
        <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-linear-to-r from-orange-500/20 via-amber-500/20 to-emerald-500/20 border border-orange-400/30 text-amber-300 text-xs font-semibold backdrop-blur-md">
          <span>🇮🇳</span>
          <span>Explore 28 States & Union Territories Across India</span>
          <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse"></span>
        </div>

        {/* Hero Title */}
        <h1 className="text-3xl sm:text-4xl md:text-5xl lg:text-6xl font-black tracking-tight text-white font-serif max-w-4xl mx-auto leading-tight">
          Discover the Magic of <span className="bg-linear-to-r from-orange-400 via-amber-300 to-emerald-400 bg-clip-text text-transparent">Indian Hospitality</span>
        </h1>
        <p className="text-sm sm:text-base text-slate-300 max-w-2xl mx-auto font-normal">
          Book royal palaces in Rajasthan, tea retreats in Kerala & Tamil Nadu, vibrant beach villas in Goa, and sacred ghats of Kashi.
        </p>

        {/* Category Pills */}
        <div className="flex flex-wrap items-center justify-center gap-2 pt-2">
          {categories.map((cat) => (
            <button
              key={cat.label}
              onClick={() => {
                setActiveCategory(cat.value);
                setSearchParams(prev => ({ ...prev, category: cat.value }));
              }}
              className={`px-3 py-1.5 rounded-full text-xs font-semibold transition-all ${
                activeCategory === cat.value
                  ? 'bg-orange-500 text-white shadow-md shadow-orange-900/40 border border-orange-400'
                  : 'bg-white/10 hover:bg-white/20 text-slate-200 border border-white/10'
              }`}
            >
              {cat.label}
            </button>
          ))}
        </div>

        {/* Search Box Card */}
        <div className="pt-4">
          <form
            onSubmit={onSearchSubmit}
            className="bg-white text-slate-800 p-4 sm:p-5 rounded-2xl sm:rounded-3xl shadow-2xl border border-orange-100 max-w-7xl mx-auto text-left"
          >
            <div className="grid grid-cols-1 md:grid-cols-12 gap-3 sm:gap-4 items-stretch">
              
              {/* Destination Select */}
              <div className="md:col-span-4 p-3 rounded-xl bg-slate-50 border border-slate-200 hover:border-orange-400 transition-colors">
                <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-500 mb-1 flex items-center gap-1.5">
                  <MapPin className="w-3.5 h-3.5 text-orange-600" />
                  <span>Destination (State / City)</span>
                </label>
                <select
                  value={
                    searchParams.city
                      ? `city:${searchParams.city}`
                      : searchParams.state
                      ? `state:${searchParams.state}`
                      : ''
                  }
                  onChange={handleDestinationChange}
                  className="w-full bg-transparent font-bold text-slate-900 text-sm focus:outline-hidden cursor-pointer"
                >
                  <option value="">All India (Search Everywhere)</option>
                  <optgroup label="── 🇮🇳 Popular States ──">
                    {states.map((s) => (
                      <option key={s.id} value={`state:${s.name}`}>
                        {s.name} ({s.hotelCount} Stays)
                      </option>
                    ))}
                  </optgroup>
                  <optgroup label="── 📍 Top Cities ──">
                    {cities.map((c) => (
                      <option key={c.id} value={`city:${c.name}`}>
                        {c.name}, {c.stateName}
                      </option>
                    ))}
                  </optgroup>
                </select>
              </div>

              {/* Dates Picker */}
              <div className="md:col-span-4 p-3 rounded-xl bg-slate-50 border border-slate-200 hover:border-orange-400 transition-colors">
                <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-500 mb-1 flex items-center justify-between">
                  <span className="flex items-center gap-1.5">
                    <Calendar className="w-3.5 h-3.5 text-emerald-600" />
                    <span>Check-in — Check-out</span>
                  </span>
                  <span className="text-[10px] font-bold text-emerald-700 bg-emerald-100 px-1.5 py-0.2 rounded">
                    {calculateNights()} Night{calculateNights() > 1 ? 's' : ''}
                  </span>
                </label>
                <div className="grid grid-cols-2 gap-2">
                  <input
                    type="date"
                    value={searchParams.checkIn}
                    onChange={(e) => setSearchParams(prev => ({ ...prev, checkIn: e.target.value }))}
                    className="w-full bg-transparent text-sm font-bold text-slate-900 focus:outline-hidden cursor-pointer"
                  />
                  <input
                    type="date"
                    value={searchParams.checkOut}
                    onChange={(e) => setSearchParams(prev => ({ ...prev, checkOut: e.target.value }))}
                    className="w-full bg-transparent text-sm font-bold text-slate-900 focus:outline-hidden cursor-pointer"
                  />
                </div>
              </div>

              {/* Guests & Rooms */}
              <div className="md:col-span-2 relative p-3 rounded-xl bg-slate-50 border border-slate-200 hover:border-orange-400 transition-colors">
                <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-500 mb-1 flex items-center gap-1.5">
                  <Users className="w-3.5 h-3.5 text-amber-600" />
                  <span>Guests</span>
                </label>
                <button
                  type="button"
                  onClick={() => setIsGuestDropdownOpen(!isGuestDropdownOpen)}
                  className="w-full text-left flex items-center justify-between text-sm font-bold text-slate-900"
                >
                  <span>{searchParams.adults + searchParams.children} Guests, {searchParams.roomsCount} Rm</span>
                  <ChevronDown className="w-3.5 h-3.5 text-slate-400" />
                </button>

                {isGuestDropdownOpen && (
                  <div 
                    className="absolute left-0 top-full mt-2 w-64 bg-white rounded-2xl shadow-xl border border-slate-200 p-4 z-50 animate-in fade-in zoom-in-95 duration-150"
                    onMouseLeave={() => setIsGuestDropdownOpen(false)}
                  >
                    {/* Adults */}
                    <div className="flex items-center justify-between py-2 border-b border-slate-100">
                      <div>
                        <p className="text-xs font-bold text-slate-800">Adults</p>
                        <p className="text-[10px] text-slate-400">Ages 12+</p>
                      </div>
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => setSearchParams(p => ({ ...p, adults: Math.max(1, p.adults - 1) }))}
                          className="w-7 h-7 rounded-lg bg-slate-100 text-slate-600 flex items-center justify-center hover:bg-slate-200"
                        >
                          <Minus className="w-3 h-3" />
                        </button>
                        <span className="text-xs font-bold w-4 text-center">{searchParams.adults}</span>
                        <button
                          type="button"
                          onClick={() => setSearchParams(p => ({ ...p, adults: p.adults + 1 }))}
                          className="w-7 h-7 rounded-lg bg-slate-100 text-slate-600 flex items-center justify-center hover:bg-slate-200"
                        >
                          <Plus className="w-3 h-3" />
                        </button>
                      </div>
                    </div>

                    {/* Children */}
                    <div className="flex items-center justify-between py-2 border-b border-slate-100">
                      <div>
                        <p className="text-xs font-bold text-slate-800">Children</p>
                        <p className="text-[10px] text-slate-400">Ages 0 - 11</p>
                      </div>
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => setSearchParams(p => ({ ...p, children: Math.max(0, p.children - 1) }))}
                          className="w-7 h-7 rounded-lg bg-slate-100 text-slate-600 flex items-center justify-center hover:bg-slate-200"
                        >
                          <Minus className="w-3 h-3" />
                        </button>
                        <span className="text-xs font-bold w-4 text-center">{searchParams.children}</span>
                        <button
                          type="button"
                          onClick={() => setSearchParams(p => ({ ...p, children: p.children + 1 }))}
                          className="w-7 h-7 rounded-lg bg-slate-100 text-slate-600 flex items-center justify-center hover:bg-slate-200"
                        >
                          <Plus className="w-3 h-3" />
                        </button>
                      </div>
                    </div>

                    {/* Rooms */}
                    <div className="flex items-center justify-between py-2">
                      <div>
                        <p className="text-xs font-bold text-slate-800">Rooms</p>
                        <p className="text-[10px] text-slate-400">Total units</p>
                      </div>
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => setSearchParams(p => ({ ...p, roomsCount: Math.max(1, p.roomsCount - 1) }))}
                          className="w-7 h-7 rounded-lg bg-slate-100 text-slate-600 flex items-center justify-center hover:bg-slate-200"
                        >
                          <Minus className="w-3 h-3" />
                        </button>
                        <span className="text-xs font-bold w-4 text-center">{searchParams.roomsCount}</span>
                        <button
                          type="button"
                          onClick={() => setSearchParams(p => ({ ...p, roomsCount: p.roomsCount + 1 }))}
                          className="w-7 h-7 rounded-lg bg-slate-100 text-slate-600 flex items-center justify-center hover:bg-slate-200"
                        >
                          <Plus className="w-3 h-3" />
                        </button>
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={() => setIsGuestDropdownOpen(false)}
                      className="w-full mt-2 py-1.5 bg-orange-600 text-white rounded-lg text-xs font-bold"
                    >
                      Done
                    </button>
                  </div>
                )}
              </div>

              {/* Submit Button */}
              <div className="md:col-span-2 flex">
                <button
                  type="submit"
                  id="hero-search-submit-btn"
                  className="w-full h-full min-h-[58px] bg-linear-to-r from-orange-600 via-amber-600 to-emerald-600 hover:from-orange-700 hover:to-emerald-700 text-white font-bold rounded-xl shadow-lg hover:shadow-xl transition-all flex items-center justify-center gap-2 text-sm group cursor-pointer"
                >
                  <Search className="w-4 h-4 group-hover:scale-110 transition-transform" />
                  <span>Search Stays</span>
                </button>
              </div>

            </div>
          </form>
        </div>

      </div>
    </div>
  );
};
