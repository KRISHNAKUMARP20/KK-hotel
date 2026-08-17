import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import { Booking } from '../../types';
import { 
  Calendar, 
  MapPin, 
  Building, 
  CreditCard, 
  Eye, 
  XCircle, 
  CheckCircle2, 
  Clock, 
  ArrowRight,
  Phone,
  QrCode
} from 'lucide-react';

export const MyBookingsView: React.FC = () => {
  const { 
    bookings, 
    currentUser, 
    setCurrentView, 
    setCurrentBooking, 
    cancelBooking, 
    formatPrice,
    setIsAuthModalOpen 
  } = useApp();

  const [activeTab, setActiveTab] = useState<'all' | 'Upcoming' | 'Completed' | 'Cancelled'>('all');

  if (!currentUser) {
    return (
      <div className="max-w-xl mx-auto px-4 py-20 text-center space-y-4">
        <div className="w-16 h-16 rounded-full bg-orange-50 text-orange-600 flex items-center justify-center mx-auto text-2xl">
          🔐
        </div>
        <h2 className="text-2xl font-bold text-slate-800 font-serif">Sign in to View Your Bookings</h2>
        <p className="text-xs text-slate-500">
          Access your past stay vouchers, upcoming reservations across India, and cancellation options.
        </p>
        <button
          onClick={() => setIsAuthModalOpen(true)}
          className="px-6 py-2.5 bg-orange-600 hover:bg-orange-700 text-white rounded-xl text-xs font-bold shadow-md"
        >
          Login / Register
        </button>
      </div>
    );
  }

  // Filter bookings for current user (or all if admin)
  const userBookings = currentUser.role === 'admin' 
    ? bookings 
    : bookings.filter(b => b.userId === currentUser.id || b.guestDetails.email.toLowerCase() === currentUser.email.toLowerCase());

  const filteredBookings = userBookings.filter(b => {
    if (activeTab === 'all') return true;
    return b.status === activeTab;
  });

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      
      {/* Top Title */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-200 pb-6">
        <div>
          <div className="flex items-center gap-1.5 text-xs font-bold text-orange-600 uppercase tracking-widest mb-1">
            <span>📋</span>
            <span>Reservations Ledger</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-black text-slate-900 font-serif">
            My Hotel Bookings
          </h1>
          <p className="text-xs text-slate-500 mt-1">
            Manage your verified stays, download official e-vouchers, and review booking statuses
          </p>
        </div>

        {/* Tab Filters */}
        <div className="flex items-center gap-1 bg-slate-100 p-1 rounded-xl">
          {(['all', 'Confirmed', 'Completed', 'Cancelled'] as const).map((tab) => (
            <button
              key={tab}
              onClick={() => setActiveTab(tab as any)}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold capitalize transition-all ${
                activeTab === tab
                  ? 'bg-white text-slate-900 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              {tab === 'all' ? 'All Bookings' : tab}
            </button>
          ))}
        </div>
      </div>

      {/* Bookings List */}
      {filteredBookings.length > 0 ? (
        <div className="space-y-4">
          {filteredBookings.map((b) => (
            <div
              key={b.id}
              id={`booking-card-${b.id}`}
              className="bg-white rounded-2xl border border-slate-200 hover:border-orange-300 p-5 shadow-xs transition-all flex flex-col md:flex-row gap-5 items-start justify-between"
            >
              {/* Hotel Photo & Info */}
              <div className="flex flex-col sm:flex-row gap-4 flex-1">
                <img
                  src={b.hotelImage}
                  alt={b.hotelName}
                  className="w-full sm:w-36 h-28 rounded-xl object-cover"
                />
                
                <div className="space-y-1.5 flex-1 min-w-0">
                  <div className="flex items-center gap-2">
                    <span className="font-mono text-[11px] font-black bg-slate-100 text-slate-800 px-2 py-0.5 rounded">
                      {b.bookingId}
                    </span>
                    <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                      b.status === 'Confirmed' ? 'bg-emerald-100 text-emerald-800' :
                      b.status === 'Completed' ? 'bg-blue-100 text-blue-800' : 'bg-rose-100 text-rose-800'
                    }`}>
                      {b.status}
                    </span>
                  </div>

                  <h3 className="text-base font-bold text-slate-900 font-serif line-clamp-1">{b.hotelName}</h3>
                  <p className="text-xs text-slate-500 flex items-center gap-1">
                    <MapPin className="w-3.5 h-3.5 text-orange-600 shrink-0" />
                    <span>{b.hotelCity}, {b.hotelState}</span>
                  </p>

                  <div className="flex flex-wrap items-center gap-3 text-xs text-slate-600 pt-1">
                    <span className="flex items-center gap-1">
                      <Calendar className="w-3.5 h-3.5 text-emerald-600" />
                      <span>{b.checkInDate} → {b.checkOutDate} ({b.totalNights}N)</span>
                    </span>
                    <span>• {b.roomsBooked} Room ({b.roomType})</span>
                    <span>• {b.guestsCount} Guests</span>
                  </div>
                </div>
              </div>

              {/* Price & Action Buttons */}
              <div className="w-full md:w-auto flex md:flex-col items-center md:items-end justify-between gap-3 pt-3 md:pt-0 border-t md:border-t-0 border-slate-100">
                <div className="text-left md:text-right">
                  <span className="text-[10px] text-slate-400 block uppercase font-bold">Total Paid</span>
                  <span className="text-lg font-black text-slate-900 font-serif">{formatPrice(b.totalAmount)}</span>
                  <span className="text-[10px] text-slate-500 block font-mono capitalize">via {b.paymentMethod}</span>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    onClick={() => {
                      setCurrentBooking(b);
                      setCurrentView('booking_confirmation');
                    }}
                    className="px-3.5 py-2 bg-slate-900 hover:bg-slate-800 text-white rounded-xl text-xs font-bold flex items-center gap-1.5"
                  >
                    <Eye className="w-3.5 h-3.5" />
                    <span>E-Voucher</span>
                  </button>

                  {b.status === 'Confirmed' && (
                    <button
                      onClick={() => cancelBooking(b.id)}
                      className="px-3 py-2 border border-rose-200 text-rose-600 hover:bg-rose-50 rounded-xl text-xs font-semibold"
                    >
                      Cancel Stay
                    </button>
                  )}
                </div>
              </div>

            </div>
          ))}
        </div>
      ) : (
        <div className="bg-white rounded-3xl border border-slate-200 p-12 text-center space-y-4">
          <div className="w-16 h-16 rounded-full bg-orange-50 text-orange-600 flex items-center justify-center mx-auto text-2xl">
            🎫
          </div>
          <h3 className="text-xl font-bold text-slate-900 font-serif">No Bookings Found</h3>
          <p className="text-xs text-slate-500 max-w-sm mx-auto">
            You haven't reserved any hotels in this category yet. Explore iconic stays across India to start your journey!
          </p>
          <button
            onClick={() => setCurrentView('hotels')}
            className="px-6 py-2.5 bg-orange-600 hover:bg-orange-700 text-white rounded-xl text-xs font-bold shadow-md"
          >
            Explore Hotels
          </button>
        </div>
      )}

    </div>
  );
};
