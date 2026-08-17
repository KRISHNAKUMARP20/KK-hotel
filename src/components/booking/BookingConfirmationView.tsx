import React from 'react';
import { useApp } from '../../context/AppContext';
import { 
  CheckCircle2, 
  MapPin, 
  Calendar, 
  Users, 
  Bed, 
  QrCode, 
  Printer, 
  Share2, 
  Phone, 
  Mail, 
  ShieldCheck, 
  ArrowRight,
  Download,
  Building,
  CreditCard
} from 'lucide-react';

export const BookingConfirmationView: React.FC = () => {
  const { currentBooking, setCurrentView, formatPrice, showToast } = useApp();

  if (!currentBooking) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-20 text-center space-y-4">
        <h2 className="text-xl font-bold text-slate-800">No active booking to display</h2>
        <button
          onClick={() => setCurrentView('home')}
          className="px-5 py-2.5 bg-orange-600 text-white rounded-xl text-xs font-bold"
        >
          Go to Home
        </button>
      </div>
    );
  }

  const handlePrint = () => {
    window.print();
  };

  const handleCopyVoucher = () => {
    if (navigator.clipboard) {
      navigator.clipboard.writeText(`KK HOTEL APP Voucher: ${currentBooking.bookingId} - ${currentBooking.hotelName}`);
      showToast('success', 'Copied', 'Booking ID copied to clipboard');
    }
  };

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      
      {/* Top Banner Celebration */}
      <div className="bg-linear-to-r from-emerald-700 via-teal-700 to-slate-900 rounded-3xl p-8 text-white shadow-xl text-center space-y-3 relative overflow-hidden">
        <div className="w-16 h-16 rounded-full bg-white/20 backdrop-blur-md flex items-center justify-center mx-auto text-emerald-300">
          <CheckCircle2 className="w-10 h-10" />
        </div>
        <div className="inline-flex items-center gap-1 bg-emerald-500/30 px-3 py-1 rounded-full text-xs font-bold border border-emerald-400/40">
          <span>🇮🇳</span>
          <span>Reservation Confirmed & Guaranteed</span>
        </div>
        <h1 className="text-2xl sm:text-3xl font-black font-serif">
          Namaste, {currentBooking.guestDetails.fullName}!
        </h1>
        <p className="text-xs sm:text-sm text-emerald-100 max-w-xl mx-auto">
          Your booking at <strong>{currentBooking.hotelName}</strong> is confirmed. A copy of the e-voucher has been sent to <strong>{currentBooking.guestDetails.email}</strong> and WhatsApp.
        </p>

        {/* Voucher ID Pill */}
        <div className="pt-2">
          <span className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-black/40 border border-white/20 font-mono text-sm font-black tracking-wider text-amber-300">
            <span>Booking ID:</span>
            <span>{currentBooking.bookingId}</span>
          </span>
        </div>
      </div>

      {/* Official Voucher Printable Card */}
      <div id="printable-voucher" className="bg-white rounded-3xl border border-slate-200 shadow-xl overflow-hidden">
        
        {/* Voucher Header */}
        <div className="p-6 bg-slate-900 text-white flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-800">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-linear-to-tr from-orange-500 to-emerald-500 flex items-center justify-center font-black text-white text-lg">
              KK
            </div>
            <div>
              <h3 className="text-base font-bold font-serif leading-none">KK HOTEL APP Official E-Voucher</h3>
              <p className="text-[11px] text-slate-400 mt-1">Verified Booking Receipt</p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={handlePrint}
              className="px-3 py-1.5 rounded-xl bg-white/10 hover:bg-white/20 text-white text-xs font-bold flex items-center gap-1.5 transition-colors"
            >
              <Printer className="w-3.5 h-3.5" />
              <span>Print Voucher</span>
            </button>
            <button
              onClick={handleCopyVoucher}
              className="px-3 py-1.5 rounded-xl bg-white/10 hover:bg-white/20 text-white text-xs font-bold flex items-center gap-1.5 transition-colors"
            >
              <Share2 className="w-3.5 h-3.5" />
              <span>Share</span>
            </button>
          </div>
        </div>

        {/* Property & Stay Summary Grid */}
        <div className="p-6 sm:p-8 space-y-6">
          
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            
            {/* Hotel & Image Left */}
            <div className="md:col-span-2 flex gap-4">
              <img
                src={currentBooking.hotelImage}
                alt={currentBooking.hotelName}
                className="w-28 h-28 rounded-2xl object-cover shrink-0"
              />
              <div className="space-y-1">
                <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-orange-100 text-orange-800">
                  {currentBooking.roomType}
                </span>
                <h4 className="text-base font-bold text-slate-900 font-serif leading-tight">
                  {currentBooking.hotelName}
                </h4>
                <p className="text-xs text-slate-500 flex items-center gap-1">
                  <MapPin className="w-3.5 h-3.5 text-orange-600 shrink-0" />
                  <span>{currentBooking.hotelAddress}, {currentBooking.hotelCity}, {currentBooking.hotelState}</span>
                </p>
                <p className="text-xs text-slate-600 font-semibold pt-1">
                  Contact: <a href={`tel:${currentBooking.hotelContact}`} className="text-orange-600 hover:underline">{currentBooking.hotelContact}</a>
                </p>
              </div>
            </div>

            {/* QR Code Check-in Right */}
            <div className="bg-slate-50 p-4 rounded-2xl border border-slate-200 flex flex-col items-center justify-center text-center">
              <QrCode className="w-20 h-20 text-slate-800" />
              <span className="text-[10px] font-bold text-slate-700 mt-2">Reception Fast-Check-in QR</span>
              <span className="text-[9px] text-slate-400 font-mono">Present at Front Desk</span>
            </div>

          </div>

          {/* Key Dates & Room Info Strip */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 p-4 bg-orange-50/60 rounded-2xl border border-orange-200/60 text-xs">
            <div>
              <span className="text-[10px] uppercase font-bold text-slate-500 block">Check-in</span>
              <p className="font-bold text-slate-900 mt-0.5">{currentBooking.checkInDate}</p>
              <span className="text-[10px] text-slate-400">12:00 PM</span>
            </div>

            <div>
              <span className="text-[10px] uppercase font-bold text-slate-500 block">Check-out</span>
              <p className="font-bold text-slate-900 mt-0.5">{currentBooking.checkOutDate}</p>
              <span className="text-[10px] text-slate-400">11:00 AM</span>
            </div>

            <div>
              <span className="text-[10px] uppercase font-bold text-slate-500 block">Duration & Units</span>
              <p className="font-bold text-slate-900 mt-0.5">{currentBooking.totalNights} Night(s)</p>
              <span className="text-[10px] text-slate-400">{currentBooking.roomsBooked} Room(s)</span>
            </div>

            <div>
              <span className="text-[10px] uppercase font-bold text-slate-500 block">Occupancy</span>
              <p className="font-bold text-slate-900 mt-0.5">{currentBooking.guestsCount} Guests</p>
              <span className="text-[10px] text-slate-400">({currentBooking.adults} Adults, {currentBooking.children} Kids)</span>
            </div>
          </div>

          {/* Primary Guest & ID Info */}
          <div className="bg-slate-50 p-4 rounded-2xl border border-slate-200 space-y-2 text-xs">
            <h5 className="font-bold text-slate-800 uppercase tracking-wider text-[11px]">
              Guest & Verification Details
            </h5>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-slate-600">
              <div>
                <span className="text-[10px] text-slate-400 block">Guest Name</span>
                <span className="font-bold text-slate-800">{currentBooking.guestDetails.fullName}</span>
              </div>
              <div>
                <span className="text-[10px] text-slate-400 block">Contact Mobile</span>
                <span className="font-bold text-slate-800">{currentBooking.guestDetails.phone}</span>
              </div>
              <div>
                <span className="text-[10px] text-slate-400 block">Govt ID Specified</span>
                <span className="font-bold text-slate-800">{currentBooking.guestDetails.idProofType} ({currentBooking.guestDetails.idProofNumber})</span>
              </div>
            </div>

            {currentBooking.guestDetails.specialRequests.length > 0 && (
              <div className="pt-2 border-t border-slate-200">
                <span className="text-[10px] text-slate-400 block">Special Inclusions Requested:</span>
                <div className="flex flex-wrap gap-1 mt-1">
                  {currentBooking.guestDetails.specialRequests.map((r, i) => (
                    <span key={i} className="px-2 py-0.5 rounded text-[10px] font-medium bg-white text-slate-700 border border-slate-200">
                      ✓ {r}
                    </span>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Tax Invoice & Payment Receipt Table */}
          <div className="space-y-3">
            <h5 className="font-bold text-slate-800 uppercase tracking-wider text-[11px]">
              Tax Invoice & Payment Summary
            </h5>

            <div className="border border-slate-200 rounded-2xl overflow-hidden text-xs">
              <div className="bg-slate-100 p-3 flex justify-between font-bold text-slate-700 border-b border-slate-200">
                <span>Description</span>
                <span>Amount (INR)</span>
              </div>
              <div className="p-3 space-y-2 text-slate-600">
                <div className="flex justify-between">
                  <span>Room Charge ({currentBooking.roomName} @ {formatPrice(currentBooking.pricePerNight)} × {currentBooking.totalNights} nights × {currentBooking.roomsBooked} rooms)</span>
                  <span className="font-mono">{formatPrice(currentBooking.basePrice)}</span>
                </div>
                <div className="flex justify-between">
                  <span>GST (12% Hotel Luxury & Accommodation Slab)</span>
                  <span className="font-mono">+{formatPrice(currentBooking.gstAmount)}</span>
                </div>
                {currentBooking.discountAmount > 0 && (
                  <div className="flex justify-between text-emerald-700 font-bold">
                    <span>Discount Voucher Applied ({currentBooking.couponApplied})</span>
                    <span className="font-mono">-{formatPrice(currentBooking.discountAmount)}</span>
                  </div>
                )}
                <div className="pt-2 border-t border-slate-200 flex justify-between font-black text-sm text-slate-900">
                  <span>Grand Total Paid:</span>
                  <span className="font-mono text-emerald-700">{formatPrice(currentBooking.totalAmount)}</span>
                </div>
              </div>
            </div>

            <div className="flex items-center justify-between text-[11px] text-slate-500 px-1">
              <span>Payment Mode: <strong>{currentBooking.paymentMethod.toUpperCase()}</strong></span>
              <span>Transaction ID: <strong>{currentBooking.transactionId}</strong></span>
              <span className="text-emerald-700 font-bold">Status: {currentBooking.paymentStatus}</span>
            </div>
          </div>

        </div>

      </div>

      {/* Bottom Action Buttons */}
      <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
        <button
          onClick={() => setCurrentView('my_bookings')}
          className="w-full sm:w-auto px-6 py-3 bg-slate-900 hover:bg-slate-800 text-white rounded-xl text-xs font-bold shadow-md transition-all text-center"
        >
          View in My Bookings 📋
        </button>

        <button
          onClick={() => setCurrentView('hotels')}
          className="w-full sm:w-auto px-6 py-3 bg-orange-600 hover:bg-orange-700 text-white rounded-xl text-xs font-bold shadow-md transition-all flex items-center justify-center gap-1.5"
        >
          <span>Explore More Indian Hotels</span>
          <ArrowRight className="w-4 h-4" />
        </button>
      </div>

    </div>
  );
};
