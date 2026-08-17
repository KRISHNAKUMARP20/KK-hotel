import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import { CityInfo } from '../../types';
import { 
  MapPin, 
  Search, 
  UtensilsCrossed, 
  Train, 
  Plane, 
  Sparkles, 
  ArrowRight,
  Compass
} from 'lucide-react';

export const CitiesView: React.FC = () => {
  const { cities, navigateToCity, hotels } = useApp();
  const [selectedType, setSelectedType] = useState<string>('All');
  const [searchTerm, setSearchTerm] = useState<string>('');

  const cityTypes = [
    'All',
    'Heritage',
    'Hill Station',
    'Beach',
    'Spiritual',
    'Metropolis',
    'Backwaters'
  ];

  const filteredCities = cities.filter(c => {
    const matchesType = selectedType === 'All' || c.popularType === selectedType;
    const matchesSearch = c.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                          c.stateName.toLowerCase().includes(searchTerm.toLowerCase()) ||
                          c.description.toLowerCase().includes(searchTerm.toLowerCase()) ||
                          c.famousAttractions.some(a => a.toLowerCase().includes(searchTerm.toLowerCase()));
    return matchesType && matchesSearch;
  });

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-10">
      
      {/* Top Banner */}
      <div className="bg-linear-to-r from-emerald-800 via-teal-700 to-slate-900 rounded-3xl p-8 sm:p-12 text-white shadow-xl relative overflow-hidden">
        <div className="max-w-3xl space-y-3 relative z-10">
          <div className="inline-flex items-center gap-1.5 bg-white/20 backdrop-blur-md px-3 py-1 rounded-full text-xs font-bold">
            <MapPin className="w-3.5 h-3.5 text-amber-300" />
            <span>Iconic Indian City Hubs</span>
          </div>
          <h1 className="text-3xl sm:text-4xl lg:text-5xl font-black font-serif tracking-tight">
            Discover Top Cities Across India
          </h1>
          <p className="text-sm sm:text-base text-emerald-100 max-w-2xl leading-relaxed">
            Find the perfect accommodation with local culinary recommendations, airport/train station connectivity, and famous heritage landmarks.
          </p>
        </div>
      </div>

      {/* Filter and Search Bar */}
      <div className="flex flex-col md:flex-row items-center justify-between gap-4 bg-white p-4 rounded-2xl border border-slate-200 shadow-xs">
        
        {/* Type Tabs */}
        <div className="flex flex-wrap items-center gap-1.5 w-full md:w-auto">
          {cityTypes.map((type) => (
            <button
              key={type}
              onClick={() => setSelectedType(type)}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all ${
                selectedType === type
                  ? 'bg-emerald-700 text-white shadow-xs'
                  : 'bg-slate-100 hover:bg-slate-200 text-slate-700'
              }`}
            >
              {type === 'Heritage' && '🏰 '}
              {type === 'Hill Station' && '🏔️ '}
              {type === 'Beach' && '🌊 '}
              {type === 'Spiritual' && '🛕 '}
              {type === 'Metropolis' && '🏙️ '}
              {type === 'Backwaters' && '🛶 '}
              {type}
            </button>
          ))}
        </div>

        {/* Search */}
        <div className="relative w-full md:w-72">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
          <input
            type="text"
            placeholder="Search city (e.g. Chennai, Jaipur, Munnar)..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-10 pr-4 py-2 text-xs rounded-xl border border-slate-300 text-slate-800 focus:ring-2 focus:ring-emerald-500 focus:outline-hidden"
          />
        </div>
      </div>

      {/* Cities Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {filteredCities.map((city) => {
          const actualHotelCount = hotels.filter(h => h.cityName.toLowerCase() === city.name.toLowerCase()).length || city.hotelCount;

          return (
            <div
              key={city.id}
              id={`city-card-${city.id}`}
              className="group bg-white rounded-2xl border border-slate-200 hover:border-emerald-500 shadow-xs hover:shadow-xl transition-all duration-300 overflow-hidden flex flex-col justify-between"
            >
              {/* City Photo */}
              <div className="relative h-48 overflow-hidden bg-slate-100">
                <img
                  src={city.image}
                  alt={city.name}
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                />
                <div className="absolute inset-0 bg-linear-to-t from-black/80 via-black/30 to-transparent pointer-events-none" />

                <div className="absolute top-3 left-3">
                  <span className="px-2.5 py-1 rounded-full text-[10px] font-bold bg-white/90 text-slate-900 backdrop-blur-md shadow-xs">
                    {city.popularType}
                  </span>
                </div>

                <div className="absolute bottom-3 left-3 right-3 text-white">
                  <h3 className="text-xl font-bold font-serif leading-tight">{city.name}</h3>
                  <p className="text-xs text-emerald-300 mt-0.5">{city.stateName}</p>
                </div>
              </div>

              {/* City Info */}
              <div className="p-5 flex-1 flex flex-col justify-between space-y-4">
                <p className="text-xs text-slate-600 leading-relaxed line-clamp-2">
                  {city.description}
                </p>

                {/* Famous Food & Culinary Specialties */}
                <div className="bg-amber-50/70 p-3 rounded-xl border border-amber-200/60">
                  <div className="flex items-center gap-1.5 text-[11px] font-bold text-amber-900 mb-1">
                    <UtensilsCrossed className="w-3.5 h-3.5 text-amber-700" />
                    <span>Must-Try Local Flavours:</span>
                  </div>
                  <p className="text-xs text-amber-950 font-medium">
                    {city.localFood.join(' • ')}
                  </p>
                </div>

                {/* Transit Connectivity */}
                <div className="space-y-1 text-[11px] text-slate-500">
                  <div className="flex items-center gap-1.5">
                    <Train className="w-3.5 h-3.5 text-orange-600 shrink-0" />
                    <span className="truncate">Station: <strong>{city.railwayJunction}</strong></span>
                  </div>
                  {city.airportCode && (
                    <div className="flex items-center gap-1.5">
                      <Plane className="w-3.5 h-3.5 text-sky-600 shrink-0" />
                      <span>Airport: <strong>Code [{city.airportCode}]</strong></span>
                    </div>
                  )}
                </div>

                {/* Action */}
                <button
                  onClick={() => navigateToCity(city)}
                  className="w-full py-2.5 bg-emerald-700 hover:bg-emerald-800 text-white rounded-xl text-xs font-bold shadow-xs hover:shadow-md transition-all flex items-center justify-center gap-2 group-hover:gap-3"
                >
                  <span>View Hotels in {city.name} ({actualHotelCount}+)</span>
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
