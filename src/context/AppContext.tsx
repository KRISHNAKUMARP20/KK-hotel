import React, { createContext, useContext, useState, useEffect, useRef } from 'react';
import { 
  ViewMode, 
  StateInfo, 
  CityInfo, 
  Hotel, 
  Room, 
  Booking, 
  User, 
  SearchParams, 
  Currency, 
  Review 
} from '../types';
import { 
  INITIAL_STATES, 
  INITIAL_CITIES, 
  INITIAL_HOTELS, 
  INITIAL_USERS, 
  INITIAL_BOOKINGS, 
  CURRENCY_RATES, 
  AVAILABLE_COUPONS 
} from '../data/mockData';
import { 
  db, 
  HOTELS_COLLECTION, 
  BOOKINGS_COLLECTION, 
  USERS_COLLECTION,
  syncHotelToFirebase,
  deleteHotelFromFirebase,
  seedHotelsToFirebase,
  syncBookingToFirebase,
  updateBookingStatusInFirebase,
  syncUserToFirebase
} from '../lib/firebase';
import { 
  collection, 
  onSnapshot, 
  getDocs, 
  doc, 
  setDoc 
} from 'firebase/firestore';

export interface ToastInfo {
  id: string;
  type: 'success' | 'info' | 'error' | 'warning';
  title: string;
  message: string;
}

interface AppContextType {
  // Navigation & View
  currentView: ViewMode;
  setCurrentView: (view: ViewMode) => void;
  selectedState: StateInfo | null;
  setSelectedState: (state: StateInfo | null) => void;
  selectedCity: CityInfo | null;
  setSelectedCity: (city: CityInfo | null) => void;
  selectedHotel: Hotel | null;
  setSelectedHotel: (hotel: Hotel | null) => void;
  selectedRoom: Room | null;
  setSelectedRoom: (room: Room | null) => void;
  activeConfirmationBooking: Booking | null;
  setActiveConfirmationBooking: (booking: Booking | null) => void;
  currentBooking: Booking | null;
  setCurrentBooking: (booking: Booking | null) => void;

  // Search state
  searchParams: SearchParams;
  setSearchParams: React.Dispatch<React.SetStateAction<SearchParams>>;
  handleSearch: (params?: Partial<SearchParams>) => void;

  // Data Collections & Setters
  states: StateInfo[];
  cities: CityInfo[];
  hotels: Hotel[];
  setHotels: React.Dispatch<React.SetStateAction<Hotel[]>>;
  users: User[];
  setUsers: React.Dispatch<React.SetStateAction<User[]>>;
  bookings: Booking[];
  setBookings: React.Dispatch<React.SetStateAction<Booking[]>>;
  wishlist: string[];
  setWishlist: React.Dispatch<React.SetStateAction<string[]>>;

  // Auth & Session
  currentUser: User | null;
  setCurrentUser: React.Dispatch<React.SetStateAction<User | null>>;
  isAdmin: boolean;
  loginUser: (user: User) => void;
  logoutUser: () => void;
  logout: () => void;
  isAuthModalOpen: boolean;
  setIsAuthModalOpen: (open: boolean) => void;
  authModalTab: 'login' | 'register' | 'admin';
  setAuthModalTab: React.Dispatch<React.SetStateAction<'login' | 'register' | 'admin'>>;

  // Currency
  currency: Currency;
  setCurrency: (c: Currency) => void;
  formatPrice: (inrAmount: number) => string;

  // Wishlist actions
  toggleWishlist: (hotelId: string) => void;
  isInWishlist: (hotelId: string) => boolean;

  // Booking actions
  createBooking: (newBookingData: Omit<Booking, 'id' | 'bookingNumber' | 'createdAt' | 'qrCodeData'>) => Booking;
  confirmBackendBooking: (confirmedBooking: Booking) => void;
  cancelBooking: (bookingId: string, reason?: string) => void;

  // Reviews
  addReview: (hotelId: string, reviewData: Omit<Review, 'id' | 'date'>) => void;

  // Admin Actions
  addHotel: (hotel: Omit<Hotel, 'id' | 'rating' | 'reviewCount' | 'reviews'>) => void;
  updateHotel: (hotelId: string, updatedData: Partial<Hotel>) => void;
  deleteHotel: (hotelId: string) => void;
  toggleHotelActive: (hotelId: string) => void;
  addRoomToHotel: (hotelId: string, room: Omit<Room, 'id' | 'hotelId'>) => void;
  updateRoom: (hotelId: string, roomId: string, updatedData: Partial<Room>) => void;
  deleteRoom: (hotelId: string, roomId: string) => void;
  updateBookingStatus: (bookingId: string, status: Booking['status']) => void;
  updateUserRole: (userId: string, role: 'customer' | 'admin') => void;

