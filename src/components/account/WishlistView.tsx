import React from 'react';
import { useApp } from '../../context/AppContext';
import { HotelCard } from '../hotels/HotelCard';
import { Heart, ArrowRight } from 'lucide-react';

export const WishlistView: React.FC = () => {
  const { wishlist, hotels, setCurrentView } = useApp();

  const savedHotels = hotels.filter(h => wishlist.includes(h.id));

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-200 pb-6">
        <div>
          <div className="flex items-center gap-1.5 text-xs font-bold text-rose-600 uppercase tracking-widest mb-1">
            <Heart className="w-3.5 h-3.5 fill-current" />
            <span>Saved Stays</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-black text-slate-900 font-serif">
            My Wishlist ({savedHotels.length})
          </h1>
          <p className="text-xs text-slate-500 mt-1">
            Properties saved for upcoming family vacations, pilgrimages, and royal weekend getaways
          </p>
        </div>

        <button
          onClick={() => setCurrentView('hotels')}
          className="inline-flex items-center gap-1.5 text-xs font-bold text-orange-600 hover:text-orange-700 bg-orange-50 px-4 py-2 rounded-xl"
        >
          <span>Find More Stays</span>
          <ArrowRight className="w-4 h-4" />
        </button>
      </div>

      {savedHotels.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {savedHotels.map((hotel) => (
            <HotelCard key={hotel.id} hotel={hotel} />
          ))}
        </div>
      ) : (
        <div className="bg-white rounded-3xl border border-slate-200 p-16 text-center space-y-4 shadow-xs">
          <div className="w-16 h-16 rounded-full bg-rose-50 text-rose-500 flex items-center justify-center mx-auto text-2xl">
            <Heart className="w-8 h-8 fill-rose-500" />
          </div>
          <h3 className="text-xl font-bold text-slate-900 font-serif">Your Wishlist is Empty</h3>
          <p className="text-xs text-slate-500 max-w-sm mx-auto">
            Click the heart icon on any hotel in Tamil Nadu, Kerala, Rajasthan or across India to save it here for future bookings.
          </p>
          <button
            onClick={() => setCurrentView('hotels')}
            className="px-6 py-2.5 bg-orange-600 hover:bg-orange-700 text-white rounded-xl text-xs font-bold shadow-md"
          >
            Explore Hotels Now
          </button>
        </div>
      )}

    </div>
  );
};
