import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import { IndianRegion, StateInfo } from '../../types';
import { Map, Search, Sparkles, MapPin, Calendar, Compass, ArrowRight } from 'lucide-react';

export const StatesView: React.FC = () => {
  const { states, navigateToState, hotels } = useApp();
  const [selectedRegion, setSelectedRegion] = useState<string>('All');
  const [searchTerm, setSearchTerm] = useState<string>('');

  const regions: string[] = [
    'All',
    'South India',
    'North India',
    'West India',
    'East India',
    'Central India',
    'North-East'
  ];

  const filteredStates = states.filter(s => {
    const matchesRegion = selectedRegion === 'All' || s.region === selectedRegion;
    const matchesSearch = s.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                          s.description.toLowerCase().includes(searchTerm.toLowerCase()) ||
                          s.famousFor.some(f => f.toLowerCase().includes(searchTerm.toLowerCase()));
    return matchesRegion && matchesSearch;
  });

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-10">
      
      {/* Header Banner */}
      <div className="bg-linear-to-r from-orange-600 via-amber-600 to-emerald-700 rounded-3xl p-8 sm:p-12 text-white shadow-xl relative overflow-hidden">
        <div className="max-w-3xl space-y-3 relative z-10">
          <div className="inline-flex items-center gap-1.5 bg-white/20 backdrop-blur-md px-3 py-1 rounded-full text-xs font-bold">
            <span>🇮🇳</span>
            <span>28 States & 8 Union Territories</span>
          </div>
          <h1 className="text-3xl sm:text-4xl lg:text-5xl font-black font-serif tracking-tight">
            Explore India State by State
          </h1>
          <p className="text-sm sm:text-base text-orange-100 max-w-2xl leading-relaxed">
            Discover the unique architecture, culture, cuisine, and handcrafted hotels across Tamil Nadu, Kerala, Karnataka, Maharashtra, Rajasthan, and beyond.
          </p>
        </div>
      </div>

      {/* Filters & Search Toolbar */}
      <div className="flex flex-col md:flex-row items-center justify-between gap-4 bg-white p-4 rounded-2xl border border-slate-200 shadow-xs">
        
        {/* Region Tabs */}
        <div className="flex flex-wrap items-center gap-1.5 w-full md:w-auto">
          {regions.map((region) => (
            <button
              key={region}
              onClick={() => setSelectedRegion(region)}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all ${
                selectedRegion === region
                  ? 'bg-orange-600 text-white shadow-xs'
                  : 'bg-slate-100 hover:bg-slate-200 text-slate-700'
              }`}
            >
              {region}
            </button>
          ))}
        </div>

        {/* Search Input */}
        <div className="relative w-full md:w-72">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
          <input
            type="text"
            placeholder="Search state (e.g. Tamil Nadu, Kerala)..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-10 pr-4 py-2 text-xs rounded-xl border border-slate-300 text-slate-800 focus:ring-2 focus:ring-orange-500 focus:outline-hidden"
          />
        </div>
      </div>

      {/* States Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {filteredStates.map((state) => {
          const actualHotelCount = hotels.filter(h => h.stateName.toLowerCase() === state.name.toLowerCase()).length || state.hotelCount;

          return (
            <div
              key={state.id}
              id={`state-card-${state.id}`}
              className="group bg-white rounded-2xl border border-slate-200 hover:border-orange-400 shadow-xs hover:shadow-xl transition-all duration-300 overflow-hidden flex flex-col justify-between"
            >
              {/* State Cover Image */}
              <div className="relative h-52 overflow-hidden bg-slate-100">
                <img
                  src={state.image}
                  alt={state.name}
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                />
                <div className="absolute inset-0 bg-linear-to-t from-black/80 via-black/30 to-transparent pointer-events-none" />

                <div className="absolute top-3 left-3">
                  <span className="px-2.5 py-1 rounded-full text-[10px] font-bold bg-white/90 text-slate-900 backdrop-blur-md shadow-xs">
                    {state.region}
                  </span>
                </div>

                <div className="absolute bottom-3 left-3 right-3 text-white">
                  <h3 className="text-xl font-bold font-serif leading-tight">{state.name}</h3>
                  <p className="text-xs text-orange-200 mt-0.5 line-clamp-1">{state.tagline}</p>
                </div>
              </div>

              {/* State Details */}
              <div className="p-5 flex-1 flex flex-col justify-between space-y-4">
                <p className="text-xs text-slate-600 leading-relaxed line-clamp-3">
                  {state.description}
                </p>

                {/* Famous For Chips */}
                <div>
                  <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block mb-1.5">
                    Famous Highlights & Attractions:
                  </span>
                  <div className="flex flex-wrap gap-1">
                    {state.famousFor.map((item, idx) => (
                      <span
                        key={idx}
                        className="px-2 py-0.5 rounded-md text-[10px] font-medium bg-orange-50 text-orange-800 border border-orange-200/60"
                      >
                        {item}
                      </span>
                    ))}
                  </div>
                </div>

                {/* Best Time & Capital */}
                <div className="pt-3 border-t border-slate-100 flex items-center justify-between text-[11px] text-slate-500">
                  <div className="flex items-center gap-1">
                    <Calendar className="w-3.5 h-3.5 text-emerald-600" />
                    <span>Best: <strong>{state.bestTimeToVisit}</strong></span>
                  </div>
                  <div className="font-semibold text-slate-700">
                    Cap: {state.capital}
                  </div>
                </div>

                {/* Action Button */}
                <button
                  onClick={() => navigateToState(state)}
                  className="w-full py-2.5 bg-orange-600 hover:bg-orange-700 text-white rounded-xl text-xs font-bold shadow-xs hover:shadow-md transition-all flex items-center justify-center gap-2 group-hover:gap-3"
                >
                  <span>Explore Hotels in {state.name} ({actualHotelCount}+)</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          );
        })}
      </div>

    </div>
  );
};
