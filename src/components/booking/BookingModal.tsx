import React, { useState, useEffect } from 'react';
import { useApp } from '../../context/AppContext';
import { PaymentMethod, BookingGuestDetails, Coupon } from '../../types';
import { AVAILABLE_COUPONS } from '../../data/mockData';
import { 
  X, 
  CheckCircle2, 
  Calendar, 
  Users, 
  Bed, 
  CreditCard, 
  QrCode, 
  Building, 
  ShieldCheck, 
  Tag, 
  Sparkles, 
  Lock,
  ArrowRight,
  ArrowLeft,
  Smartphone,
  Landmark,
  Wallet
} from 'lucide-react';
import confetti from 'canvas-confetti';

export const BookingModal: React.FC = () => {
  const { 
    isBookingModalOpen, 
    setIsBookingModalOpen, 
    selectedHotel, 
    selectedRoom, 
    currentUser, 
    formatPrice, 
    createBooking, 
    confirmBackendBooking,
    searchParams 
  } = useApp();

  const [step, setStep] = useState<1 | 2 | 3>(1);

  // Dates & Occupancy
  const [checkIn, setCheckIn] = useState<string>(searchParams.checkIn);
  const [checkOut, setCheckOut] = useState<string>(searchParams.checkOut);
  const [adults, setAdults] = useState<number>(searchParams.adults || 2);
  const [childrenCount, setChildrenCount] = useState<number>(searchParams.children || 0);
  const [roomsCount, setRoomsCount] = useState<number>(searchParams.roomsCount || 1);

  // Guest Details
  const [fullName, setFullName] = useState<string>(currentUser?.name || '');
  const [email, setEmail] = useState<string>(currentUser?.email || '');
  const [phone, setPhone] = useState<string>(currentUser?.phone || '');
  const [city, setCity] = useState<string>(currentUser?.city || '');
  const [state, setState] = useState<string>(currentUser?.state || '');
  const [idType, setIdType] = useState<any>(currentUser?.idType || 'Aadhaar Card');
  const [idNumber, setIdNumber] = useState<string>(currentUser?.idNumber || '');
  
  // Special requests
  const [specialRequests, setSpecialRequests] = useState<string[]>([
    'Pure Veg / Satvik dining preference',
    'High floor room'
  ]);
  const [customRequest, setCustomRequest] = useState<string>('');
  
  // Business invoice GST
  const [hasGst, setHasGst] = useState<boolean>(false);
  const [gstNumber, setGstNumber] = useState<string>('');
  const [companyName, setCompanyName] = useState<string>('');

  // Payment
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('upi');
  const [upiApp, setUpiApp] = useState<'gpay' | 'phonepe' | 'paytm' | 'qr'>('qr');
  const [upiId, setUpiId] = useState<string>('traveler@okhdfcbank');

  // Real payment file uploads
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [verificationError, setVerificationError] = useState<string | null>(null);
  
  // Card
  const [cardNumber, setCardNumber] = useState<string>('4375 8821 9042 1109');
  const [cardExpiry, setCardExpiry] = useState<string>('08/29');
  const [cardCvv, setCardCvv] = useState<string>('892');
  const [cardName, setCardName] = useState<string>('PRIYA SHARMA');

  // Netbanking
  const [selectedBank, setSelectedBank] = useState<string>('State Bank of India (SBI)');

  // Coupon
  const [couponCode, setCouponCode] = useState<string>('NAMASTE15');
  const [appliedCoupon, setAppliedCoupon] = useState<Coupon | null>(AVAILABLE_COUPONS[0]);
  const [couponError, setCouponError] = useState<string>('');
  const [isProcessing, setIsProcessing] = useState<boolean>(false);

  useEffect(() => {
    if (currentUser) {
      setFullName(currentUser.name);
      setEmail(currentUser.email);
      setPhone(currentUser.phone);
      if (currentUser.city) setCity(currentUser.city);
      if (currentUser.state) setState(currentUser.state);
    }
  }, [currentUser]);

  if (!isBookingModalOpen || !selectedHotel || !selectedRoom) return null;

  // Nights calculation
  const calculateNights = () => {
    try {
      const d1 = new Date(checkIn);
      const d2 = new Date(checkOut);
      const diffTime = Math.abs(d2.getTime() - d1.getTime());
      const nights = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
      return isNaN(nights) || nights <= 0 ? 1 : nights;
    } catch {
      return 1;
    }
  };

  const nights = calculateNights();
  const basePrice = selectedRoom.pricePerNight * nights * roomsCount;
  
  // 12% GST slab for standard Indian hotel tariffs
  const gstAmount = Math.round(basePrice * 0.12);

  // Discount computation
  let discountAmount = 0;
  if (appliedCoupon && basePrice >= appliedCoupon.minOrderValue) {
    if (appliedCoupon.flatDiscount) {
      discountAmount = appliedCoupon.flatDiscount;
    } else {
      const calculated = Math.round((basePrice * appliedCoupon.discountPercent) / 100);
      discountAmount = Math.min(calculated, appliedCoupon.maxDiscount);
    }
  }

  const totalAmount = Math.max(0, basePrice + gstAmount - discountAmount);

  const handleApplyCoupon = (e: React.FormEvent) => {
    e.preventDefault();
    setCouponError('');
    const matched = AVAILABLE_COUPONS.find(c => c.code.toUpperCase() === couponCode.trim().toUpperCase());
    if (!matched) {
      setCouponError('Invalid coupon code. Try NAMASTE15 or BHARAT20');
      setAppliedCoupon(null);
      return;
    }
    if (basePrice < matched.minOrderValue) {
      setCouponError(`Minimum booking amount for ${matched.code} is ₹${matched.minOrderValue.toLocaleString('en-IN')}`);
      setAppliedCoupon(null);
      return;
    }
    setAppliedCoupon(matched);
  };

  const toggleSpecialRequest = (req: string) => {
    if (specialRequests.includes(req)) {
      setSpecialRequests(specialRequests.filter(r => r !== req));
    } else {
      setSpecialRequests([...specialRequests, req]);
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      setSelectedFile(file);
      const url = URL.createObjectURL(file);
      setPreviewUrl(url);
      setVerificationError(null);
    }
  };

  const handleVerifyPayment = async () => {
    if (!selectedFile) return;
    setIsProcessing(true);
    setVerificationError(null);

    try {
      const reader = new FileReader();
      reader.readAsDataURL(selectedFile);
      reader.onload = async () => {
        const base64Image = reader.result as string;

        const bookingData = {
          userId: currentUser?.id || 'guest-user',
          hotelId: selectedHotel.id,
          hotelName: selectedHotel.name,
          hotelAddress: selectedHotel.address,
          hotelCity: selectedHotel.cityName,
          hotelState: selectedHotel.stateName,
          hotelImage: selectedHotel.images[0],
          hotelContact: selectedHotel.contactNumber,
          hotelEmail: selectedHotel.contactEmail,
          roomId: selectedRoom.id,
          roomName: selectedRoom.name,
          roomType: selectedRoom.type,
          checkInDate: checkIn,
          checkOutDate: checkOut,
          totalNights: nights,
          roomsBooked: roomsCount,
          guestsCount: adults + childrenCount,
          adults,
          children: childrenCount,
          guestDetails: {
            fullName,
            email,
            phone,
            city,
            state,
            idProofType: idType,
            idProofNumber: idNumber,
            specialRequests,
            gstNumber: hasGst ? gstNumber : undefined,
            companyName: hasGst ? companyName : undefined
          },
          pricePerNight: selectedRoom.pricePerNight,
          basePrice,
          gstAmount,
          discountAmount,
          totalAmount,
          currency: 'INR',
          couponApplied: appliedCoupon ? appliedCoupon.code : undefined,
          paymentMethod,
        };

        try {
          const response = await fetch('/api/verify-payment', {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
            },
            body: JSON.stringify({
              image: base64Image,
              expectedAmount: totalAmount,
              bookingData: bookingData,
            }),
          });

          const data = await response.json();

          if (response.ok && data.success) {
            // Fire celebratory confetti
            try {
              confetti({
                particleCount: 120,
                spread: 70,
                origin: { y: 0.6 }
              });
            } catch (err) {
              console.log(err);
            }

            confirmBackendBooking(data.booking);
          } else {
            setVerificationError(data.message || 'Payment verification failed. Make sure you uploaded the correct UPI payment receipt.');
          }
        } catch (error: any) {
          setVerificationError('Error connecting to verification server: ' + error.message);
        } finally {
          setIsProcessing(false);
        }
      };
    } catch (error: any) {
      setVerificationError('Error reading file: ' + error.message);
      setIsProcessing(false);
    }
  };

  const handleFinalPayment = () => {
    setIsProcessing(true);
    
    // Simulate Indian payment gateway processing
    setTimeout(() => {
      setIsProcessing(false);
      
      // Fire celebratory confetti
      try {
        confetti({
          particleCount: 120,
          spread: 70,
          origin: { y: 0.6 }
        });
      } catch (err) {
        console.log(err);
      }

      createBooking({
        userId: currentUser?.id || 'guest-user',
        hotelId: selectedHotel.id,
        hotelName: selectedHotel.name,
        hotelAddress: selectedHotel.address,
        hotelCity: selectedHotel.cityName,
        hotelState: selectedHotel.stateName,
        hotelImage: selectedHotel.images[0],
        hotelContact: selectedHotel.contactNumber,
        roomId: selectedRoom.id,
        roomName: selectedRoom.name,
        roomType: selectedRoom.type,
        checkInDate: checkIn,
        checkOutDate: checkOut,
        totalNights: nights,
        roomsBooked: roomsCount,
        guestsCount: adults + childrenCount,
        adults,
        children: childrenCount,
        guestDetails: {
          fullName,
          email,
          phone,
          city,
          state,
          idProofType: idType,
          idProofNumber: idNumber,
          specialRequests,
          gstNumber: hasGst ? gstNumber : undefined,
          companyName: hasGst ? companyName : undefined
        },
        pricePerNight: selectedRoom.pricePerNight,
        basePrice,
        gstAmount,
        discountAmount,
        totalAmount,
        currency: 'INR',
        couponApplied: appliedCoupon ? appliedCoupon.code : undefined,
        paymentMethod,
        paymentStatus: paymentMethod === 'pay_at_hotel' ? 'Pending' : 'Paid',
        transactionId: paymentMethod === 'upi' ? `UPI-PAY-${Date.now()}` : `TXN-IN-${Date.now()}`,
        status: 'Confirmed'
      });
    }, 1200);
  };

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-slate-900/70 backdrop-blur-xs flex items-center justify-center p-3 sm:p-6">
      <div className="relative bg-white rounded-3xl max-w-4xl w-full shadow-2xl border border-orange-100 overflow-hidden my-auto max-h-[92vh] flex flex-col">
        
        {/* Modal Header */}
        <div className="bg-linear-to-r from-orange-600 via-amber-600 to-emerald-700 p-5 text-white flex items-center justify-between shrink-0">
          <div>
            <div className="flex items-center gap-2">
              <span className="text-lg">🇮🇳</span>
              <h3 className="text-lg font-bold font-serif leading-none">Complete Hotel Reservation</h3>
            </div>
            <p className="text-xs text-orange-100 mt-1 truncate">
              {selectedHotel.name} • {selectedRoom.name}
            </p>
          </div>

          <button
            onClick={() => setIsBookingModalOpen(false)}
            className="p-2 text-white/80 hover:text-white rounded-full hover:bg-white/10"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Step Indicator */}
        <div className="bg-slate-100 px-6 py-2.5 border-b border-slate-200 flex items-center justify-between text-xs font-bold text-slate-700 shrink-0">
          <div className="flex items-center gap-2">
            <span className={`w-6 h-6 rounded-full flex items-center justify-center text-xs ${step >= 1 ? 'bg-orange-600 text-white' : 'bg-slate-300'}`}>1</span>
            <span className={step === 1 ? 'text-orange-600' : ''}>Dates & Rooms</span>
          </div>
          <span className="text-slate-300">───</span>
          <div className="flex items-center gap-2">
            <span className={`w-6 h-6 rounded-full flex items-center justify-center text-xs ${step >= 2 ? 'bg-orange-600 text-white' : 'bg-slate-300'}`}>2</span>
            <span className={step === 2 ? 'text-orange-600' : ''}>Guest Details</span>
          </div>
          <span className="text-slate-300">───</span>
          <div className="flex items-center gap-2">
            <span className={`w-6 h-6 rounded-full flex items-center justify-center text-xs ${step === 3 ? 'bg-orange-600 text-white' : 'bg-slate-300'}`}>3</span>
            <span className={step === 3 ? 'text-orange-600' : ''}>UPI / Payment</span>
          </div>
        </div>

        {/* Modal Scrollable Content Body */}
        <div className="p-6 overflow-y-auto flex-1 space-y-6">
          
          {/* STEP 1: DATES, ROOMS & OCCUPANCY */}
          {step === 1 && (
            <div className="space-y-6">
              
              {/* Hotel Summary Card */}
              <div className="flex items-center gap-4 bg-orange-50/50 p-4 rounded-2xl border border-orange-200/60">
                <img
                  src={selectedRoom.image || selectedHotel.images[0]}
                  alt={selectedRoom.name}
                  className="w-20 h-20 rounded-xl object-cover"
                />
                <div className="flex-1 min-w-0">
                  <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-orange-600 text-white">
                    {selectedRoom.type}
                  </span>
                  <h4 className="text-sm font-bold text-slate-900 mt-1">{selectedRoom.name}</h4>
                  <p className="text-xs text-slate-500 truncate">{selectedHotel.name} • {selectedHotel.cityName}, {selectedHotel.stateName}</p>
                  <p className="text-xs font-bold text-slate-800 mt-1">{formatPrice(selectedRoom.pricePerNight)} / night</p>
                </div>
              </div>

              {/* Date Selectors */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="p-3 bg-slate-50 rounded-xl border border-slate-200">
                  <label className="block text-xs font-bold text-slate-700 mb-1 flex items-center gap-1">
                    <Calendar className="w-3.5 h-3.5 text-orange-600" />
                    <span>Check-in Date</span>
                  </label>
                  <input
                    type="date"
                    value={checkIn}
                    onChange={(e) => setCheckIn(e.target.value)}
                    className="w-full bg-white px-3 py-2 text-xs font-bold rounded-lg border border-slate-300 text-slate-800"
                  />
                  <span className="text-[10px] text-slate-400 mt-1 block">Check-in: {selectedHotel.checkInTime}</span>
                </div>

                <div className="p-3 bg-slate-50 rounded-xl border border-slate-200">
                  <label className="block text-xs font-bold text-slate-700 mb-1 flex items-center gap-1">
                    <Calendar className="w-3.5 h-3.5 text-emerald-600" />
                    <span>Check-out Date</span>
                  </label>
                  <input
                    type="date"
                    value={checkOut}
                    onChange={(e) => setCheckOut(e.target.value)}
                    className="w-full bg-white px-3 py-2 text-xs font-bold rounded-lg border border-slate-300 text-slate-800"
                  />
                  <span className="text-[10px] text-slate-400 mt-1 block">Check-out: {selectedHotel.checkOutTime}</span>
                </div>
              </div>

              {/* Occupancy Counter */}
              <div className="grid grid-cols-3 gap-3">
                <div className="p-3 bg-slate-50 rounded-xl border border-slate-200 text-center">
                  <label className="text-xs font-bold text-slate-700 block mb-1">Adults (12+ yrs)</label>
                  <select
                    value={adults}
                    onChange={(e) => setAdults(Number(e.target.value))}
                    className="w-full p-1.5 text-xs font-bold rounded-lg border border-slate-300 bg-white"
                  >
                    {[1, 2, 3, 4, 5, 6].map(n => <option key={n} value={n}>{n} Adult{n > 1 ? 's' : ''}</option>)}
                  </select>
                </div>

                <div className="p-3 bg-slate-50 rounded-xl border border-slate-200 text-center">
                  <label className="text-xs font-bold text-slate-700 block mb-1">Children (0-11 yrs)</label>
                  <select
                    value={childrenCount}
                    onChange={(e) => setChildrenCount(Number(e.target.value))}
                    className="w-full p-1.5 text-xs font-bold rounded-lg border border-slate-300 bg-white"
                  >
                    {[0, 1, 2, 3, 4].map(n => <option key={n} value={n}>{n} Child{n > 1 ? 'ren' : ''}</option>)}
                  </select>
                </div>

                <div className="p-3 bg-slate-50 rounded-xl border border-slate-200 text-center">
                  <label className="text-xs font-bold text-slate-700 block mb-1">Rooms Count</label>
                  <select
                    value={roomsCount}
                    onChange={(e) => setRoomsCount(Number(e.target.value))}
                    className="w-full p-1.5 text-xs font-bold rounded-lg border border-slate-300 bg-white"
                  >
                    {[1, 2, 3, 4, 5].map(n => <option key={n} value={n}>{n} Room{n > 1 ? 's' : ''}</option>)}
                  </select>
                </div>
              </div>

              {/* Price estimate for step 1 */}
              <div className="bg-slate-50 p-4 rounded-xl flex items-center justify-between text-xs">
                <div>
                  <span className="font-semibold text-slate-600">Calculated Stay:</span>
                  <p className="font-bold text-slate-900">{nights} Night{nights > 1 ? 's' : ''} • {roomsCount} Room{roomsCount > 1 ? 's' : ''}</p>
                </div>
                <div className="text-right">
                  <span className="text-slate-500">Base Estimate:</span>
                  <p className="text-base font-black text-slate-900">{formatPrice(basePrice)}</p>
                </div>
              </div>
            </div>
          )}

          {/* STEP 2: GUEST DETAILS & INDIAN ID PROOF */}
          {step === 2 && (
            <div className="space-y-4">
              <h4 className="text-sm font-bold text-slate-800 flex items-center gap-1.5">
                <Users className="w-4 h-4 text-orange-600" />
                <span>Primary Guest Contact Details</span>
              </h4>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Full Name (As on Govt ID) *</label>
                  <input
                    type="text"
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    className="w-full px-3 py-2 text-xs rounded-xl border border-slate-300 text-slate-800 focus:ring-2 focus:ring-orange-500 focus:outline-hidden"
                    required
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Email for E-Voucher *</label>
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="w-full px-3 py-2 text-xs rounded-xl border border-slate-300 text-slate-800 focus:ring-2 focus:ring-orange-500 focus:outline-hidden"
                    required
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Mobile (+91 SMS/WhatsApp) *</label>
                  <input
                    type="tel"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    className="w-full px-3 py-2 text-xs rounded-xl border border-slate-300 text-slate-800 focus:ring-2 focus:ring-orange-500 focus:outline-hidden"
                    required
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Home State</label>
                  <input
                    type="text"
                    value={state}
                    onChange={(e) => setState(e.target.value)}
                    className="w-full px-3 py-2 text-xs rounded-xl border border-slate-300 text-slate-800 focus:ring-2 focus:ring-orange-500 focus:outline-hidden"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Home City</label>
                  <input
                    type="text"
                    value={city}
                    onChange={(e) => setCity(e.target.value)}
                    className="w-full px-3 py-2 text-xs rounded-xl border border-slate-300 text-slate-800 focus:ring-2 focus:ring-orange-500 focus:outline-hidden"
                  />
                </div>
              </div>

              {/* ID Proof Type */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Govt ID Type for Check-in *</label>
                  <select
                    value={idType}
                    onChange={(e) => setIdType(e.target.value)}
                    className="w-full px-3 py-2 text-xs rounded-xl border border-slate-300 text-slate-800 bg-white"
                  >
                    <option value="Aadhaar Card">Aadhaar Card (UIDAI)</option>
                    <option value="Passport">Passport (Indian / International)</option>
                    <option value="Voter ID">Voter ID (Election Commission of India)</option>
                    <option value="Driving License">Driving License</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">ID Number (or Last 4 Digits)</label>
                  <input
                    type="text"
                    value={idNumber}
                    onChange={(e) => setIdNumber(e.target.value)}
                    placeholder="XXXX-XXXX-4819"
                    className="w-full px-3 py-2 text-xs rounded-xl border border-slate-300 text-slate-800 font-mono"
                  />
                </div>
              </div>

              {/* Special Desi Requests */}
              <div className="pt-3 border-t border-slate-200">
                <label className="block text-xs font-bold text-slate-800 mb-2">
                  Special Indian Stay Preferences (Free of charge):
                </label>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs">
                  {[
                    'Pure Veg / Satvik dining preference',
                    'Temple Darshan timing guidance',
                    'Early Check-in if available',
                    'High floor quiet room',
                    'Extra bed pillows & blankets',
                    'Jain Food (No Onion / No Garlic)'
                  ].map((req) => (
                    <label key={req} className="flex items-center gap-2 p-2 rounded-xl bg-slate-50 border border-slate-200 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={specialRequests.includes(req)}
                        onChange={() => toggleSpecialRequest(req)}
                        className="rounded text-orange-600 focus:ring-orange-500 w-4 h-4"
                      />
                      <span>{req}</span>
                    </label>
                  ))}
                </div>
              </div>

              {/* GST Invoice Toggle */}
              <div className="pt-2">
                <label className="flex items-center gap-2 text-xs font-semibold text-slate-700 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={hasGst}
                    onChange={(e) => setHasGst(e.target.checked)}
                    className="rounded text-orange-600 w-4 h-4"
                  />
                  <span>I need a GST Invoice for Business Tax Input Credit</span>
                </label>

                {hasGst && (
                  <div className="grid grid-cols-2 gap-3 mt-2 p-3 bg-slate-50 rounded-xl border border-slate-200">
                    <input
                      type="text"
                      placeholder="GSTIN (e.g. 33AAAAA0000A1Z5)"
                      value={gstNumber}
                      onChange={(e) => setGstNumber(e.target.value)}
                      className="px-3 py-1.5 text-xs rounded-lg border border-slate-300 font-mono uppercase"
                    />
                    <input
                      type="text"
                      placeholder="Company Registered Name"
                      value={companyName}
                      onChange={(e) => setCompanyName(e.target.value)}
                      className="px-3 py-1.5 text-xs rounded-lg border border-slate-300"
                    />
                  </div>
                )}
              </div>
            </div>
          )}

          {/* STEP 3: PAYMENT GATEWAY & COUPONS */}
          {step === 3 && (
            <div className="space-y-6">
              
              {/* Promo Coupon Application Bar */}
              <div className="bg-amber-50/70 p-4 rounded-2xl border border-amber-200">
                <div className="flex items-center gap-1.5 text-xs font-bold text-amber-950 mb-2">
                  <Tag className="w-3.5 h-3.5 text-amber-700" />
                  <span>Apply Promotional Coupon Code:</span>
                </div>

                <form onSubmit={handleApplyCoupon} className="flex gap-2">
                  <input
                    type="text"
                    placeholder="Enter Coupon (e.g. NAMASTE15)"
                    value={couponCode}
                    onChange={(e) => setCouponCode(e.target.value.toUpperCase())}
                    className="flex-1 px-3 py-2 text-xs font-mono font-bold uppercase rounded-xl border border-amber-300 bg-white text-slate-900"
                  />
                  <button
                    type="submit"
                    className="px-4 py-2 bg-amber-700 hover:bg-amber-800 text-white rounded-xl text-xs font-bold"
                  >
                    Apply Code
                  </button>
                </form>

                {appliedCoupon && (
                  <p className="text-xs text-emerald-700 font-semibold mt-1.5 flex items-center gap-1">
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    <span>Coupon <strong>{appliedCoupon.code}</strong> applied! You saved ₹{discountAmount.toLocaleString('en-IN')}.</span>
                  </p>
                )}
                {couponError && (
                  <p className="text-xs text-rose-600 font-semibold mt-1.5">{couponError}</p>
                )}
              </div>

              {/* Payment Methods Tabs */}
              <div>
                <label className="block text-xs font-bold text-slate-800 uppercase tracking-wider mb-2">
                  Select Payment Method
                </label>

                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                  <button
                    type="button"
                    onClick={() => setPaymentMethod('upi')}
                    className={`p-3 rounded-xl border text-center transition-all flex flex-col items-center gap-1 ${
                      paymentMethod === 'upi'
                        ? 'bg-orange-50 border-orange-500 text-orange-800 font-bold shadow-2xs'
                        : 'bg-white border-slate-200 text-slate-700 hover:bg-slate-50'
                    }`}
                  >
                    <Smartphone className="w-5 h-5 text-orange-600" />
                    <span className="text-xs">UPI / QR Code</span>
                    <span className="text-[9px] text-emerald-600 font-bold">Zero Fee</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => setPaymentMethod('card')}
                    className={`p-3 rounded-xl border text-center transition-all flex flex-col items-center gap-1 ${
                      paymentMethod === 'card'
                        ? 'bg-orange-50 border-orange-500 text-orange-800 font-bold shadow-2xs'
                        : 'bg-white border-slate-200 text-slate-700 hover:bg-slate-50'
                    }`}
                  >
                    <CreditCard className="w-5 h-5 text-blue-600" />
                    <span className="text-xs">Debit / Credit Card</span>
                    <span className="text-[9px] text-slate-400">RuPay/Visa/MC</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => setPaymentMethod('netbanking')}
                    className={`p-3 rounded-xl border text-center transition-all flex flex-col items-center gap-1 ${
                      paymentMethod === 'netbanking'
                        ? 'bg-orange-50 border-orange-500 text-orange-800 font-bold shadow-2xs'
                        : 'bg-white border-slate-200 text-slate-700 hover:bg-slate-50'
                    }`}
                  >
                    <Landmark className="w-5 h-5 text-emerald-600" />
                    <span className="text-xs">Net Banking</span>
                    <span className="text-[9px] text-slate-400">All Indian Banks</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => setPaymentMethod('pay_at_hotel')}
                    className={`p-3 rounded-xl border text-center transition-all flex flex-col items-center gap-1 ${
                      paymentMethod === 'pay_at_hotel'
                        ? 'bg-orange-50 border-orange-500 text-orange-800 font-bold shadow-2xs'
                        : 'bg-white border-slate-200 text-slate-700 hover:bg-slate-50'
                    }`}
                  >
                    <Building className="w-5 h-5 text-purple-600" />
                    <span className="text-xs">Pay at Hotel</span>
                    <span className="text-[9px] text-slate-400">Cash / Card on desk</span>
                  </button>
                </div>
              </div>

              {/* Dynamic Payment Details Area */}
              <div className="bg-slate-50 p-4 rounded-2xl border border-slate-200">
                {paymentMethod === 'upi' && (
                  <div className="space-y-4">
                    {/* UPI App selector tabs */}
                    <div className="flex gap-2">
                      {(['qr', 'gpay', 'phonepe', 'paytm'] as const).map((app) => (
                        <button
                          key={app}
                          type="button"
                          onClick={() => setUpiApp(app)}
                          className={`flex-1 py-2.5 rounded-xl text-xs font-bold border transition-all ${
                            upiApp === app
                              ? 'bg-white border-orange-500 text-orange-700 shadow-xs'
                              : 'bg-slate-100 border-slate-200 text-slate-600 hover:bg-slate-200/50'
                          }`}
                        >
                          {app === 'qr' && 'Show QR Code'}
                          {app === 'gpay' && 'Google Pay ID'}
                          {app === 'phonepe' && 'PhonePe ID'}
                          {app === 'paytm' && 'Paytm ID'}
                        </button>
                      ))}
                    </div>

                    {upiApp === 'qr' ? (
                      <div className="flex flex-col items-center justify-center p-6 bg-slate-50 rounded-3xl border border-slate-200/60 space-y-4">
                        {/* GPay Style Header */}
                        <div className="flex items-center gap-3 w-full max-w-xs px-2">
                          {/* Circular Avatar */}
                          <div className="w-10 h-10 rounded-full bg-linear-to-tr from-orange-500 via-amber-500 to-indigo-600 flex items-center justify-center text-white font-black text-sm shadow-md shrink-0 border-2 border-white">
                            KK
                          </div>
                          <div className="min-w-0">
                            <h5 className="text-sm font-bold text-slate-800 truncate leading-none">
                              Krishna Kumar K_I_T_6_9_7_5_0
                            </h5>
                            <span className="text-[10px] text-slate-400 mt-1 block">Verified UPI Payee</span>
                          </div>
                        </div>

                        {/* GPay QR Card */}
                        <div className="w-full max-w-xs bg-white rounded-3xl p-5 shadow-lg border border-slate-100 flex flex-col items-center space-y-4">
                          <div className="relative p-2 bg-slate-50 rounded-2xl border border-slate-100/80">
                            <img 
                              src={`https://api.qrserver.com/v1/create-qr-code/?size=220x220&data=${encodeURIComponent(`upi://pay?pa=kk6308608-1@oksbi&pn=Krishna%20Kumar%20K_I_T_6_9_7_5_0&am=${totalAmount}&cu=INR&tn=Hostel%20Booking`)}`} 
                              alt="UPI QR Code" 
                              className="w-48 h-48 rounded-xl object-contain" 
                            />
                            {/* Inner Logo overlay */}
                            <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
                              <div className="bg-white p-1.5 rounded-lg shadow-xs border border-slate-100">
                                <div className="w-6 h-6 rounded bg-linear-to-br from-blue-500 to-emerald-500 flex items-center justify-center text-[10px] font-black text-white font-serif">
                                  ₹
                                </div>
                              </div>
                            </div>
                          </div>
                          
                          <div className="text-center space-y-1">
                            <span className="text-[10px] text-slate-400 block uppercase tracking-wider font-semibold">UPI ID</span>
                            <span className="text-xs font-bold text-slate-800 font-mono tracking-wide select-all bg-slate-50 px-2.5 py-1 rounded-lg border border-slate-100 block">
                              kk6308608-1@oksbi
                            </span>
                          </div>
                        </div>

                        {/* QR Code Footer */}
                        <div className="text-center space-y-3 flex flex-col items-center w-full max-w-xs">
                          <p className="text-xs font-bold text-slate-800">Scan to pay with any UPI app</p>
                          <p className="text-[10px] text-slate-500">Amount to pay: <span className="font-extrabold text-orange-600">₹{totalAmount.toLocaleString('en-IN')}</span></p>

                          {/* Upload screenshot box */}
                          <div className="w-full space-y-2 pt-2 text-left">
                            <label className="block text-[10px] font-extrabold text-slate-500 uppercase tracking-wider text-center">
                              Upload Payment Screenshot
                            </label>
                            
                            <div className="flex flex-col items-center justify-center border-2 border-dashed border-slate-300 hover:border-orange-500 rounded-2xl p-4 bg-slate-50 relative transition-all cursor-pointer">
                              {previewUrl ? (
                                <div className="relative w-full flex flex-col items-center">
                                  <img src={previewUrl} alt="Receipt preview" className="max-h-36 rounded-lg object-contain shadow-xs animate-fadeIn" />
                                  <button 
                                    type="button" 
                                    onClick={(e) => {
                                      e.stopPropagation();
                                      setSelectedFile(null);
                                      setPreviewUrl(null);
                                      setVerificationError(null);
                                    }} 
                                    className="absolute -top-2 -right-2 p-1.5 bg-rose-600 hover:bg-rose-700 text-white rounded-full shadow-md transition-colors"
                                  >
                                    <X className="w-3 h-3" />
                                  </button>
                                </div>
                              ) : (
                                <label className="w-full flex flex-col items-center justify-center space-y-1.5 cursor-pointer">
                                  <QrCode className="w-8 h-8 text-slate-400" />
                                  <span className="text-[11px] font-bold text-slate-600">Click to upload screenshot</span>
                                  <span className="text-[9px] text-slate-400">PNG, JPG, or JPEG</span>
                                  <input 
                                    type="file" 
                                    accept="image/*" 
                                    onChange={handleFileChange} 
                                    className="hidden" 
                                  />
                                </label>
                              )}
                            </div>

                            {verificationError && (
                              <div className="p-2.5 bg-rose-50 border border-rose-100 text-[10px] font-bold text-rose-600 rounded-xl leading-snug text-center">
                                ⚠️ {verificationError}
                              </div>
                            )}

                            {previewUrl && (
                              <button
                                type="button"
                                onClick={handleVerifyPayment}
                                disabled={isProcessing}
                                className="w-full py-2.5 bg-orange-600 hover:bg-orange-700 disabled:opacity-50 text-white font-bold rounded-xl text-xs shadow-md transition-all flex items-center justify-center gap-2 cursor-pointer"
                              >
                                {isProcessing ? 'Google AI Verifying...' : 'Verify & Confirm Booking'}
                              </button>
                            )}
                          </div>

                          {/* Live Status indicator */}
                          {isProcessing && (
                            <div className="flex items-center gap-2 text-xs font-bold text-emerald-700 bg-emerald-50 border border-emerald-100 px-4 py-2 rounded-2xl animate-pulse">
                              <span className="w-2.5 h-2.5 rounded-full bg-emerald-600 animate-ping"></span>
                              <span>Verifying transaction with Google AI Studio...</span>
                            </div>
                          )}
                        </div>
                      </div>
                    ) : (
                      <div className="space-y-3">
                        <label className="block text-xs font-bold text-slate-700 mb-1">
                          Enter {upiApp === 'gpay' ? 'Google Pay' : upiApp === 'phonepe' ? 'PhonePe' : 'Paytm'} UPI ID
                        </label>
                        <div className="flex gap-2">
                          <input
                            type="text"
                            value={upiId}
                            onChange={(e) => setUpiId(e.target.value)}
                            placeholder="username@bank"
                            className="flex-1 px-3 py-2 text-xs font-mono font-bold rounded-xl border border-slate-300 bg-white text-slate-800 focus:ring-2 focus:ring-orange-500 focus:outline-hidden"
                          />
                        </div>
                        <p className="text-[10px] text-slate-500">
                          Or switch to <span className="font-semibold text-orange-600 cursor-pointer underline" onClick={() => setUpiApp('qr')}>Show QR Code</span> to scan directly.
                        </p>
                      </div>
                    )}
                  </div>
                )}

                {paymentMethod === 'card' && (
                  <div className="space-y-3">
                    <div>
                      <label className="block text-xs font-bold text-slate-700 mb-1">Card Number (RuPay, Visa, MasterCard)</label>
                      <input
                        type="text"
                        value={cardNumber}
                        onChange={(e) => setCardNumber(e.target.value)}
                        className="w-full px-3 py-2 text-xs font-mono font-bold rounded-xl border border-slate-300 bg-white"
                      />
                    </div>
                    <div className="grid grid-cols-3 gap-2">
                      <div>
                        <label className="block text-xs font-bold text-slate-700 mb-1">Expiry</label>
                        <input
                          type="text"
                          value={cardExpiry}
                          onChange={(e) => setCardExpiry(e.target.value)}
                          className="w-full px-3 py-2 text-xs font-mono rounded-xl border border-slate-300 bg-white text-center"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-bold text-slate-700 mb-1">CVV</label>
                        <input
                          type="password"
                          maxLength={4}
                          value={cardCvv}
                          onChange={(e) => setCardCvv(e.target.value)}
                          className="w-full px-3 py-2 text-xs font-mono rounded-xl border border-slate-300 bg-white text-center"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-bold text-slate-700 mb-1">Cardholder</label>
                        <input
                          type="text"
                          value={cardName}
                          onChange={(e) => setCardName(e.target.value)}
                          className="w-full px-3 py-2 text-xs uppercase font-bold rounded-xl border border-slate-300 bg-white"
                        />
                      </div>
                    </div>
                  </div>
                )}

                {paymentMethod === 'netbanking' && (
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">Select Bank</label>
                    <select
                      value={selectedBank}
                      onChange={(e) => setSelectedBank(e.target.value)}
                      className="w-full px-3 py-2 text-xs font-bold rounded-xl border border-slate-300 bg-white"
                    >
                      <option value="State Bank of India (SBI)">State Bank of India (SBI)</option>
                      <option value="HDFC Bank">HDFC Bank</option>
                      <option value="ICICI Bank">ICICI Bank</option>
                      <option value="Axis Bank">Axis Bank</option>
                      <option value="Punjab National Bank (PNB)">Punjab National Bank (PNB)</option>
                      <option value="Bank of Baroda">Bank of Baroda</option>
                      <option value="Canara Bank">Canara Bank</option>
                    </select>
                  </div>
                )}

                {paymentMethod === 'pay_at_hotel' && (
                  <div className="text-xs text-slate-700 space-y-1">
                    <p className="font-bold text-emerald-700">✓ No advance payment required now.</p>
                    <p className="text-slate-500">Pay directly during check-in at the hotel reception via Cash, UPI, or Credit Card.</p>
                  </div>
                )}
              </div>

              {/* Price Breakdown Final Receipt Card */}
              <div className="bg-slate-900 text-white p-5 rounded-2xl space-y-2">
                <div className="flex justify-between text-xs text-slate-300">
                  <span>Room Tariff ({selectedRoom.name} × {nights} Nights × {roomsCount} Rm):</span>
                  <span className="font-mono">{formatPrice(basePrice)}</span>
                </div>
                <div className="flex justify-between text-xs text-slate-300">
                  <span>Indian GST (12% Hotel Tax):</span>
                  <span className="font-mono">+{formatPrice(gstAmount)}</span>
                </div>
                {discountAmount > 0 && (
                  <div className="flex justify-between text-xs text-emerald-400 font-bold">
                    <span>Festive Discount Coupon ({appliedCoupon?.code}):</span>
                    <span className="font-mono">-{formatPrice(discountAmount)}</span>
                  </div>
                )}
                <div className="pt-2 border-t border-slate-700 flex justify-between items-baseline">
                  <span className="text-sm font-bold text-white">Total Amount Payable:</span>
                  <span className="text-2xl font-black text-amber-300 font-serif">{formatPrice(totalAmount)}</span>
                </div>
              </div>

            </div>
          )}

        </div>

        {/* Modal Footer Controls */}
        <div className="bg-slate-50 px-6 py-4 border-t border-slate-200 flex items-center justify-between shrink-0">
          {step > 1 ? (
            <button
              onClick={() => setStep((step - 1) as any)}
              className="px-4 py-2.5 rounded-xl border border-slate-300 hover:bg-slate-200 text-slate-700 text-xs font-bold flex items-center gap-1.5"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>Back</span>
            </button>
          ) : (
            <button
              onClick={() => setIsBookingModalOpen(false)}
              className="px-4 py-2.5 rounded-xl border border-slate-300 hover:bg-slate-200 text-slate-700 text-xs font-bold"
            >
              Cancel
            </button>
          )}

          {step < 3 ? (
            <button
              onClick={() => setStep((step + 1) as any)}
              className="px-6 py-2.5 bg-orange-600 hover:bg-orange-700 text-white rounded-xl text-xs font-bold shadow-md flex items-center gap-1.5"
            >
              <span>Continue to Next Step</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          ) : (
            (paymentMethod === 'upi' && upiApp === 'qr') ? (
              <div className="text-xs text-slate-500 font-bold bg-slate-100 px-4 py-2.5 rounded-xl border border-slate-200">
                <span>Upload payment screenshot above to confirm booking</span>
              </div>
            ) : (
              <button
                onClick={handleFinalPayment}
                disabled={isProcessing}
                className="px-8 py-3 bg-linear-to-r from-orange-600 via-amber-600 to-emerald-600 hover:from-orange-700 hover:to-emerald-700 text-white rounded-xl text-xs font-black shadow-lg hover:shadow-xl transition-all flex items-center gap-2 disabled:opacity-50"
              >
                <Lock className="w-4 h-4" />
                <span>{isProcessing ? 'Confirming Indian Reservation...' : `Pay & Confirm Booking (${formatPrice(totalAmount)})`}</span>
              </button>
            )
          )}
        </div>

      </div>
    </div>
  );
};
