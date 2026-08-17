import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import { Room } from '../../types';
import { 
  Star, 
  MapPin, 
  Heart, 
  ShieldCheck, 
  Check, 
  Coffee, 
  UtensilsCrossed, 
  Clock, 
  Train, 
  Plane, 
  Sparkles, 
  Users, 
  Bed, 
  Maximize2, 
  Phone, 
  Mail, 
  Share2, 
  ArrowLeft,
  X,
  MessageSquarePlus
} from 'lucide-react';

export const HotelDetailView: React.FC = () => {
  const { 
    selectedHotel, 
    setCurrentView, 
    openBookingFlow, 
    toggleWishlist, 
    isInWishlist, 
    formatPrice,
    addReview,
    currentUser,
    setIsAuthModalOpen,
    showToast
  } = useApp();

  const [activeImageIndex, setActiveImageIndex] = useState<number>(0);
  const [isLightboxOpen, setIsLightboxOpen] = useState<boolean>(false);
  const [selectedRoomFilter, setSelectedRoomFilter] = useState<string>('All');
  
  // Review form state
  const [isReviewFormOpen, setIsReviewFormOpen] = useState(false);
  const [newReviewRating, setNewReviewRating] = useState(5);
  const [newReviewTitle, setNewReviewTitle] = useState('');
  const [newReviewComment, setNewReviewComment] = useState('');
  const [newReviewType, setNewReviewType] = useState<'Solo' | 'Couple' | 'Family' | 'Business' | 'Friends'>('Couple');

  if (!selectedHotel) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-20 text-center space-y-4">
        <h2 className="text-xl font-bold text-slate-800">No hotel selected</h2>
        <button
          onClick={() => setCurrentView('hotels')}
          className="px-4 py-2 bg-orange-600 text-white rounded-xl text-xs font-bold"
        >
          Back to Hotels Directory
        </button>
      </div>
    );
  }

  const saved = isInWishlist(selectedHotel.id);

  const handleShare = () => {
    if (navigator.clipboard) {
      navigator.clipboard.writeText(window.location.href);
      showToast('success', 'Link Copied', 'Hotel link copied to clipboard.');
    }
  };

  const handleReviewSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentUser) {
      setIsAuthModalOpen(true);
      return;
    }
    addReview(selectedHotel.id, {
      hotelId: selectedHotel.id,
      userName: currentUser.name,
      userCity: currentUser.city || 'Traveler',
      rating: newReviewRating,
      title: newReviewTitle,
      comment: newReviewComment,
      ratingsBreakdown: {
        cleanliness: newReviewRating,
        food: newReviewRating,
        location: newReviewRating,
        service: newReviewRating,
        value: newReviewRating
      },
      travelerType: newReviewType,
      verifiedStay: true
    });
    setIsReviewFormOpen(false);
    setNewReviewTitle('');
    setNewReviewComment('');
  };

  const filteredRooms = selectedHotel.rooms.filter(r => {
    if (selectedRoomFilter === 'All') return true;
    return r.type === selectedRoomFilter;
  });

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-10">
      
      {/* Top Back & Action Breadcrumb */}
      <div className="flex items-center justify-between">
        <button
          onClick={() => setCurrentView('hotels')}
          className="inline-flex items-center gap-1.5 text-xs font-bold text-slate-600 hover:text-orange-600 transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back to Indian Hotels</span>
        </button>

        <div className="flex items-center gap-2">
          <button
            onClick={handleShare}
            className="p-2 rounded-xl border border-slate-200 hover:bg-slate-50 text-slate-600 text-xs font-semibold flex items-center gap-1.5 transition-colors"
          >
            <Share2 className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Share</span>
          </button>

          <button
            onClick={() => toggleWishlist(selectedHotel.id)}
            className={`p-2 rounded-xl border text-xs font-semibold flex items-center gap-1.5 transition-all ${
              saved
                ? 'bg-rose-50 border-rose-200 text-rose-600'
                : 'border-slate-200 hover:bg-slate-50 text-slate-600'
            }`}
          >
            <Heart className={`w-4 h-4 ${saved ? 'fill-rose-500 text-rose-500' : ''}`} />
            <span>{saved ? 'Saved' : 'Save to Wishlist'}</span>
          </button>
        </div>
      </div>

      {/* Hotel Title & Key Meta */}
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4 border-b border-slate-200 pb-6">
        <div>
          <div className="flex flex-wrap items-center gap-2 mb-2">
            <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-orange-100 text-orange-800 border border-orange-200">
              🇮🇳 {selectedHotel.category}
            </span>
            {selectedHotel.badge && (
              <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-emerald-100 text-emerald-800 border border-emerald-200">
                {selectedHotel.badge}
              </span>
            )}
            <span className="px-2.5 py-0.5 rounded-full text-xs font-semibold bg-slate-100 text-slate-700">
              {selectedHotel.cityName}, {selectedHotel.stateName}
            </span>
          </div>

          <h1 className="text-2xl sm:text-3xl lg:text-4xl font-black text-slate-900 font-serif leading-tight">
            {selectedHotel.name}
          </h1>
          
          <div className="flex items-center gap-2 mt-2 text-xs text-slate-500">
            <MapPin className="w-3.5 h-3.5 text-orange-600 shrink-0" />
            <span>{selectedHotel.address}, {selectedHotel.cityName}, {selectedHotel.stateName} - {selectedHotel.pincode}</span>
          </div>
        </div>

        {/* Rating & Quick Price Box */}
        <div className="flex items-center gap-4 bg-slate-50 p-4 rounded-2xl border border-slate-200 shrink-0">
          <div className="text-right">
            <span className="text-[10px] text-slate-500 block uppercase font-bold tracking-wider">Prices starting from</span>
            <div className="flex items-baseline gap-1 justify-end">
              <span className="text-2xl font-black text-slate-900 font-serif">
                {formatPrice(selectedHotel.priceStartingFrom)}
              </span>
              <span className="text-xs text-slate-500">/ night</span>
            </div>
          </div>

          <div className="border-l border-slate-200 pl-4 flex flex-col items-center">
            <div className="flex items-center gap-1 bg-emerald-600 text-white font-black px-2 py-1 rounded-lg text-sm shadow-xs">
              <Star className="w-3.5 h-3.5 fill-current" />
              <span>{selectedHotel.rating}</span>
            </div>
            <span className="text-[10px] text-slate-500 mt-0.5 font-medium">{selectedHotel.reviewCount} Reviews</span>
          </div>
        </div>
      </div>

      {/* Photo Gallery Grid with Lightbox */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-3 rounded-3xl overflow-hidden shadow-lg border border-slate-200">
        <div 
          className="md:col-span-2 relative aspect-4/3 md:aspect-auto md:h-96 overflow-hidden cursor-pointer group"
          onClick={() => {
            setActiveImageIndex(0);
            setIsLightboxOpen(true);
          }}
        >
          <img
            src={selectedHotel.images[0]}
            alt={selectedHotel.name}
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
          />
          <div className="absolute inset-0 bg-black/10 group-hover:bg-black/0 transition-colors" />
        </div>

        <div className="md:col-span-2 grid grid-cols-2 gap-3">
          {selectedHotel.images.slice(1, 4).map((img, idx) => (
            <div
              key={idx}
              className="relative aspect-4/3 md:aspect-auto md:h-[186px] overflow-hidden cursor-pointer group"
              onClick={() => {
                setActiveImageIndex(idx + 1);
                setIsLightboxOpen(true);
              }}
            >
              <img
                src={img}
                alt={`${selectedHotel.name} - ${idx + 2}`}
                className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
              />
              <div className="absolute inset-0 bg-black/10 group-hover:bg-black/0 transition-colors" />
              {idx === 2 && (
                <div className="absolute inset-0 bg-black/60 flex items-center justify-center text-white font-bold text-sm backdrop-blur-2xs">
                  <span>+ View All Photos</span>
                </div>
              )}
            </div>
          ))}
        </div>
      </div>

      {/* Lightbox Modal */}
      {isLightboxOpen && (
        <div className="fixed inset-0 z-50 bg-black/95 flex items-center justify-center p-4">
          <button
            onClick={() => setIsLightboxOpen(false)}
            className="absolute top-4 right-4 p-2 text-white/80 hover:text-white bg-white/10 rounded-full"
          >
            <X className="w-6 h-6" />
          </button>
          <img
            src={selectedHotel.images[activeImageIndex] || selectedHotel.images[0]}
            alt={selectedHotel.name}
            className="max-w-5xl max-h-[85vh] w-auto h-auto object-contain rounded-2xl shadow-2xl"
          />
          <div className="absolute bottom-6 flex gap-2">
            {selectedHotel.images.map((img, idx) => (
              <button
                key={idx}
                onClick={() => setActiveImageIndex(idx)}
                className={`w-14 h-14 rounded-xl overflow-hidden border-2 transition-all ${
                  activeImageIndex === idx ? 'border-orange-500 scale-105' : 'border-white/40 opacity-60'
                }`}
              >
                <img src={img} alt="thumb" className="w-full h-full object-cover" />
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Key Hospitality Inclusions Highlights */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 bg-orange-50/60 p-4 rounded-2xl border border-orange-200/60">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-emerald-100 text-emerald-800 flex items-center justify-center shrink-0">
            <UtensilsCrossed className="w-5 h-5" />
          </div>
          <div>
            <h5 className="text-xs font-bold text-slate-900">Pure Veg & Jain Options</h5>
            <p className="text-[10px] text-slate-500">Dedicated satvik kitchen</p>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-amber-100 text-amber-800 flex items-center justify-center shrink-0">
            <Sparkles className="w-5 h-5" />
          </div>
          <div>
            <h5 className="text-xs font-bold text-slate-900">Temple Darshan Help</h5>
            <p className="text-[10px] text-slate-500">Priority passes & guides</p>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-sky-100 text-sky-800 flex items-center justify-center shrink-0">
            <ShieldCheck className="w-5 h-5" />
          </div>
          <div>
            <h5 className="text-xs font-bold text-slate-900">Couple & Family Friendly</h5>
            <p className="text-[10px] text-slate-500">All genuine guests welcome</p>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-purple-100 text-purple-800 flex items-center justify-center shrink-0">
            <Clock className="w-5 h-5" />
          </div>
          <div>
            <h5 className="text-xs font-bold text-slate-900">24/7 Room Service</h5>
            <p className="text-[10px] text-slate-500">Hot food & beverages</p>
          </div>
        </div>
      </div>

      {/* Main Grid: Overview & Location Left, Rooms Selection Right */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-10">
        
        {/* Left Col: Overview, Facilities & Location */}
        <div className="lg:col-span-1 space-y-8">
          
          {/* About Hotel */}
          <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-xs space-y-3">
            <h3 className="text-base font-bold text-slate-900 font-serif">About This Property</h3>
            <p className="text-xs text-slate-600 leading-relaxed">
              {selectedHotel.description}
            </p>
            <div className="pt-3 border-t border-slate-100 space-y-1.5 text-xs text-slate-600">
              <div className="flex items-center justify-between">
                <span className="font-semibold">Check-in:</span>
                <span>{selectedHotel.checkInTime}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="font-semibold">Check-out:</span>
                <span>{selectedHotel.checkOutTime}</span>
              </div>
            </div>
          </div>

          {/* Facilities List */}
          <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-xs space-y-3">
            <h3 className="text-base font-bold text-slate-900 font-serif">Facilities & Amenities</h3>
            <div className="grid grid-cols-1 gap-2">
              {selectedHotel.facilities.map((facility, idx) => (
                <div key={idx} className="flex items-center gap-2 text-xs text-slate-700">
                  <Check className="w-4 h-4 text-emerald-600 shrink-0" />
                  <span>{facility}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Location & Nearby Landmarks */}
          <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-xs space-y-3">
            <h3 className="text-base font-bold text-slate-900 font-serif flex items-center gap-2">
              <MapPin className="w-4 h-4 text-orange-600" />
              <span>Nearby Indian Landmarks</span>
            </h3>
            <div className="space-y-2.5 pt-1">
              {selectedHotel.nearbyLandmarks.map((landmark, idx) => (
                <div key={idx} className="flex items-center justify-between text-xs py-1.5 border-b border-slate-100 last:border-0">
                  <div className="flex items-center gap-2">
                    {landmark.type === 'airport' && <Plane className="w-3.5 h-3.5 text-sky-600" />}
                    {landmark.type === 'railway' && <Train className="w-3.5 h-3.5 text-orange-600" />}
                    {landmark.type === 'temple' && <span className="text-xs">🛕</span>}
                    {landmark.type === 'beach' && <span className="text-xs">🌊</span>}
                    {landmark.type === 'monument' && <span className="text-xs">🏰</span>}
                    <span className="font-medium text-slate-800">{landmark.name}</span>
                  </div>
                  <span className="font-bold text-slate-500 font-mono text-[11px]">{landmark.distance}</span>
                </div>
              ))}
            </div>
          </div>

          {/* House Rules & Policies */}
          <div className="bg-amber-50/60 p-5 rounded-2xl border border-amber-200/60 space-y-2">
            <h4 className="text-xs font-bold text-amber-950 uppercase tracking-wider">
              Important Stay Policies
            </h4>
            <ul className="space-y-1.5 text-xs text-amber-900/90 list-disc list-inside">
              {selectedHotel.policies.map((p, idx) => (
                <li key={idx} className="leading-relaxed">{p}</li>
              ))}
            </ul>
          </div>

        </div>

        {/* Right Col: 🛏️ Rooms Section & Selection */}
        <div className="lg:col-span-2 space-y-8">
          
          <div id="rooms-selection-section" className="space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-slate-200 pb-3">
              <div>
                <h3 className="text-xl font-bold text-slate-900 font-serif">Available Rooms & Suites</h3>
                <p className="text-xs text-slate-500">Choose your preferred room type for instant booking</p>
              </div>

              {/* Room Category Filter Chips */}
              <div className="flex flex-wrap gap-1">
                {['All', 'Single Room', 'Double Room', 'Deluxe Room', 'Suite', 'Family Room'].map((type) => (
                  <button
                    key={type}
                    onClick={() => setSelectedRoomFilter(type)}
                    className={`px-2.5 py-1 rounded-lg text-xs font-semibold transition-all ${
                      selectedRoomFilter === type
                        ? 'bg-orange-600 text-white shadow-2xs'
                        : 'bg-slate-100 hover:bg-slate-200 text-slate-700'
                    }`}
                  >
                    {type}
                  </button>
                ))}
              </div>
            </div>

            {/* Room Cards List */}
            <div className="space-y-4">
              {filteredRooms.map((room) => (
                <div
                  key={room.id}
                  id={`room-card-${room.id}`}
                  className="bg-white rounded-2xl border border-slate-200 hover:border-orange-300 p-5 shadow-xs hover:shadow-md transition-all flex flex-col md:flex-row gap-5 items-start"
                >
                  {/* Room Thumbnail */}
                  <div className="w-full md:w-56 aspect-16/10 md:aspect-4/3 rounded-xl overflow-hidden bg-slate-100 shrink-0">
                    <img
                      src={room.image}
                      alt={room.name}
                      className="w-full h-full object-cover"
                    />
                  </div>

                  {/* Room Body Details */}
                  <div className="flex-1 min-w-0 space-y-3">
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-slate-100 text-slate-800">
                          {room.type}
                        </span>
                        {room.freeBreakfast && (
                          <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-emerald-50 text-emerald-800 border border-emerald-200">
                            ☕ Free Breakfast Included
                          </span>
                        )}
                      </div>
                      <h4 className="text-base font-bold text-slate-900 mt-1">{room.name}</h4>
                      <p className="text-xs text-slate-500 mt-0.5 line-clamp-2">{room.description}</p>
                    </div>

                    {/* Room Meta (Guests, Bed, SqFt) */}
                    <div className="flex flex-wrap items-center gap-3 text-xs text-slate-600">
                      <span className="flex items-center gap-1">
                        <Users className="w-3.5 h-3.5 text-orange-600" />
                        <span>Up to {room.maxGuests} Guest{room.maxGuests > 1 ? 's' : ''}</span>
                      </span>
                      <span className="flex items-center gap-1">
                        <Bed className="w-3.5 h-3.5 text-amber-600" />
                        <span>{room.bedType}</span>
                      </span>
                      <span className="flex items-center gap-1">
                        <Maximize2 className="w-3.5 h-3.5 text-emerald-600" />
                        <span>{room.sizeSqFt} sq ft</span>
                      </span>
                    </div>

                    {/* Amenities chips */}
                    <div className="flex flex-wrap gap-1">
                      {room.amenities.slice(0, 4).map((a, i) => (
                        <span key={i} className="px-2 py-0.5 rounded text-[10px] bg-slate-50 text-slate-600 border border-slate-200">
                          {a}
                        </span>
                      ))}
                    </div>

                    {/* Pricing & CTA */}
                    <div className="pt-3 border-t border-slate-100 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                      <div>
                        <div className="flex items-baseline gap-1.5">
                          <span className="text-xl font-black text-slate-900 font-serif">
                            {formatPrice(room.pricePerNight)}
                          </span>
                          {room.originalPrice && (
                            <span className="text-xs text-slate-400 line-through">
                              {formatPrice(room.originalPrice)}
                            </span>
                          )}
                          <span className="text-[10px] text-slate-500">/ night</span>
                        </div>
                        <span className="text-[10px] text-emerald-700 font-semibold block">
                          ✓ Free cancellation till 24 hours prior
                        </span>
                      </div>

                      <button
                        id={`book-room-btn-${room.id}`}
                        onClick={() => openBookingFlow(selectedHotel, room)}
                        className="px-6 py-2.5 bg-orange-600 hover:bg-orange-700 text-white rounded-xl font-bold text-xs shadow-md hover:shadow-lg transition-all text-center"
                      >
                        Reserve Room →
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Verified Guest Reviews & Ratings Section */}
          <div className="bg-white p-6 sm:p-8 rounded-3xl border border-slate-200 shadow-xs space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-100 pb-4">
              <div>
                <h3 className="text-xl font-bold text-slate-900 font-serif">Verified Guest Reviews</h3>
                <p className="text-xs text-slate-500">Real feedback from genuine Indian travelers</p>
              </div>

              <button
                onClick={() => setIsReviewFormOpen(!isReviewFormOpen)}
                className="px-4 py-2 bg-orange-50 text-orange-700 hover:bg-orange-100 rounded-xl text-xs font-bold border border-orange-200 flex items-center gap-1.5 transition-colors"
              >
                <MessageSquarePlus className="w-4 h-4" />
                <span>Write a Review</span>
              </button>
            </div>

            {/* Review Form Drawer */}
            {isReviewFormOpen && (
              <form onSubmit={handleReviewSubmit} className="bg-orange-50/50 p-5 rounded-2xl border border-orange-200 space-y-4 animate-in fade-in duration-200">
                <h4 className="text-sm font-bold text-slate-800">Share Your Experience at {selectedHotel.name}</h4>
                
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">Your Rating</label>
                    <select
                      value={newReviewRating}
                      onChange={(e) => setNewReviewRating(Number(e.target.value))}
                      className="w-full p-2 text-xs rounded-xl border border-slate-300 bg-white text-slate-800"
                    >
                      <option value={5}>⭐⭐⭐⭐⭐ (5 - Exceptional)</option>
                      <option value={4}>⭐⭐⭐⭐ (4 - Very Good)</option>
                      <option value={3}>⭐⭐⭐ (3 - Average)</option>
                      <option value={2}>⭐⭐ (2 - Poor)</option>
                      <option value={1}>⭐ (1 - Terrible)</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">Traveler Archetype</label>
                    <select
                      value={newReviewType}
                      onChange={(e) => setNewReviewType(e.target.value as any)}
                      className="w-full p-2 text-xs rounded-xl border border-slate-300 bg-white text-slate-800"
                    >
                      <option value="Couple">Couple Holiday</option>
                      <option value="Family">Family Pilgrimage / Stay</option>
                      <option value="Solo">Solo Traveler</option>
                      <option value="Business">Business Trip</option>
                      <option value="Friends">Friends Getaway</option>
                    </select>
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Review Headline</label>
                  <input
                    type="text"
                    placeholder="e.g. Unforgettable South Indian breakfast and temple view!"
                    value={newReviewTitle}
                    onChange={(e) => setNewReviewTitle(e.target.value)}
                    className="w-full p-2 text-xs rounded-xl border border-slate-300 bg-white text-slate-800"
                    required
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Detailed Review</label>
                  <textarea
                    rows={3}
                    placeholder="Describe cleanliness, hospitality, food, check-in experience..."
                    value={newReviewComment}
                    onChange={(e) => setNewReviewComment(e.target.value)}
                    className="w-full p-2 text-xs rounded-xl border border-slate-300 bg-white text-slate-800"
                    required
                  />
                </div>

                <div className="flex justify-end gap-2">
                  <button
                    type="button"
                    onClick={() => setIsReviewFormOpen(false)}
                    className="px-4 py-2 rounded-xl text-xs font-semibold text-slate-600 bg-slate-200"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="px-5 py-2 rounded-xl text-xs font-bold text-white bg-orange-600 hover:bg-orange-700 shadow-xs"
                  >
                    Submit Review
                  </button>
                </div>
              </form>
            )}

            {/* Reviews List */}
            <div className="space-y-4">
              {selectedHotel.reviews.map((rev) => (
                <div key={rev.id} className="p-4 rounded-2xl bg-slate-50 border border-slate-100 space-y-2">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <div className="w-8 h-8 rounded-full bg-orange-600 text-white font-bold text-xs flex items-center justify-center">
                        {rev.userName[0]}
                      </div>
                      <div>
                        <h5 className="text-xs font-bold text-slate-800">{rev.userName}</h5>
                        <p className="text-[10px] text-slate-400">{rev.userCity} • {rev.travelerType} Stay</p>
                      </div>
                    </div>

                    <div className="flex items-center gap-1 bg-amber-100 text-amber-900 font-bold px-2 py-0.5 rounded text-xs">
                      <Star className="w-3 h-3 fill-current text-amber-500" />
                      <span>{rev.rating}.0</span>
                    </div>
                  </div>

                  <h6 className="text-xs font-bold text-slate-800">{rev.title}</h6>
                  <p className="text-xs text-slate-600 leading-relaxed">{rev.comment}</p>
                  <span className="text-[10px] text-slate-400 block font-mono">{rev.date} • Verified Stay</span>
                </div>
              ))}
            </div>

          </div>

        </div>

      </div>

    </div>
  );
};
