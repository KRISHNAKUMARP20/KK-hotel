import React, { useState, useMemo } from 'react';
import { useApp } from '../../context/AppContext';
import { HotelCard } from './HotelCard';
import { 
  Search, 
  Filter, 
  SlidersHorizontal, 
  MapPin, 
  Building2, 
  X, 
  Sparkles, 
  RotateCcw,
  Check
} from 'lucide-react';

export const HotelsListView: React.FC = () => {
  const { 
    hotels, 
    states, 
    cities, 
    searchParams, 
    setSearchParams, 
    formatPrice 
  } = useApp();

  const [searchTerm, setSearchTerm] = useState('');
  const [maxPrice, setMaxPrice] = useState<number>(50000);
  const [minRating, setMinRating] = useState<number>(0);
  const [selectedCategory, setSelectedCategory] = useState<string>(searchParams.category || '');
  const [selectedState, setSelectedState] = useState<string>(searchParams.state || '');
  const [selectedCity, setSelectedCity] = useState<string>(searchParams.city || '');
  const [onlyPureVeg, setOnlyPureVeg] = useState<boolean>(false);
  const [onlyTempleAssistance, setOnlyTempleAssistance] = useState<boolean>(false);
  const [onlyCoupleFriendly, setOnlyCoupleFriendly] = useState<boolean>(false);
  const [sortBy, setSortBy] = useState<'featured' | 'price-asc' | 'price-desc' | 'rating'>('featured');
  const [isFilterDrawerOpen, setIsFilterDrawerOpen] = useState(false);

  // Sync state if searchParams change
  React.useEffect(() => {
    if (searchParams.state) setSelectedState(searchParams.state);
    if (searchParams.city) setSelectedCity(searchParams.city);
    if (searchParams.category) setSelectedCategory(searchParams.category);
  }, [searchParams]);

  // Filter computation
  const filteredHotels = useMemo(() => {
    return hotels
      .filter((h) => {
        if (!h.isActive) return false;

        const matchesSearch = 
          !searchTerm ||
          h.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
          h.cityName.toLowerCase().includes(searchTerm.toLowerCase()) ||
          h.stateName.toLowerCase().includes(searchTerm.toLowerCase()) ||
          h.description.toLowerCase().includes(searchTerm.toLowerCase()) ||
          h.facilities.some(f => f.toLowerCase().includes(searchTerm.toLowerCase()));

        const matchesState = !selectedState || h.stateName.toLowerCase() === selectedState.toLowerCase();
        const matchesCity = !selectedCity || h.cityName.toLowerCase() === selectedCity.toLowerCase();
        const matchesCategory = !selectedCategory || h.category === selectedCategory;
        const matchesPrice = h.priceStartingFrom <= maxPrice;
        const matchesRating = h.rating >= minRating;
        const matchesPureVeg = !onlyPureVeg || h.pureVegAvailable;
        const matchesTemple = !onlyTempleAssistance || h.templeDarshanAssistance;
        const matchesCouple = !onlyCoupleFriendly || h.coupleFriendly;

        return (
          matchesSearch &&
          matchesState &&
          matchesCity &&
          matchesCategory &&
          matchesPrice &&
          matchesRating &&
          matchesPureVeg &&
          matchesTemple &&
          matchesCouple
        );
      })
      .sort((a, b) => {
        if (sortBy === 'price-asc') return a.priceStartingFrom - b.priceStartingFrom;
        if (sortBy === 'price-desc') return b.priceStartingFrom - a.priceStartingFrom;
        if (sortBy === 'rating') return b.rating - a.rating;
        return (b.featured ? 1 : 0) - (a.featured ? 1 : 0);
      });
  }, [
    hotels,
    searchTerm,
    selectedState,
    selectedCity,
    selectedCategory,
    maxPrice,
    minRating,
    onlyPureVeg,
    onlyTempleAssistance,
    onlyCoupleFriendly,
    sortBy
  ]);

  const resetAllFilters = () => {
    setSearchTerm('');
    setSelectedState('');
    setSelectedCity('');
    setSelectedCategory('');
    setMaxPrice(50000);
    setMinRating(0);
    setOnlyPureVeg(false);
    setOnlyTempleAssistance(false);
    setOnlyCoupleFriendly(false);
    setSortBy('featured');
    setSearchParams(prev => ({ ...prev, state: '', city: '', category: '' }));
  };

  const categories = [
    'Heritage Palace',
    '5 Star Luxury',
    'Hill Resort',
    'Beachside',
    'Spiritual & Temple',
    'Boutique Stay',
    'Business Hotel'
  ];

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      
      {/* Header Banner */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-slate-200 pb-6">
        <div>
          <div className="flex items-center gap-1.5 text-xs font-bold text-orange-600 uppercase tracking-widest mb-1">
            <span>🇮🇳</span>
            <span>All India Hotel Inventory</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-black text-slate-900 font-serif">
            {selectedState ? `Hotels in ${selectedState}` : selectedCity ? `Hotels in ${selectedCity}` : 'Explore Hotels & Resorts Across India'}
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 mt-1">
            Showing <strong>{filteredHotels.length}</strong> available properties with instant booking confirmation
          </p>
        </div>

        {/* Quick Search & Sort Bar */}
        <div className="flex items-center gap-2 flex-wrap">
          <div className="relative w-full sm:w-64">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-2.5" />
            <input
              type="text"
              placeholder="Search hotel name or landmark..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-9 pr-3 py-2 text-xs rounded-xl border border-slate-300 text-slate-800 focus:ring-2 focus:ring-orange-500 focus:outline-hidden"
            />
          </div>

          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value as any)}
            className="px-3 py-2 text-xs font-semibold rounded-xl border border-slate-300 bg-white text-slate-700 focus:ring-2 focus:ring-orange-500 focus:outline-hidden cursor-pointer"
          >
            <option value="featured">Sort: Featured & Best Deals</option>
            <option value="price-asc">Price: Low to High (₹)</option>
            <option value="price-desc">Price: High to Low (₹)</option>
            <option value="rating">Highest Guest Rating</option>
          </select>

          <button
            onClick={() => setIsFilterDrawerOpen(!isFilterDrawerOpen)}
            className="lg:hidden px-3 py-2 text-xs font-bold bg-orange-600 text-white rounded-xl flex items-center gap-1.5"
          >
            <SlidersHorizontal className="w-3.5 h-3.5" />
            <span>Filters</span>
          </button>
        </div>
      </div>

      {/* Main Grid: Filters Sidebar + Hotels List */}
      <div className="grid grid-cols-1 lg:grid-cols-4 gap-8 items-start">
        
        {/* Left Filters Sidebar (Desktop + Mobile Drawer) */}
        <aside className={`lg:block ${isFilterDrawerOpen ? 'fixed inset-0 z-50 bg-white p-6 overflow-y-auto' : 'hidden'} lg:static lg:bg-transparent lg:p-0`}>
          
          <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs space-y-6">
            
            {/* Header / Reset */}
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <div className="flex items-center gap-2 font-bold text-slate-900 text-sm">
                <SlidersHorizontal className="w-4 h-4 text-orange-600" />
                <span>Filters</span>
              </div>
              <div className="flex items-center gap-2">
                <button
                  onClick={resetAllFilters}
                  className="text-xs text-orange-600 hover:text-orange-800 font-bold flex items-center gap-1"
                >
                  <RotateCcw className="w-3 h-3" />
                  <span>Reset</span>
                </button>
                {isFilterDrawerOpen && (
                  <button
                    onClick={() => setIsFilterDrawerOpen(false)}
                    className="p-1 rounded-lg bg-slate-100 text-slate-600 lg:hidden"
                  >
                    <X className="w-4 h-4" />
                  </button>
                )}
              </div>
            </div>

            {/* Filter by State */}
            <div>
              <label className="block text-xs font-bold text-slate-800 uppercase tracking-wider mb-2">
                State
              </label>
              <select
                value={selectedState}
                onChange={(e) => {
                  setSelectedState(e.target.value);
                  setSelectedCity('');
                }}
                className="w-full p-2.5 text-xs rounded-xl border border-slate-300 bg-slate-50 font-medium text-slate-800 focus:ring-2 focus:ring-orange-500 focus:outline-hidden"
              >
                <option value="">All States of India</option>
                {states.map((s) => (
                  <option key={s.id} value={s.name}>{s.name}</option>
                ))}
              </select>
            </div>

            {/* Filter by City */}
            <div>
              <label className="block text-xs font-bold text-slate-800 uppercase tracking-wider mb-2">
                City / Destination
              </label>
              <select
                value={selectedCity}
                onChange={(e) => setSelectedCity(e.target.value)}
                className="w-full p-2.5 text-xs rounded-xl border border-slate-300 bg-slate-50 font-medium text-slate-800 focus:ring-2 focus:ring-orange-500 focus:outline-hidden"
              >
                <option value="">All Cities</option>
                {cities
                  .filter(c => !selectedState || c.stateName.toLowerCase() === selectedState.toLowerCase())
                  .map((c) => (
                    <option key={c.id} value={c.name}>{c.name} ({c.stateName})</option>
                  ))}
              </select>
            </div>

            {/* Filter by Category */}
            <div>
              <label className="block text-xs font-bold text-slate-800 uppercase tracking-wider mb-2">
                Stay Category
              </label>
              <div className="space-y-1.5">
                <button
                  onClick={() => setSelectedCategory('')}
                  className={`w-full text-left px-3 py-1.5 text-xs rounded-lg font-medium transition-colors flex items-center justify-between ${
                    !selectedCategory ? 'bg-orange-50 text-orange-700 font-bold' : 'text-slate-600 hover:bg-slate-50'
                  }`}
                >
                  <span>All Categories</span>
                  {!selectedCategory && <Check className="w-3.5 h-3.5" />}
                </button>
                {categories.map((cat) => (
                  <button
                    key={cat}
                    onClick={() => setSelectedCategory(cat === selectedCategory ? '' : cat)}
                    className={`w-full text-left px-3 py-1.5 text-xs rounded-lg font-medium transition-colors flex items-center justify-between ${
                      selectedCategory === cat ? 'bg-orange-50 text-orange-700 font-bold' : 'text-slate-600 hover:bg-slate-50'
                    }`}
                  >
                    <span>{cat}</span>
                    {selectedCategory === cat && <Check className="w-3.5 h-3.5" />}
                  </button>
                ))}
              </div>
            </div>

            {/* Price Range Slider */}
            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label className="text-xs font-bold text-slate-800 uppercase tracking-wider">
                  Max Budget / Night
                </label>
                <span className="text-xs font-bold text-orange-600 font-mono">
                  {formatPrice(maxPrice)}
                </span>
              </div>
              <input
                type="range"
                min={3000}
                max={60000}
                step={2000}
                value={maxPrice}
                onChange={(e) => setMaxPrice(Number(e.target.value))}
                className="w-full accent-orange-600 cursor-pointer"
              />
              <div className="flex items-center justify-between text-[10px] text-slate-400 mt-1">
                <span>₹3,000</span>
                <span>₹60,000+</span>
              </div>
            </div>

            {/* Star Rating */}
            <div>
              <label className="block text-xs font-bold text-slate-800 uppercase tracking-wider mb-2">
                Guest Rating
              </label>
              <div className="grid grid-cols-4 gap-1.5">
                {[0, 4.0, 4.5, 4.8].map((rating) => (
                  <button
                    key={rating}
                    onClick={() => setMinRating(rating)}
                    className={`py-1.5 rounded-lg text-xs font-bold transition-all border ${
                      minRating === rating
                        ? 'bg-emerald-700 text-white border-emerald-700 shadow-2xs'
                        : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'
                    }`}
                  >
                    {rating === 0 ? 'Any' : `${rating}+ ★`}
                  </button>
                ))}
              </div>
            </div>

            {/* Indian Specific Amenities Toggles */}
            <div className="space-y-2.5 pt-2 border-t border-slate-100">
              <label className="block text-xs font-bold text-slate-800 uppercase tracking-wider mb-2">
                Special Desi Inclusions
              </label>

              <label className="flex items-center gap-2.5 text-xs text-slate-700 cursor-pointer select-none">
                <input
                  type="checkbox"
                  checked={onlyPureVeg}
                  onChange={(e) => setOnlyPureVeg(e.target.checked)}
                  className="rounded text-orange-600 focus:ring-orange-500 w-4 h-4"
                />
                <span>🌱 Pure Veg Dining Available</span>
              </label>

              <label className="flex items-center gap-2.5 text-xs text-slate-700 cursor-pointer select-none">
                <input
                  type="checkbox"
                  checked={onlyTempleAssistance}
                  onChange={(e) => setOnlyTempleAssistance(e.target.checked)}
                  className="rounded text-orange-600 focus:ring-orange-500 w-4 h-4"
                />
                <span>🛕 Temple Darshan Assistance</span>
              </label>

              <label className="flex items-center gap-2.5 text-xs text-slate-700 cursor-pointer select-none">
                <input
                  type="checkbox"
                  checked={onlyCoupleFriendly}
                  onChange={(e) => setOnlyCoupleFriendly(e.target.checked)}
                  className="rounded text-orange-600 focus:ring-orange-500 w-4 h-4"
                />
                <span>❤️ Couple & Family Friendly</span>
              </label>
            </div>

            {isFilterDrawerOpen && (
              <button
                onClick={() => setIsFilterDrawerOpen(false)}
                className="w-full py-2.5 bg-orange-600 text-white rounded-xl text-xs font-bold shadow-md"
              >
                Apply Filters ({filteredHotels.length} Results)
              </button>
            )}

          </div>

        </aside>

        {/* Right Hotels Grid Results */}
        <main className="lg:col-span-3">
          {filteredHotels.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {filteredHotels.map((hotel) => (
                <HotelCard key={hotel.id} hotel={hotel} />
              ))}
            </div>
          ) : (
            <div className="bg-white rounded-3xl border border-slate-200 p-12 text-center space-y-4 shadow-xs">
              <div className="w-16 h-16 rounded-full bg-orange-50 text-orange-600 flex items-center justify-center mx-auto text-2xl">
                🏨
              </div>
              <h3 className="text-xl font-bold text-slate-900 font-serif">No Hotels Found Matching Filters</h3>
              <p className="text-xs text-slate-500 max-w-md mx-auto">
                We couldn't find any stays matching your selected price, location, or amenity criteria. Try resetting filters to explore all Indian properties.
              </p>
              <button
                onClick={resetAllFilters}
                className="px-6 py-2.5 bg-orange-600 hover:bg-orange-700 text-white font-bold text-xs rounded-xl shadow-md transition-all"
              >
                Clear All Filters
              </button>
            </div>
          )}
        </main>

      </div>

    </div>
  );
};
