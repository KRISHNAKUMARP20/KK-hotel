import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import { Hotel, Room, Booking, User, HotelCategory, RoomType } from '../../types';
import { INITIAL_USERS } from '../../data/mockData';
import { 
  Building2, 
  Bed, 
  Users, 
  CalendarCheck, 
  CreditCard, 
  Plus, 
  Trash2, 
  Edit, 
  CheckCircle, 
  XCircle, 
  Search, 
  ShieldCheck, 
  IndianRupee, 
  Sparkles, 
  MapPin,
  TrendingUp,
  Landmark,
  Eye,
  EyeOff,
  Mail,
  Check,
  Database,
  Cloud,
  RefreshCw,
  RotateCcw,
  Lock,
  ArrowRight
} from 'lucide-react';

export const AdminPortalView: React.FC = () => {
  const { 
    hotels, 
    setHotels, 
    bookings, 
    setBookings, 
    users, 
    setUsers, 
    states, 
    cities, 
    formatPrice, 
    showToast,
    setCurrentBooking,
    setCurrentView,
    currentUser,
    loginUser,
    setIsAuthModalOpen,
    isFirebaseConnected,
    isFirebaseSyncing,
    syncToFirebaseNow,
    clearAllDataFresh
  } = useApp();

  const [activeTab, setActiveTab] = useState<'hotels' | 'rooms' | 'users' | 'bookings' | 'payments'>('rooms');

  // --- Admin Login Form State ---
  const [adminEmail, setAdminEmail] = useState('');
  const [adminPassword, setAdminPassword] = useState('');
  const [showAdminPassword, setShowAdminPassword] = useState(false);

  const handleAdminLoginSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const response = await fetch('/api/admin-login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username: adminEmail, password: adminPassword })
      });
      const data = await response.json();
      if (data.success) {
        loginUser(data.user);
        showToast('success', 'Admin Authenticated', `Welcome back, ${data.user.name}. Logged in with full inventory controls.`);
      } else {
        showToast('error', 'Authentication Failed', data.message || 'Invalid admin credentials.');
      }
    } catch (error) {
      showToast('error', 'Connection Error', 'Failed to connect to authentication server.');
    }
  };

  // --- Search & Filters ---
  const [hotelSearch, setHotelSearch] = useState('');
  const [bookingSearch, setBookingSearch] = useState('');
  const [selectedHotelForRooms, setSelectedHotelForRooms] = useState<string>(hotels[0]?.id || '');

  // --- Add Hotel Modal State ---
  const [isAddHotelOpen, setIsAddHotelOpen] = useState(false);
  const [newHotelName, setNewHotelName] = useState('');
  const [newHotelTagline, setNewHotelTagline] = useState('');
  const [newHotelState, setNewHotelState] = useState('Tamil Nadu');
  const [newHotelCity, setNewHotelCity] = useState('Chennai');
  const [newHotelCategory, setNewHotelCategory] = useState<HotelCategory>('Heritage Palace');
  const [newHotelPrice, setNewHotelPrice] = useState(6500);
  const [newHotelAddress, setNewHotelAddress] = useState('');
  const [newHotelPincode, setNewHotelPincode] = useState('600034');
  const [newHotelImage, setNewHotelImage] = useState('https://images.unsplash.com/photo-1590490360182-c33d57733427?auto=format&fit=crop&w=1000&q=80');
  const [newHotelPureVeg, setNewHotelPureVeg] = useState(true);
  const [newHotelDarshan, setNewHotelDarshan] = useState(true);
  const [newHotelEmail, setNewHotelEmail] = useState('');
  const [newHotelPhone, setNewHotelPhone] = useState('');

  // --- Add Room Modal State ---
  const [isAddRoomOpen, setIsAddRoomOpen] = useState(false);
  const [newRoomName, setNewRoomName] = useState('');
  const [newRoomType, setNewRoomType] = useState<RoomType>('Deluxe Room');
  const [newRoomPrice, setNewRoomPrice] = useState(4500);
  const [newRoomCapacity, setNewRoomCapacity] = useState(2);
  const [newRoomBed, setNewRoomBed] = useState('1 King Size Bed');
  const [newRoomSize, setNewRoomSize] = useState(420);
  const [newRoomBreakfast, setNewRoomBreakfast] = useState(true);

  // --- Financial Aggregates ---
  const totalRevenue = bookings.reduce((sum, b) => b.status !== 'Cancelled' ? sum + b.totalAmount : sum, 0);
  const totalGst = bookings.reduce((sum, b) => b.status !== 'Cancelled' ? sum + b.gstAmount : sum, 0);
  const totalRoomsCount = hotels.reduce((sum, h) => sum + h.rooms.length, 0);

  // --- Handlers for Hotels ---
  const handleCreateHotel = (e: React.FormEvent) => {
    e.preventDefault();
    const newId = `hotel-${Date.now()}`;
    const createdHotel: Hotel = {
      id: newId,
      name: newHotelName,
      tagline: newHotelTagline || 'Authentic Indian hospitality experience',
      stateId: newHotelState.toLowerCase().replace(/\s+/g, '-'),
      stateName: newHotelState,
      cityId: newHotelCity.toLowerCase().replace(/\s+/g, '-'),
      cityName: newHotelCity,
      category: newHotelCategory,
      rating: 4.8,
      reviewCount: 1,
      priceStartingFrom: Number(newHotelPrice),
      originalPrice: Math.round(Number(newHotelPrice) * 1.25),
      featured: true,
      address: newHotelAddress || `Near Main Landmark, ${newHotelCity}`,
      pincode: newHotelPincode,
      images: [
        newHotelImage,
        'https://images.unsplash.com/photo-1582719478250-c89cae4dc85b?auto=format&fit=crop&w=1000&q=80'
      ],
      description: `${newHotelName} offers exceptional Indian luxury, traditional local cuisine, and comfortable modern rooms.`,
      facilities: [
        'Free High-Speed Wi-Fi',
        '24/7 Front Desk',
        'In-House Multi-Cuisine Restaurant',
        'Air Conditioning',
        'Pure Veg Dining Kitchen',
        'Airport & Station Transfers'
      ],
      nearbyLandmarks: [
        { name: `${newHotelCity} Central Station`, distance: '3.5 km', type: 'railway' },
        { name: 'Famous City Temple & Bazaar', distance: '1.2 km', type: 'temple' }
      ],
      pureVegAvailable: newHotelPureVeg,
      jainFoodAvailable: true,
      templeDarshanAssistance: newHotelDarshan,
      coupleFriendly: true,
      checkInTime: '12:00 PM',
      checkOutTime: '11:00 AM',
      isActive: true,
      policies: [
        'Standard Check-in: 12:00 PM | Check-out: 11:00 AM',
        'Valid Government photo ID required (Aadhaar / Passport / Voter ID)',
        'Local couples allowed with valid ID verification'
      ],
      contactNumber: newHotelPhone || '+91 44 2833 7777',
      contactEmail: newHotelEmail || 'reservations@bharatstays.com',
      rooms: [
        {
          id: `room-${newId}-1`,
          hotelId: newId,
          name: 'Deluxe Heritage Room',
          type: 'Deluxe Room',
          pricePerNight: Number(newHotelPrice),
          originalPrice: Math.round(Number(newHotelPrice) * 1.2),
          maxGuests: 2,
          bedType: '1 King Bed',
          sizeSqFt: 380,
          image: newHotelImage,
          amenities: ['Air Conditioning', 'Free Wi-Fi', 'Coffee Maker', 'Mountain/City View'],
          freeBreakfast: true,
          freeCancellation: true,
          description: 'Spacious traditional room with plush bedding and high ceilings.',
          availableCount: 8,
          availableUnits: 8
        },
        {
          id: `room-${newId}-2`,
          hotelId: newId,
          name: 'Royal Maharaja Suite',
          type: 'Suite',
          pricePerNight: Number(newHotelPrice) * 1.8,
          originalPrice: Math.round(Number(newHotelPrice) * 2.2),
          maxGuests: 4,
          bedType: '2 King Beds',
          sizeSqFt: 650,
          image: 'https://images.unsplash.com/photo-1582719478250-c89cae4dc85b?auto=format&fit=crop&w=1000&q=80',
          amenities: ['Private Balcony', 'Living Area', 'Jacuzzi', 'Satvik Breakfast Included'],
          freeBreakfast: true,
          freeCancellation: true,
          description: 'Opulent suite with artisanal furnishings and dedicated butler service.',
          availableCount: 4,
          availableUnits: 4
        }
      ],
      reviews: []
    };

    setHotels([createdHotel, ...hotels]);
    setIsAddHotelOpen(false);
    setNewHotelName('');
    setNewHotelEmail('');
    setNewHotelPhone('');
    showToast('success', 'Hotel Added', `Successfully added ${createdHotel.name} to KK HOTEL APP inventory.`);
  };

  const handleDeleteHotel = (hotelId: string) => {
    if (confirm('Are you sure you want to remove this hotel from the directory?')) {
      setHotels(hotels.filter(h => h.id !== hotelId));
      showToast('info', 'Hotel Deleted', 'Hotel removed successfully.');
    }
  };

  const handleToggleHotelActive = (hotelId: string) => {
    setHotels(hotels.map(h => h.id === hotelId ? { ...h, isActive: !h.isActive } : h));
    showToast('info', 'Status Updated', 'Hotel status toggled.');
  };

  // --- Handlers for Rooms ---
  const handleAddRoom = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedHotelForRooms) return;

    const newRoomObj: Room = {
      id: `room-custom-${Date.now()}`,
      hotelId: selectedHotelForRooms,
      name: newRoomName || `${newRoomType} Luxury`,
      type: newRoomType,
      pricePerNight: Number(newRoomPrice),
      originalPrice: Math.round(Number(newRoomPrice) * 1.2),
      maxGuests: Number(newRoomCapacity),
      bedType: newRoomBed,
      sizeSqFt: Number(newRoomSize),
      image: 'https://images.unsplash.com/photo-1590490360182-c33d57733427?auto=format&fit=crop&w=800&q=80',
      amenities: ['Smart TV', 'AC', 'Room Service', 'Wi-Fi'],
      freeBreakfast: newRoomBreakfast,
      freeCancellation: true,
      description: 'Well-appointed room with authentic Indian decor and premium comforts.',
      availableCount: 5,
      availableUnits: 5
    };

    setHotels(hotels.map(h => {
      if (h.id === selectedHotelForRooms) {
        return { ...h, rooms: [...h.rooms, newRoomObj] };
      }
      return h;
    }));

    setIsAddRoomOpen(false);
    setNewRoomName('');
    showToast('success', 'Room Added', 'New room category added to hotel.');
  };

  const handleDeleteRoom = (hotelId: string, roomId: string) => {
    setHotels(hotels.map(h => {
      if (h.id === hotelId) {
        return { ...h, rooms: h.rooms.filter(r => r.id !== roomId) };
      }
      return h;
    }));
    showToast('info', 'Room Removed', 'Room category deleted.');
  };

  // --- Handlers for Bookings ---
  const handleUpdateBookingStatus = (bookingId: string, newStatus: 'Confirmed' | 'Completed' | 'Cancelled') => {
    setBookings(bookings.map(b => b.id === bookingId ? { ...b, status: newStatus } : b));
    showToast('success', 'Booking Updated', `Booking ${bookingId} marked as ${newStatus}`);
  };

  const currentSelectedHotel = hotels.find(h => h.id === selectedHotelForRooms) || hotels[0];

  if (!currentUser || currentUser.role !== 'admin') {
    return (
      <div className="flex-1 flex items-center justify-center py-20 px-4 min-h-[calc(100vh-140px)]">
        <div className="w-full max-w-md bg-white rounded-3xl border border-slate-200 shadow-2xl overflow-hidden animate-in fade-in duration-300">
          <div className="bg-slate-900 p-6 text-center text-white relative">
            <div className="flex items-center justify-center gap-3 mb-2 mt-1">
              <img 
                src="/logo.png" 
                alt="KK HOTEL APP Logo" 
                className="w-11 h-11 rounded-xl shadow-md object-cover"
              />
              <div className="text-left">
                <h3 className="text-sm font-bold font-serif text-white leading-none">KK HOTEL APP</h3>
                <span className="text-[10px] text-amber-400 font-semibold uppercase tracking-wider">Admin Portal</span>
              </div>
            </div>
            <p className="text-[11px] text-slate-400">Secure Access Portal</p>
          </div>

          <div className="p-6 space-y-4">
            <form onSubmit={handleAdminLoginSubmit} className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Admin Username / Email</label>
                <div className="relative">
                  <div className="absolute left-3.5 inset-y-0 flex items-center pointer-events-none">
                    <Mail className="w-4 h-4 text-slate-400" />
                  </div>
                  <input
                    type="text"
                    placeholder="Enter Admin Username or Email"
                    value={adminEmail}
                    onChange={(e) => setAdminEmail(e.target.value)}
                    className="w-full pl-10 pr-3 py-2.5 text-sm rounded-xl border border-slate-300 text-slate-800 focus:ring-2 focus:ring-orange-500 focus:outline-hidden"
                    required
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Password</label>
                <div className="relative">
                  <div className="absolute left-3.5 inset-y-0 flex items-center pointer-events-none">
                    <Lock className="w-4 h-4 text-slate-400" />
                  </div>
                  <input
                    type={showAdminPassword ? 'text' : 'password'}
                    placeholder="••••••••"
                    value={adminPassword}
                    onChange={(e) => setAdminPassword(e.target.value)}
                    className="w-full pl-10 pr-10 py-2.5 text-sm rounded-xl border border-slate-300 text-slate-800 focus:ring-2 focus:ring-orange-500 focus:outline-hidden"
                    required
                  />
                  <button
                    type="button"
                    onClick={() => setShowAdminPassword(!showAdminPassword)}
                    className="absolute right-3 inset-y-0 flex items-center text-slate-400 hover:text-slate-600"
                  >
                    {showAdminPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              <button
                type="submit"
                className="w-full py-3 bg-slate-900 hover:bg-slate-800 text-amber-300 rounded-xl font-bold text-sm shadow-md transition-all flex items-center justify-center gap-2 mt-2 cursor-pointer"
              >
                <span>🔐 Authenticate Securely</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </form>
          </div>
      </div>

        <div className="text-center">
          <button
            onClick={() => setCurrentView('hotels')}
            className="text-xs font-bold text-slate-500 hover:text-slate-800 underline"
          >
            ← Return to Hotel Booking
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      
      <div className="bg-slate-900 rounded-3xl p-6 sm:p-8 text-white shadow-xl flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div>
          <div className="flex items-center gap-2 text-xs font-bold text-orange-400 uppercase tracking-widest mb-1">
            <ShieldCheck className="w-4 h-4" />
            <span>KK HOTEL APP Administrator Portal</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-black font-serif">
            Room Inventory Management
          </h1>
          <p className="text-xs text-slate-300 mt-1">
            Configure room types, pricing, capacity and availability rules across properties
          </p>
        </div>

        {/* Logged In Admin Profile */}
        {currentUser && (
          <div className="flex items-center gap-3 bg-white/10 backdrop-blur-md px-4 py-2.5 rounded-2xl border border-white/10 shrink-0">
            <img 
              src={currentUser.avatar} 
              alt={currentUser.name} 
              className="w-10 h-10 rounded-full object-cover border border-amber-400"
            />
            <div className="text-left">
              <p className="text-xs font-bold text-white leading-none">{currentUser.name}</p>
              <p className="text-[10px] text-slate-300 mt-1">{currentUser.email}</p>
              <span className="inline-flex items-center gap-1 px-1.5 py-0.2 rounded text-[9px] font-bold bg-amber-500/25 text-amber-300 border border-amber-400/20 mt-1">
                🛡️ Root Admin Role
              </span>
            </div>
          </div>
        )}
      </div>

      {/* Firebase Cloud Firestore Sync Status Bar & Controls */}
      <div className="bg-linear-to-r from-amber-50 to-orange-50 border border-orange-200/80 rounded-2xl p-4 flex flex-col md:flex-row md:items-center justify-between gap-3 shadow-xs">
        <div className="flex items-center gap-3">
          <div className={`p-2.5 rounded-xl ${isFirebaseConnected ? 'bg-emerald-100 text-emerald-700' : 'bg-amber-100 text-amber-700'}`}>
            <Database className="w-5 h-5" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="text-xs font-bold text-slate-900">Google Cloud Firebase Firestore</span>
              <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold ${
                isFirebaseConnected ? 'bg-emerald-100 text-emerald-800' : 'bg-amber-100 text-amber-800'
              }`}>
                <span className={`w-1.5 h-1.5 rounded-full ${isFirebaseConnected ? 'bg-emerald-500 animate-pulse' : 'bg-amber-500'}`}></span>
                {isFirebaseConnected ? 'Live Cloud Connected' : 'Local Fallback Mode'}
              </span>
            </div>
            <p className="text-[11px] text-slate-600">
              Database: <code className="font-mono text-orange-700 bg-orange-100/60 px-1 py-0.5 rounded text-[10px]">ai-studio-bharatstaysindia</code> • Real-time synchronization active for hotels, rooms, bookings & users.
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <button
            onClick={() => clearAllDataFresh()}
            className="inline-flex items-center justify-center gap-1 px-3 py-2 rounded-xl text-xs font-semibold bg-white hover:bg-slate-100 text-slate-700 border border-slate-200 shadow-2xs transition-colors"
            title="Reset user sessions, bookings, and wishlist to fresh state"
          >
            <RotateCcw className="w-3.5 h-3.5 text-slate-500" />
            <span>Fresh Reset</span>
          </button>

          <button
            onClick={() => syncToFirebaseNow()}
            disabled={isFirebaseSyncing}
            className="inline-flex items-center justify-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-bold bg-orange-600 hover:bg-orange-700 text-white shadow-xs transition-colors disabled:opacity-50"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${isFirebaseSyncing ? 'animate-spin' : ''}`} />
            <span>{isFirebaseSyncing ? 'Syncing...' : 'Sync to Firestore'}</span>
          </button>
        </div>
      </div>

      {/* Navigation Sub-Tabs Bar Hidden - Only Rooms Management Visible */}

      {/* ──────────────── 1. HOTELS MANAGEMENT TAB ──────────────── */}
      {activeTab === 'hotels' && (
        <div className="space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="relative w-full sm:w-72">
              <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
              <input
                type="text"
                placeholder="Search hotel by name, state, city..."
                value={hotelSearch}
                onChange={(e) => setHotelSearch(e.target.value)}
                className="w-full pl-10 pr-4 py-2 text-xs rounded-xl border border-slate-300"
              />
            </div>

            <button
              onClick={() => setIsAddHotelOpen(true)}
              className="px-4 py-2.5 bg-orange-600 hover:bg-orange-700 text-white rounded-xl text-xs font-bold shadow-md flex items-center gap-1.5 shrink-0"
            >
              <Plus className="w-4 h-4" />
              <span>Add New Indian Property</span>
            </button>
          </div>

          {/* Add Hotel Modal */}
          {isAddHotelOpen && (
            <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
              <div className="bg-white rounded-3xl p-6 max-w-2xl w-full shadow-2xl space-y-4 max-h-[90vh] overflow-y-auto">
                <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                  <h3 className="text-base font-bold text-slate-900 font-serif">Add New Property to Directory</h3>
                  <button onClick={() => setIsAddHotelOpen(false)} className="text-slate-400 hover:text-slate-600">✕</button>
                </div>

                <form onSubmit={handleCreateHotel} className="space-y-4">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className="block text-xs font-bold text-slate-700 mb-1">Hotel / Resort Name *</label>
                      <input
                        type="text"
                        placeholder="e.g. Radisson Blu Temple Bay"
                        value={newHotelName}
                        onChange={(e) => setNewHotelName(e.target.value)}
                        className="w-full p-2 text-xs rounded-xl border border-slate-300"
                        required
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-bold text-slate-700 mb-1">Category *</label>
                      <select
                        value={newHotelCategory}
                        onChange={(e) => setNewHotelCategory(e.target.value as any)}
                        className="w-full p-2 text-xs rounded-xl border border-slate-300 bg-white"
                      >
                        <option value="Heritage Palace">Heritage Palace</option>
                        <option value="5 Star Luxury">5 Star Luxury</option>
                        <option value="Hill Resort">Hill Resort</option>
                        <option value="Beachside">Beachside</option>
                        <option value="Spiritual & Temple">Spiritual & Temple</option>
                        <option value="Boutique Stay">Boutique Stay</option>
                        <option value="Business Hotel">Business Hotel</option>
                      </select>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    <div>
                      <label className="block text-xs font-bold text-slate-700 mb-1">State *</label>
                      <select
                        value={newHotelState}
                        onChange={(e) => setNewHotelState(e.target.value)}
                        className="w-full p-2 text-xs rounded-xl border border-slate-300 bg-white"
                      >
                        {states.map(s => <option key={s.id} value={s.name}>{s.name}</option>)}
                      </select>
                    </div>

                    <div>
                      <label className="block text-xs font-bold text-slate-700 mb-1">City *</label>
                      <input
                        type="text"
                        placeholder="e.g. Chennai"
                        value={newHotelCity}
                        onChange={(e) => setNewHotelCity(e.target.value)}
                        className="w-full p-2 text-xs rounded-xl border border-slate-300"
                        required
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-bold text-slate-700 mb-1">Starting Price (₹) *</label>
                      <input
                        type="number"
                        value={newHotelPrice}
                        onChange={(e) => setNewHotelPrice(Number(e.target.value))}
                        className="w-full p-2 text-xs rounded-xl border border-slate-300 font-mono"
                        required
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">Street Address</label>
                    <input
                      type="text"
                      placeholder="e.g. 57 Covelong Road, Mahabalipuram"
                      value={newHotelAddress}
                      onChange={(e) => setNewHotelAddress(e.target.value)}
                      className="w-full p-2 text-xs rounded-xl border border-slate-300"
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-bold text-slate-700 mb-1">Contact Email</label>
                      <input
                        type="email"
                        placeholder="e.g. hotel@domain.com"
                        value={newHotelEmail}
                        onChange={(e) => setNewHotelEmail(e.target.value)}
                        className="w-full p-2 text-xs rounded-xl border border-slate-300"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-slate-700 mb-1">Contact Phone</label>
                      <input
                        type="text"
                        placeholder="e.g. +91 98765 43210"
                        value={newHotelPhone}
                        onChange={(e) => setNewHotelPhone(e.target.value)}
                        className="w-full p-2 text-xs rounded-xl border border-slate-300"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">Cover Image URL</label>
                    <input
                      type="url"
                      value={newHotelImage}
                      onChange={(e) => setNewHotelImage(e.target.value)}
                      className="w-full p-2 text-xs rounded-xl border border-slate-300"
                    />
                  </div>

                  <div className="flex gap-4 text-xs font-semibold text-slate-700">
                    <label className="flex items-center gap-1.5 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={newHotelPureVeg}
                        onChange={(e) => setNewHotelPureVeg(e.target.checked)}
                        className="rounded text-orange-600"
                      />
                      <span>Pure Veg Kitchen Available</span>
                    </label>

                    <label className="flex items-center gap-1.5 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={newHotelDarshan}
                        onChange={(e) => setNewHotelDarshan(e.target.checked)}
                        className="rounded text-orange-600"
                      />
                      <span>Temple Darshan Passes</span>
                    </label>
                  </div>

                  <div className="flex justify-end gap-2 pt-2 border-t border-slate-100">
                    <button
                      type="button"
                      onClick={() => setIsAddHotelOpen(false)}
                      className="px-4 py-2 rounded-xl text-xs font-semibold bg-slate-100 text-slate-600"
                    >
                      Cancel
                    </button>
                    <button
                      type="submit"
                      className="px-5 py-2 rounded-xl text-xs font-bold bg-orange-600 text-white shadow-md"
                    >
                      Publish Hotel
                    </button>
                  </div>
                </form>
              </div>
            </div>
          )}

          {/* Hotels Table */}
          <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-xs">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs text-slate-700">
                <thead className="bg-slate-50 border-b border-slate-200 text-slate-500 font-bold uppercase tracking-wider text-[10px]">
                  <tr>
                    <th className="p-4">Property</th>
                    <th className="p-4">Location</th>
                    <th className="p-4">Category</th>
                    <th className="p-4">Base Tariff</th>
                    <th className="p-4">Rooms</th>
                    <th className="p-4">Rating</th>
                    <th className="p-4">Status</th>
                    <th className="p-4 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {hotels
                    .filter(h => 
                      !hotelSearch || 
                      h.name.toLowerCase().includes(hotelSearch.toLowerCase()) || 
                      h.cityName.toLowerCase().includes(hotelSearch.toLowerCase()) ||
                      h.stateName.toLowerCase().includes(hotelSearch.toLowerCase())
                    )
                    .map((h) => (
                      <tr key={h.id} className="hover:bg-slate-50/80 transition-colors">
                        <td className="p-4">
                          <div className="flex items-center gap-3">
                            <img src={h.images[0]} alt={h.name} className="w-12 h-10 rounded-lg object-cover" />
                            <div>
                              <span className="font-bold text-slate-900 block font-serif">{h.name}</span>
                              <span className="text-[10px] text-slate-400 line-clamp-1">{h.address}</span>
                            </div>
                          </div>
                        </td>
                        <td className="p-4">
                          <span className="font-semibold text-slate-800">{h.cityName}</span>
                          <span className="text-[10px] text-slate-400 block">{h.stateName}</span>
                        </td>
                        <td className="p-4">
                          <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-slate-100 text-slate-800">
                            {h.category}
                          </span>
                        </td>
                        <td className="p-4 font-mono font-bold text-slate-900">
                          {formatPrice(h.priceStartingFrom)}
                        </td>
                        <td className="p-4">
                          <span className="font-bold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded">
                            {h.rooms.length} Units
                          </span>
                        </td>
                        <td className="p-4 font-bold text-amber-600">
                          ★ {h.rating} ({h.reviewCount})
                        </td>
                        <td className="p-4">
                          <button
                            onClick={() => handleToggleHotelActive(h.id)}
                            className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                              h.isActive ? 'bg-emerald-100 text-emerald-800' : 'bg-slate-100 text-slate-600'
                            }`}
                          >
                            {h.isActive ? 'Active' : 'Paused'}
                          </button>
                        </td>
                        <td className="p-4 text-right">
                          <div className="flex items-center justify-end gap-2">
                            <button
                              onClick={() => {
                                setSelectedHotelForRooms(h.id);
                                setActiveTab('rooms');
                              }}
                              className="p-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700"
                              title="Manage Rooms"
                            >
                              <Bed className="w-3.5 h-3.5" />
                            </button>
                            <button
                              onClick={() => handleDeleteHotel(h.id)}
                              className="p-1.5 rounded-lg bg-rose-50 hover:bg-rose-100 text-rose-600"
                              title="Delete Hotel"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* ──────────────── 2. ROOMS & INVENTORY TAB ──────────────── */}
      {activeTab === 'rooms' && (
        <div className="space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white p-4 rounded-2xl border border-slate-200">
            <div className="flex items-center gap-3">
              <label className="text-xs font-bold text-slate-700 uppercase tracking-wider">
                Select Hotel:
              </label>
              <select
                value={selectedHotelForRooms}
                onChange={(e) => setSelectedHotelForRooms(e.target.value)}
                className="p-2 text-xs font-bold rounded-xl border border-slate-300 bg-slate-50 text-slate-900"
              >
                {hotels.map(h => (
                  <option key={h.id} value={h.id}>{h.name} ({h.cityName}, {h.stateName})</option>
                ))}
              </select>
            </div>

            <button
              onClick={() => setIsAddRoomOpen(true)}
              className="px-4 py-2 bg-orange-600 hover:bg-orange-700 text-white rounded-xl text-xs font-bold shadow-xs flex items-center gap-1.5"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Add Room Type</span>
            </button>
          </div>

          {/* Add Room Modal */}
          {isAddRoomOpen && (
            <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
              <div className="bg-white rounded-3xl p-6 max-w-lg w-full shadow-2xl space-y-4">
                <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                  <h3 className="text-base font-bold text-slate-900 font-serif">Add Room to {currentSelectedHotel?.name}</h3>
                  <button onClick={() => setIsAddRoomOpen(false)} className="text-slate-400">✕</button>
                </div>

                <form onSubmit={handleAddRoom} className="space-y-3">
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">Room Display Title</label>
                    <input
                      type="text"
                      placeholder="e.g. Royal Ganga View Suite"
                      value={newRoomName}
                      onChange={(e) => setNewRoomName(e.target.value)}
                      className="w-full p-2 text-xs rounded-xl border border-slate-300"
                      required
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="block text-xs font-bold text-slate-700 mb-1">Room Type</label>
                      <select
                        value={newRoomType}
                        onChange={(e) => setNewRoomType(e.target.value as any)}
                        className="w-full p-2 text-xs rounded-xl border border-slate-300 bg-white"
                      >
                        <option value="Single Room">Single Room</option>
                        <option value="Double Room">Double Room</option>
                        <option value="Deluxe Room">Deluxe Room</option>
                        <option value="Suite">Suite</option>
                        <option value="Family Room">Family Room</option>
                      </select>
                    </div>

                    <div>
                      <label className="block text-xs font-bold text-slate-700 mb-1">Price / Night (₹)</label>
                      <input
                        type="number"
                        value={newRoomPrice}
                        onChange={(e) => setNewRoomPrice(Number(e.target.value))}
                        className="w-full p-2 text-xs rounded-xl border border-slate-300 font-mono"
                        required
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-3 gap-3">
                    <div>
                      <label className="block text-xs font-bold text-slate-700 mb-1">Max Guests</label>
                      <input
                        type="number"
                        value={newRoomCapacity}
                        onChange={(e) => setNewRoomCapacity(Number(e.target.value))}
                        className="w-full p-2 text-xs rounded-xl border border-slate-300"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-slate-700 mb-1">Size (sq ft)</label>
                      <input
                        type="number"
                        value={newRoomSize}
                        onChange={(e) => setNewRoomSize(Number(e.target.value))}
                        className="w-full p-2 text-xs rounded-xl border border-slate-300"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-slate-700 mb-1">Bed Configuration</label>
                      <input
                        type="text"
                        value={newRoomBed}
                        onChange={(e) => setNewRoomBed(e.target.value)}
                        className="w-full p-2 text-xs rounded-xl border border-slate-300"
                      />
                    </div>
                  </div>

                  <label className="flex items-center gap-2 text-xs font-semibold text-slate-700 cursor-pointer pt-1">
                    <input
                      type="checkbox"
                      checked={newRoomBreakfast}
                      onChange={(e) => setNewRoomBreakfast(e.target.checked)}
                      className="rounded text-orange-600"
                    />
                    <span>Free Indian Breakfast Included</span>
                  </label>

                  <div className="flex justify-end gap-2 pt-2 border-t border-slate-100">
                    <button
                      type="button"
                      onClick={() => setIsAddRoomOpen(false)}
                      className="px-4 py-2 rounded-xl text-xs font-semibold bg-slate-100 text-slate-600"
                    >
                      Cancel
                    </button>
                    <button
                      type="submit"
                      className="px-5 py-2 rounded-xl text-xs font-bold bg-orange-600 text-white shadow-md"
                    >
                      Save Room
                    </button>
                  </div>
                </form>
              </div>
            </div>
          )}

          {/* Rooms Grid for Selected Hotel */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {currentSelectedHotel?.rooms.map((room) => (
              <div key={room.id} className="bg-white rounded-2xl border border-slate-200 p-4 shadow-xs space-y-3">
                <img src={room.image} alt={room.name} className="w-full h-40 rounded-xl object-cover" />
                <div className="flex items-center justify-between">
                  <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-slate-100 text-slate-800">
                    {room.type}
                  </span>
                  <span className="text-base font-black text-slate-900 font-mono">
                    {formatPrice(room.pricePerNight)}
                  </span>
                </div>
                <h4 className="text-sm font-bold text-slate-900 font-serif">{room.name}</h4>
                <p className="text-xs text-slate-500 line-clamp-2">{room.description}</p>
                <div className="text-[11px] text-slate-600 space-y-1 pt-2 border-t border-slate-100">
                  <div>Guests: <strong>{room.maxGuests} max</strong> • {room.bedType}</div>
                  <div>Inventory Available: <strong>{room.availableUnits} units</strong></div>
                </div>
                <button
                  onClick={() => handleDeleteRoom(currentSelectedHotel.id, room.id)}
                  className="w-full py-1.5 rounded-lg border border-rose-200 text-rose-600 hover:bg-rose-50 text-xs font-bold"
                >
                  Delete Room Type
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* ──────────────── 3. USERS MANAGEMENT TAB ──────────────── */}
      {activeTab === 'users' && (
        <div className="space-y-6">
          <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-xs">
            <table className="w-full text-left text-xs text-slate-700">
              <thead className="bg-slate-50 border-b border-slate-200 text-slate-500 font-bold uppercase tracking-wider text-[10px]">
                <tr>
                  <th className="p-4">User</th>
                  <th className="p-4">Role</th>
                  <th className="p-4">Phone / Contact</th>
                  <th className="p-4">City / State</th>
                  <th className="p-4">Govt ID On File</th>
                  <th className="p-4">Joined</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {users.map((u) => (
                  <tr key={u.id} className="hover:bg-slate-50 transition-colors">
                    <td className="p-4 font-bold text-slate-900">
                      <div className="flex items-center gap-2">
                        <div className="w-8 h-8 rounded-full bg-orange-100 text-orange-800 font-bold flex items-center justify-center">
                          {u.name[0]}
                        </div>
                        <div>
                          <span>{u.name}</span>
                          <span className="text-[10px] text-slate-400 block">{u.email}</span>
                        </div>
                      </div>
                    </td>
                    <td className="p-4">
                      <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                        u.role === 'admin' ? 'bg-purple-100 text-purple-800' : 'bg-slate-100 text-slate-800'
                      }`}>
                        {u.role}
                      </span>
                    </td>
                    <td className="p-4 font-mono">{u.phone}</td>
                    <td className="p-4">{u.city ? `${u.city}, ${u.state}` : 'India'}</td>
                    <td className="p-4 font-mono text-[11px]">{u.idType || 'Aadhaar'} ({u.idNumber || 'Verified'})</td>
                    <td className="p-4 text-slate-400">{u.createdAt}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* ──────────────── 4. ALL BOOKINGS MANAGEMENT TAB ──────────────── */}
      {activeTab === 'bookings' && (
        <div className="space-y-6">
          <div className="relative w-full sm:w-80">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
            <input
              type="text"
              placeholder="Search booking ID, guest, hotel..."
              value={bookingSearch}
              onChange={(e) => setBookingSearch(e.target.value)}
              className="w-full pl-10 pr-4 py-2 text-xs rounded-xl border border-slate-300"
            />
          </div>

          <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-xs">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs text-slate-700">
                <thead className="bg-slate-50 border-b border-slate-200 text-slate-500 font-bold uppercase tracking-wider text-[10px]">
                  <tr>
                    <th className="p-4">Booking ID</th>
                    <th className="p-4">Hotel & City</th>
                    <th className="p-4">Primary Guest</th>
                    <th className="p-4">Dates / Nights</th>
                    <th className="p-4">Paid Total</th>
                    <th className="p-4">Payment Mode</th>
                    <th className="p-4">Status</th>
                    <th className="p-4 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {bookings
                    .filter(b => 
                      !bookingSearch ||
                      b.bookingId.toLowerCase().includes(bookingSearch.toLowerCase()) ||
                      b.guestDetails.fullName.toLowerCase().includes(bookingSearch.toLowerCase()) ||
                      b.hotelName.toLowerCase().includes(bookingSearch.toLowerCase())
                    )
                    .map((b) => (
                      <tr key={b.id} className="hover:bg-slate-50 transition-colors">
                        <td className="p-4 font-mono font-bold text-orange-700">{b.bookingId}</td>
                        <td className="p-4">
                          <span className="font-bold text-slate-900 block font-serif">{b.hotelName}</span>
                          <span className="text-[10px] text-slate-400">{b.hotelCity}, {b.hotelState}</span>
                        </td>
                        <td className="p-4">
                          <span className="font-semibold text-slate-800">{b.guestDetails.fullName}</span>
                          <span className="text-[10px] text-slate-400 block">{b.guestDetails.phone}</span>
                        </td>
                        <td className="p-4 text-slate-600">
                          {b.checkInDate} → {b.checkOutDate} ({b.totalNights}N)
                        </td>
                        <td className="p-4 font-mono font-bold text-slate-900">
                          {formatPrice(b.totalAmount)}
                        </td>
                        <td className="p-4 font-mono uppercase text-[11px]">
                          {b.paymentMethod}
                        </td>
                        <td className="p-4">
                          <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                            b.status === 'Confirmed' ? 'bg-emerald-100 text-emerald-800' :
                            b.status === 'Completed' ? 'bg-blue-100 text-blue-800' : 'bg-rose-100 text-rose-800'
                          }`}>
                            {b.status}
                          </span>
                        </td>
                        <td className="p-4 text-right">
                          <div className="flex items-center justify-end gap-1.5">
                            <button
                              onClick={() => {
                                setCurrentBooking(b);
                                setCurrentView('booking_confirmation');
                              }}
                              className="p-1 rounded-md bg-slate-100 hover:bg-slate-200 text-slate-700"
                              title="View Official Voucher"
                            >
                              <Eye className="w-3.5 h-3.5" />
                            </button>
                            {b.status === 'Confirmed' && (
                              <button
                                onClick={() => handleUpdateBookingStatus(b.id, 'Completed')}
                                className="p-1 rounded-md bg-emerald-50 hover:bg-emerald-100 text-emerald-700"
                                title="Mark Completed"
                              >
                                <Check className="w-3.5 h-3.5" />
                              </button>
                            )}
                            {b.status !== 'Cancelled' && (
                              <button
                                onClick={() => handleUpdateBookingStatus(b.id, 'Cancelled')}
                                className="p-1 rounded-md bg-rose-50 hover:bg-rose-100 text-rose-600"
                                title="Cancel Booking"
                              >
                                <XCircle className="w-3.5 h-3.5" />
                              </button>
                            )}
                          </div>
                        </td>
                      </tr>
                    ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* ──────────────── 5. PAYMENTS & GST REVENUE LEDGER ──────────────── */}
      {activeTab === 'payments' && (
        <div className="space-y-6">
          
          {/* Revenue KPI Cards */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
            <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-xs space-y-1">
              <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">Gross Booking Revenue</span>
              <p className="text-2xl sm:text-3xl font-black text-slate-900 font-serif">{formatPrice(totalRevenue)}</p>
              <span className="text-[10px] text-emerald-600 font-semibold block">From verified Indian stays</span>
            </div>

            <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-xs space-y-1">
              <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">Indian 12% GST Tax Collected</span>
              <p className="text-2xl sm:text-3xl font-black text-emerald-700 font-serif">{formatPrice(totalGst)}</p>
              <span className="text-[10px] text-slate-500 font-semibold block">Compliant with Central & State GST</span>
            </div>

            <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-xs space-y-1">
              <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">UPI / Instant Payments Share</span>
              <p className="text-2xl sm:text-3xl font-black text-orange-600 font-serif">85.4%</p>
              <span className="text-[10px] text-slate-500 font-semibold block">Google Pay, PhonePe & RuPay Cards</span>
            </div>
          </div>

          {/* Transactions Ledger */}
          <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-xs">
            <div className="p-4 border-b border-slate-100 font-bold text-slate-900 text-sm">
              Live Indian Financial Transactions Log
            </div>
            <table className="w-full text-left text-xs text-slate-700">
              <thead className="bg-slate-50 border-b border-slate-200 text-slate-500 font-bold uppercase tracking-wider text-[10px]">
                <tr>
                  <th className="p-4">Txn Reference</th>
                  <th className="p-4">Booking ID</th>
                  <th className="p-4">Paid By</th>
                  <th className="p-4">Gateway Mode</th>
                  <th className="p-4">Base Tariff</th>
                  <th className="p-4">GST (12%)</th>
                  <th className="p-4">Total Settled</th>
                  <th className="p-4">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {bookings.map((b) => (
                  <tr key={b.id} className="hover:bg-slate-50 transition-colors">
                    <td className="p-4 font-mono font-bold text-slate-800">{b.transactionId}</td>
                    <td className="p-4 font-mono text-orange-700">{b.bookingId}</td>
                    <td className="p-4 font-medium text-slate-900">{b.guestDetails.fullName}</td>
                    <td className="p-4 uppercase font-bold text-slate-600">{b.paymentMethod}</td>
                    <td className="p-4 font-mono">{formatPrice(b.basePrice)}</td>
                    <td className="p-4 font-mono text-emerald-700">+{formatPrice(b.gstAmount)}</td>
                    <td className="p-4 font-mono font-bold text-slate-900">{formatPrice(b.totalAmount)}</td>
                    <td className="p-4">
                      <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-100 text-emerald-800">
                        {b.paymentStatus}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

        </div>
      )}

    </div>
  );
};