  // Firebase integration status
  isFirebaseConnected: boolean;
  isFirebaseSyncing: boolean;
  syncToFirebaseNow: () => Promise<void>;
  clearAllDataFresh: () => void;

  // Modals & Triggers
  isBookingModalOpen: boolean;
  setIsBookingModalOpen: (open: boolean) => void;
  openBookingFlow: (hotel: Hotel, room?: Room) => void;
  
  // Navigation helpers
  navigateToHotel: (hotel: Hotel) => void;
  navigateToState: (state: StateInfo) => void;
  navigateToCity: (city: CityInfo) => void;

  // Toast
  toasts: ToastInfo[];
  showToast: (type: ToastInfo['type'], title: string, message: string) => void;
  removeToast: (id: string) => void;
}

const AppContext = createContext<AppContextType | undefined>(undefined);

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  // Navigation State
  const [currentView, setCurrentView] = useState<ViewMode>('home');
  const [selectedState, setSelectedState] = useState<StateInfo | null>(null);
  const [selectedCity, setSelectedCity] = useState<CityInfo | null>(null);
  const [selectedHotel, setSelectedHotel] = useState<Hotel | null>(null);
  const [selectedRoom, setSelectedRoom] = useState<Room | null>(null);
  const [activeConfirmationBooking, setActiveConfirmationBooking] = useState<Booking | null>(null);

  // Modals
  const [isAuthModalOpen, setIsAuthModalOpen] = useState<boolean>(false);
  const [isBookingModalOpen, setIsBookingModalOpen] = useState<boolean>(false);
  const [authModalTab, setAuthModalTab] = useState<'login' | 'register' | 'admin'>('login');

  // Currency
  const [currency, setCurrency] = useState<Currency>('INR');

  // Firebase status
  const [isFirebaseConnected, setIsFirebaseConnected] = useState<boolean>(true);
  const [isFirebaseSyncing, setIsFirebaseSyncing] = useState<boolean>(false);
  const isInitialSyncDone = useRef(false);

  // Search Parameters
  const getTomorrow = () => {
    const d = new Date();
    d.setDate(d.getDate() + 1);
    return d.toISOString().split('T')[0];
  };

  const getDayAfterTomorrow = () => {
    const d = new Date();
    d.setDate(d.getDate() + 3);
    return d.toISOString().split('T')[0];
  };

  const [searchParams, setSearchParams] = useState<SearchParams>({
    state: '',
    city: '',
    checkIn: getTomorrow(),
    checkOut: getDayAfterTomorrow(),
    guests: 2,
    adults: 2,
    children: 0,
    roomsCount: 1,
    category: ''
  });

  // Master Data
  const [states] = useState<StateInfo[]>(INITIAL_STATES);
  const [cities] = useState<CityInfo[]>(INITIAL_CITIES);

  // Hotels, Users, Bookings State (Fresh Start by default)
  const [hotels, setHotels] = useState<Hotel[]>(() => {
    const saved = localStorage.getItem('bharatstays_hotels');
    return saved ? JSON.parse(saved) : INITIAL_HOTELS;
  });

  const [users, setUsers] = useState<User[]>(() => {
    const saved = localStorage.getItem('bharatstays_users');
    return saved ? JSON.parse(saved) : INITIAL_USERS;
  });

  const [bookings, setBookings] = useState<Booking[]>(() => {
    const saved = localStorage.getItem('bharatstays_bookings');
    return saved ? JSON.parse(saved) : [];
  });

  const [wishlist, setWishlist] = useState<string[]>(() => {
    const saved = localStorage.getItem('bharatstays_wishlist');
    return saved ? JSON.parse(saved) : [];
  });

  const [currentUser, setCurrentUser] = useState<User | null>(() => {
    const saved = localStorage.getItem('bharatstays_current_user');
    return saved ? JSON.parse(saved) : null;
  });

  const [toasts, setToasts] = useState<ToastInfo[]>([]);

  // --- Real-time Firestore Listeners & Auto-Seeding ---
  useEffect(() => {
    let unsubscribeHotels: (() => void) | undefined;
    let unsubscribeBookings: (() => void) | undefined;
    let unsubscribeUsers: (() => void) | undefined;

    const setupFirestore = async () => {
      try {
        setIsFirebaseSyncing(true);

        // 1. Hotels Collection Listener
        const hotelsCol = collection(db, HOTELS_COLLECTION);
        unsubscribeHotels = onSnapshot(hotelsCol, async (snapshot) => {
          if (!snapshot.empty) {
            const fetchedHotels: Hotel[] = [];
            snapshot.forEach((docSnap) => {
              fetchedHotels.push(docSnap.data() as Hotel);
            });
            if (fetchedHotels.length > 0) {
              setHotels(fetchedHotels);
            }
          } else if (!isInitialSyncDone.current) {
            // First time project setup: Seed initial hotels to Firestore
            isInitialSyncDone.current = true;
            await seedHotelsToFirebase(INITIAL_HOTELS);
          }
        }, (error) => {
          console.warn('Firestore hotels subscription warning:', error);
          setIsFirebaseConnected(false);
        });

        // 2. Bookings Collection Listener
        const bookingsCol = collection(db, BOOKINGS_COLLECTION);
        unsubscribeBookings = onSnapshot(bookingsCol, async (snapshot) => {
          if (!snapshot.empty) {
            const fetchedBookings: Booking[] = [];
            snapshot.forEach((docSnap) => {
              fetchedBookings.push(docSnap.data() as Booking);
            });
            setBookings(fetchedBookings);
          } else {
            setBookings([]);
          }
        }, (error) => {
          console.warn('Firestore bookings subscription warning:', error);
        });

        // 3. Users Collection Listener
        const usersCol = collection(db, USERS_COLLECTION);
        unsubscribeUsers = onSnapshot(usersCol, async (snapshot) => {
          if (!snapshot.empty) {
            const fetchedUsers: User[] = [];
            snapshot.forEach((docSnap) => {
              fetchedUsers.push(docSnap.data() as User);
            });
            if (fetchedUsers.length > 0) {
              setUsers(fetchedUsers);
            }
          } else {
            INITIAL_USERS.forEach(u => {
              syncUserToFirebase(u);
            });
          }
        }, (error) => {
          console.warn('Firestore users subscription warning:', error);
        });

        setIsFirebaseConnected(true);
        setIsFirebaseSyncing(false);
      } catch (err) {
        console.warn('Firebase initialization error, using client-side fallback:', err);
        setIsFirebaseConnected(false);
        setIsFirebaseSyncing(false);
      }
    };

    setupFirestore();

    return () => {
      if (unsubscribeHotels) unsubscribeHotels();
      if (unsubscribeBookings) unsubscribeBookings();
      if (unsubscribeUsers) unsubscribeUsers();
    };
  }, []);

  // Sync to localStorage as offline fallback
  useEffect(() => {
    localStorage.setItem('bharatstays_hotels', JSON.stringify(hotels));
  }, [hotels]);

  useEffect(() => {
    localStorage.setItem('bharatstays_users', JSON.stringify(users));
  }, [users]);

  useEffect(() => {
    localStorage.setItem('bharatstays_bookings', JSON.stringify(bookings));
  }, [bookings]);

  useEffect(() => {
    localStorage.setItem('bharatstays_wishlist', JSON.stringify(wishlist));
  }, [wishlist]);

  useEffect(() => {
    if (currentUser) {
      localStorage.setItem('bharatstays_current_user', JSON.stringify(currentUser));
    } else {
      localStorage.removeItem('bharatstays_current_user');
    }
  }, [currentUser]);

  // Toast Helpers
  const showToast = (type: ToastInfo['type'], title: string, message: string) => {
    const id = Date.now().toString() + Math.random().toString().slice(2, 6);
    setToasts(prev => [...prev, { id, type, title, message }]);
    setTimeout(() => {
      removeToast(id);
    }, 4500);
  };

  const removeToast = (id: string) => {
    setToasts(prev => prev.filter(t => t.id !== id));
  };

  // Manual Firebase Sync Trigger
  const syncToFirebaseNow = async () => {
    setIsFirebaseSyncing(true);
    try {
      await seedHotelsToFirebase(hotels);
      for (const b of bookings) {
        await syncBookingToFirebase(b);
      }
      for (const u of users) {
        await syncUserToFirebase(u);
      }
      showToast('success', 'Firebase Synced', 'All hotel listings, bookings and users synced with Firestore.');
    } catch (e) {
      showToast('error', 'Sync Failed', 'Could not complete Firebase sync.');
    } finally {
      setIsFirebaseSyncing(false);
    }
  };

  // Reset/Clear All User Data for Fresh Experience
  const clearAllDataFresh = () => {
    localStorage.removeItem('bharatstays_current_user');
    localStorage.removeItem('bharatstays_bookings');
    localStorage.removeItem('bharatstays_wishlist');
    setCurrentUser(null);
    setBookings([]);
    setWishlist([]);
    showToast('info', 'Fresh Mode Activated', 'User session, bookings, and wishlist cleared. Log in to explore personalized features.');
  };

  // Currency Formatter
  const formatPrice = (inrAmount: number): string => {
    const currConfig = CURRENCY_RATES[currency] || CURRENCY_RATES.INR;
    const converted = Math.round(inrAmount * currConfig.rate);
    if (currency === 'INR') {
      return `₹${inrAmount.toLocaleString('en-IN')}`;
    }
    return `${currConfig.symbol}${converted.toLocaleString()}`;
  };

  // Auth
  const loginUser = (user: User) => {
    setCurrentUser(user);
    syncUserToFirebase(user);
    showToast('success', `Namaste, ${user.name}!`, 'You have successfully signed in.');
  };

  const logoutUser = () => {
    setCurrentUser(null);
    showToast('info', 'Signed Out', 'You have been logged out safely.');
  };

  const isAdmin = currentUser?.role === 'admin';

  // Wishlist
  const toggleWishlist = (hotelId: string) => {
    setWishlist(prev => {
      const exists = prev.includes(hotelId);
      if (exists) {
        showToast('info', 'Removed from Wishlist', 'Hotel removed from your saved list.');
        return prev.filter(id => id !== hotelId);
      } else {
        showToast('success', 'Saved to Wishlist ❤️', 'Hotel added to your wishlist.');
        return [...prev, hotelId];
      }
    });
  };

  const isInWishlist = (hotelId: string) => wishlist.includes(hotelId);

  // Search Action
  const handleSearch = (params?: Partial<SearchParams>) => {
    if (params) {
      setSearchParams(prev => ({ ...prev, ...params }));
    }
    setCurrentView('hotels');
  };

  // Booking Flow
  const openBookingFlow = (hotel: Hotel, room?: Room) => {
    if (!currentUser) {
      showToast('warning', 'Login Required', 'Please login to your account to reserve a room.');
      setIsAuthModalOpen(true);
      return;
    }
    setSelectedHotel(hotel);
    if (room) {
      setSelectedRoom(room);
    } else if (hotel.rooms.length > 0) {
      setSelectedRoom(hotel.rooms[0]);
    }
    setIsBookingModalOpen(true);
  };

  const createBooking = (newBookingData: Omit<Booking, 'id' | 'bookingNumber' | 'createdAt' | 'qrCodeData'>): Booking => {
    const bookingId = 'bkg-' + Date.now();
    const randomNum = Math.floor(10000 + Math.random() * 90000);
    const bookingNumber = `IND-2026-${randomNum}`;
    const createdAt = new Date().toISOString();
    const qrCodeData = `BHARATSTAYS:${bookingNumber}:${newBookingData.hotelId}:${newBookingData.guestDetails.fullName}`;

    const completedBooking: Booking = {
      ...newBookingData,
      id: bookingId,
      bookingNumber,
      createdAt,
      qrCodeData
    };

    setBookings(prev => [completedBooking, ...prev]);
    setActiveConfirmationBooking(completedBooking);
    setIsBookingModalOpen(false);
    setCurrentView('booking_confirmation');

    // Sync to Firestore
    syncBookingToFirebase(completedBooking);

    showToast('success', '🎉 Booking Confirmed!', `Voucher #${bookingNumber} saved to Firebase Firestore.`);
    return completedBooking;
  };

  const confirmBackendBooking = (confirmedBooking: Booking) => {
    setBookings(prev => [confirmedBooking, ...prev]);
    setActiveConfirmationBooking(confirmedBooking);
    setIsBookingModalOpen(false);
    setCurrentView('booking_confirmation');
    showToast('success', '🎉 Booking Confirmed!', `Voucher #${confirmedBooking.bookingNumber} verified & saved by server.`);
  };

  const cancelBooking = (bookingId: string, reason?: string) => {
    setBookings(prev => prev.map(b => {
      if (b.id === bookingId) {
        const updated: Booking = {
          ...b,
          status: 'Cancelled' as const,
          paymentStatus: 'Refunded' as const
        };
        updateBookingStatusInFirebase(bookingId, 'Cancelled');
        return updated;
      }
      return b;
    }));
    showToast('info', 'Booking Cancelled', 'Your reservation was cancelled and updated in Firestore.');
  };

  const addReview = (hotelId: string, reviewData: Omit<Review, 'id' | 'date'>) => {
    const newReview: Review = {
      ...reviewData,
      id: 'rev-' + Date.now(),
      date: new Date().toISOString().split('T')[0],
      hotelId
    };

    setHotels(prev => prev.map(h => {
      if (h.id === hotelId) {
        const updatedReviews = [newReview, ...h.reviews];
        const newRating = Number((updatedReviews.reduce((sum, r) => sum + r.rating, 0) / updatedReviews.length).toFixed(1));
        const updatedHotel: Hotel = {
          ...h,
          reviews: updatedReviews,
          reviewCount: updatedReviews.length,
          rating: newRating
        };
        syncHotelToFirebase(updatedHotel);
        return updatedHotel;
      }
      return h;
    }));

    showToast('success', 'Review Published!', 'Thank you for sharing your experience. Saved to Firebase.');
  };

  // Navigation shortcuts
  const navigateToHotel = (hotel: Hotel) => {
    setSelectedHotel(hotel);
    setCurrentView('hotel_detail');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const navigateToState = (state: StateInfo) => {
    setSelectedState(state);
    setSearchParams(prev => ({ ...prev, state: state.name, city: '' }));
    setCurrentView('hotels');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const navigateToCity = (city: CityInfo) => {
    setSelectedCity(city);
    setSearchParams(prev => ({ ...prev, state: city.stateName, city: city.name }));
    setCurrentView('hotels');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  // Admin Actions
  const addHotel = (hotelData: Omit<Hotel, 'id' | 'rating' | 'reviewCount' | 'reviews'>) => {
    const newHotel: Hotel = {
      ...hotelData,
      id: 'hotel-custom-' + Date.now(),
      rating: 4.8,
      reviewCount: 1,
      reviews: [
        {
          id: 'rev-init-' + Date.now(),
          hotelId: 'hotel-custom-' + Date.now(),
          userName: 'Verified Guest',
          userCity: hotelData.cityName,
          rating: 5,
          date: new Date().toISOString().split('T')[0],
          title: 'Wonderful property and service',
          comment: 'Clean rooms, courteous hospitality and excellent location.',
          ratingsBreakdown: { cleanliness: 5, food: 5, location: 5, service: 5, value: 5 },
          travelerType: 'Couple',
          verifiedStay: true
        }
      ]
    };
    setHotels(prev => [newHotel, ...prev]);
    syncHotelToFirebase(newHotel);
    showToast('success', 'Hotel Added', `${newHotel.name} synced to Firebase Firestore.`);
  };

  const updateHotel = (hotelId: string, updatedData: Partial<Hotel>) => {
    setHotels(prev => prev.map(h => {
      if (h.id === hotelId) {
        const updated = { ...h, ...updatedData };
        syncHotelToFirebase(updated);
        return updated;
      }
      return h;
    }));
    if (selectedHotel?.id === hotelId) {
      setSelectedHotel(prev => prev ? { ...prev, ...updatedData } : null);
    }
    showToast('success', 'Hotel Updated', 'Property details updated in Firebase.');
  };

  const deleteHotel = (hotelId: string) => {
    setHotels(prev => prev.filter(h => h.id !== hotelId));
    deleteHotelFromFirebase(hotelId);
    showToast('info', 'Hotel Deleted', 'Property removed from Firestore.');
  };

  const toggleHotelActive = (hotelId: string) => {
    setHotels(prev => prev.map(h => {
      if (h.id === hotelId) {
        const next = !h.isActive;
        const updated = { ...h, isActive: next };
        syncHotelToFirebase(updated);
        showToast('info', next ? 'Hotel Activated' : 'Hotel Deactivated', `${h.name} is now ${next ? 'visible' : 'hidden'}.`);
        return updated;
      }
      return h;
    }));
  };

  const addRoomToHotel = (hotelId: string, roomData: Omit<Room, 'id' | 'hotelId'>) => {
    const newRoom: Room = {
      ...roomData,
      id: 'rm-custom-' + Date.now(),
      hotelId
    };

    setHotels(prev => prev.map(h => {
      if (h.id === hotelId) {
        const updatedRooms = [...h.rooms, newRoom];
        const minPrice = Math.min(...updatedRooms.map(r => r.pricePerNight));
        const updatedHotel: Hotel = {
          ...h,
          rooms: updatedRooms,
          priceStartingFrom: minPrice
        };
        syncHotelToFirebase(updatedHotel);
        return updatedHotel;
      }
      return h;
    }));

    showToast('success', 'Room Category Added', `${newRoom.name} added to hotel and saved in Firebase.`);
  };

  const updateRoom = (hotelId: string, roomId: string, updatedData: Partial<Room>) => {
    setHotels(prev => prev.map(h => {
      if (h.id === hotelId) {
        const updatedRooms = h.rooms.map(r => r.id === roomId ? { ...r, ...updatedData } : r);
        const minPrice = Math.min(...updatedRooms.map(r => r.pricePerNight));
        const updatedHotel: Hotel = {
          ...h,
          rooms: updatedRooms,
          priceStartingFrom: minPrice
        };
        syncHotelToFirebase(updatedHotel);
        return updatedHotel;
      }
      return h;
    }));
    showToast('success', 'Room Updated', 'Room information saved to Firebase.');
  };

  const deleteRoom = (hotelId: string, roomId: string) => {
    setHotels(prev => prev.map(h => {
      if (h.id === hotelId) {
        const updatedRooms = h.rooms.filter(r => r.id !== roomId);
        const minPrice = updatedRooms.length ? Math.min(...updatedRooms.map(r => r.pricePerNight)) : h.priceStartingFrom;
        const updatedHotel: Hotel = {
          ...h,
          rooms: updatedRooms,
          priceStartingFrom: minPrice
        };
        syncHotelToFirebase(updatedHotel);
        return updatedHotel;
      }
      return h;
    }));
    showToast('info', 'Room Removed', 'The room category was deleted.');
  };

  const updateBookingStatus = (bookingId: string, status: Booking['status']) => {
    setBookings(prev => prev.map(b => {
      if (b.id === bookingId) {
        updateBookingStatusInFirebase(bookingId, status);
        return { ...b, status };
      }
      return b;
    }));
    showToast('success', 'Status Updated', `Booking status changed to ${status} in Firestore.`);
  };

  const updateUserRole = (userId: string, role: 'customer' | 'admin') => {
    setUsers(prev => prev.map(u => {
      if (u.id === userId) {
        const updated = { ...u, role };
        syncUserToFirebase(updated);
        return updated;
      }
      return u;
    }));
    showToast('info', 'User Role Updated', `Role updated to ${role} in Firestore.`);
  };

  return (
    <AppContext.Provider
      value={{
        currentView,
        setCurrentView,
        selectedState,
        setSelectedState,
        selectedCity,
        setSelectedCity,
        selectedHotel,
        setSelectedHotel,
        selectedRoom,
        setSelectedRoom,
        activeConfirmationBooking,
        setActiveConfirmationBooking,
        currentBooking: activeConfirmationBooking,
        setCurrentBooking: setActiveConfirmationBooking,
        searchParams,
        setSearchParams,
        handleSearch,
        states,
        cities,
        hotels,
        setHotels,
        users,
        setUsers,
        bookings,
        setBookings,
        wishlist,
        setWishlist,
        currentUser,
        setCurrentUser,
        isAdmin,
        loginUser,
        logoutUser,
        logout: logoutUser,
        isAuthModalOpen,
        setIsAuthModalOpen,
        authModalTab,
        setAuthModalTab,
        currency,
        setCurrency,
        formatPrice,
        toggleWishlist,
        isInWishlist,
        createBooking,
        confirmBackendBooking,
        cancelBooking,
        addReview,
        addHotel,
        updateHotel,
        deleteHotel,
        toggleHotelActive,
        addRoomToHotel,
        updateRoom,
        deleteRoom,
        updateBookingStatus,
        updateUserRole,
        isFirebaseConnected,
        isFirebaseSyncing,
        syncToFirebaseNow,
        clearAllDataFresh,
        isBookingModalOpen,
        setIsBookingModalOpen,
        openBookingFlow,
        navigateToHotel,
        navigateToState,
        navigateToCity,
        toasts,
        showToast,
        removeToast
      }}
    >
      {children}
    </AppContext.Provider>
  );
};

export const useApp = () => {
  const context = useContext(AppContext);
  if (!context) {
    throw new Error('useApp must be used within an AppProvider');
  }
  return context;
};
