import React from 'react';
import { Hotel } from '../../types';
import { useApp } from '../../context/AppContext';
import { 
  Star, 
  MapPin, 
  Heart, 
  ShieldCheck, 
  Check, 
  Sparkles, 
  ChevronRight,
  Coffee,
  UtensilsCrossed,
  Eye
} from 'lucide-react';

interface HotelCardProps {
  hotel: Hotel;
}

export const HotelCard: React.FC<HotelCardProps> = ({ hotel }) => {
  const { 
    formatPrice, 
    toggleWishlist, 
    isInWishlist, 
    navigateToHotel, 
    openBookingFlow 
  } = useApp();

  const saved = isInWishlist(hotel.id);
  const discountPercent = hotel.originalPrice 
    ? Math.round(((hotel.originalPrice - hotel.priceStartingFrom) / hotel.originalPrice) * 100)
    : 0;

  return (
    <div 
      id={`hotel-card-${hotel.id}`}
      className="group bg-white rounded-2xl border border-slate-200 hover:border-orange-300 shadow-xs hover:shadow-xl transition-all duration-300 overflow-hidden flex flex-col justify-between"
    >
      {/* Top Image Section */}
      <div className="relative aspect-16/10 overflow-hidden bg-slate-100">
        <img
          src={hotel.images[0]}
          alt={hotel.name}
          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
          loading="lazy"
        />

        {/* Gradient Overlay */}
        <div className="absolute inset-0 bg-linear-to-t from-black/60 via-transparent to-black/20 pointer-events-none" />

        {/* Category / Badge */}
        <div className="absolute top-3 left-3 flex flex-col gap-1.5 items-start">
          <span className="px-2.5 py-1 rounded-full text-[11px] font-bold bg-white/90 text-slate-900 backdrop-blur-md shadow-xs flex items-center gap-1">
            <span>🇮🇳</span> {hotel.category}
          </span>
          {hotel.badge && (
            <span className="px-2 py-0.5 rounded-md text-[10px] font-bold bg-orange-600 text-white shadow-xs">
              {hotel.badge}
            </span>
          )}
        </div>

        {/* Wishlist Button */}
        <button
          onClick={(e) => {
            e.stopPropagation();
            toggleWishlist(hotel.id);
          }}
          className={`absolute top-3 right-3 p-2 rounded-full backdrop-blur-md transition-all ${
            saved
              ? 'bg-rose-500 text-white scale-110 shadow-md'
              : 'bg-black/30 hover:bg-black/50 text-white'
          }`}
          aria-label="Save to wishlist"
        >
          <Heart className={`w-4 h-4 ${saved ? 'fill-current' : ''}`} />
        </button>

        {/* Bottom Floating Bar on Image: Location & Ratings */}
        <div className="absolute bottom-3 left-3 right-3 flex items-center justify-between text-white text-xs">
          <div className="flex items-center gap-1 font-semibold drop-shadow-md">
            <MapPin className="w-3.5 h-3.5 text-orange-400 shrink-0" />
            <span className="truncate">{hotel.cityName}, {hotel.stateName}</span>
          </div>

          <div className="flex items-center gap-1 bg-emerald-600/90 backdrop-blur-md px-2 py-0.5 rounded-md text-[11px] font-bold shadow-xs">
            <Star className="w-3 h-3 fill-current text-amber-300" />
            <span>{hotel.rating}</span>
            <span className="text-[10px] text-emerald-100 font-normal">({hotel.reviewCount})</span>
          </div>
        </div>
      </div>

      {/* Content Body */}
      <div className="p-4 flex-1 flex flex-col justify-between">
        <div>
          <h3 
            onClick={() => navigateToHotel(hotel)}
            className="text-base font-bold text-slate-900 group-hover:text-orange-600 transition-colors cursor-pointer line-clamp-1 font-serif"
          >
            {hotel.name}
          </h3>
          <p className="text-xs text-slate-500 line-clamp-2 mt-1 leading-relaxed">
            {hotel.tagline || hotel.description}
          </p>

          {/* Key Indian Hospitality Highlights Chips */}
          <div className="flex flex-wrap gap-1.5 mt-3">
            {hotel.pureVegAvailable && (
              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded text-[10px] font-semibold bg-emerald-50 text-emerald-800 border border-emerald-200">
                <UtensilsCrossed className="w-2.5 h-2.5 text-emerald-600" /> Pure Veg Available
              </span>
            )}
            {hotel.templeDarshanAssistance && (
              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded text-[10px] font-semibold bg-amber-50 text-amber-800 border border-amber-200">
                🛕 Darshan Assistance
              </span>
            )}
            {hotel.coupleFriendly && (
              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded text-[10px] font-semibold bg-sky-50 text-sky-800 border border-sky-200">
                ❤️ Couple Friendly
              </span>
            )}
            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded text-[10px] font-semibold bg-slate-50 text-slate-700 border border-slate-200">
              <Check className="w-2.5 h-2.5 text-emerald-600" /> Free Cancellation
            </span>
          </div>
        </div>

        {/* Footer with Price & Actions */}
        <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between">
          <div>
            <div className="flex items-baseline gap-1.5">
              <span className="text-lg font-black text-slate-900 tracking-tight">
                {formatPrice(hotel.priceStartingFrom)}
              </span>
              {hotel.originalPrice && (
                <span className="text-xs text-slate-400 line-through">
                  {formatPrice(hotel.originalPrice)}
                </span>
              )}
            </div>
            <div className="flex items-center gap-1">
              <span className="text-[10px] text-slate-500">Per night + taxes</span>
              {discountPercent > 0 && (
                <span className="text-[10px] font-bold text-emerald-700 bg-emerald-100 px-1 rounded">
                  {discountPercent}% OFF
                </span>
              )}
            </div>
          </div>

          <div className="flex items-center gap-1.5">
            <button
              onClick={() => navigateToHotel(hotel)}
              className="px-3 py-2 rounded-xl text-xs font-bold text-slate-700 bg-slate-100 hover:bg-slate-200 transition-colors flex items-center gap-1"
            >
              <Eye className="w-3.5 h-3.5" />
              <span>Details</span>
            </button>
            <button
              onClick={() => openBookingFlow(hotel)}
              className="px-3.5 py-2 rounded-xl text-xs font-bold text-white bg-orange-600 hover:bg-orange-700 shadow-xs hover:shadow-md transition-all flex items-center gap-1"
            >
              <span>Book</span>
              <ChevronRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
