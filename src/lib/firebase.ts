import { initializeApp, getApps, getApp } from 'firebase/app';
import { 
  getFirestore, 
  collection, 
  doc, 
  getDocs, 
  getDoc, 
  setDoc, 
  updateDoc, 
  deleteDoc, 
  onSnapshot, 
  query, 
  orderBy, 
  where,
  writeBatch
} from 'firebase/firestore';
import firebaseConfigData from '../../firebase-applet-config.json';
import { Hotel, Booking, User, BookingStatus } from '../types';

const firebaseConfig = {
  apiKey: firebaseConfigData.apiKey,
  authDomain: firebaseConfigData.authDomain,
  projectId: firebaseConfigData.projectId,
  storageBucket: firebaseConfigData.storageBucket,
  messagingSenderId: firebaseConfigData.messagingSenderId,
  appId: firebaseConfigData.appId,
};

// Initialize Firebase App
export const app = !getApps().length ? initializeApp(firebaseConfig) : getApp();

// Initialize Firestore with custom database ID if available
export const db = firebaseConfigData.firestoreDatabaseId && firebaseConfigData.firestoreDatabaseId !== '(default)'
  ? getFirestore(app, firebaseConfigData.firestoreDatabaseId)
  : getFirestore(app);

// Collection References
export const HOTELS_COLLECTION = 'hotels';
export const BOOKINGS_COLLECTION = 'bookings';
export const USERS_COLLECTION = 'users';

// --- Firestore CRUD operations ---

// 1. Hotels
export const syncHotelToFirebase = async (hotel: Hotel): Promise<void> => {
  try {
    const hotelRef = doc(db, HOTELS_COLLECTION, hotel.id);
    await setDoc(hotelRef, hotel, { merge: true });
  } catch (error) {
    console.warn('Firebase syncHotel error:', error);
  }
};

export const deleteHotelFromFirebase = async (hotelId: string): Promise<void> => {
  try {
    const hotelRef = doc(db, HOTELS_COLLECTION, hotelId);
    await deleteDoc(hotelRef);
  } catch (error) {
    console.warn('Firebase deleteHotel error:', error);
  }
};

export const seedHotelsToFirebase = async (hotels: Hotel[]): Promise<void> => {
  try {
    const batch = writeBatch(db);
    hotels.forEach(hotel => {
      const docRef = doc(db, HOTELS_COLLECTION, hotel.id);
      batch.set(docRef, hotel, { merge: true });
    });
    await batch.commit();
  } catch (error) {
    console.warn('Firebase seedHotels error:', error);
  }
};

// 2. Bookings
export const syncBookingToFirebase = async (booking: Booking): Promise<void> => {
  try {
    const bookingRef = doc(db, BOOKINGS_COLLECTION, booking.id);
    await setDoc(bookingRef, booking, { merge: true });
  } catch (error) {
    console.warn('Firebase syncBooking error:', error);
  }
};

export const updateBookingStatusInFirebase = async (bookingId: string, status: BookingStatus): Promise<void> => {
  try {
    const bookingRef = doc(db, BOOKINGS_COLLECTION, bookingId);
    await updateDoc(bookingRef, { status });
  } catch (error) {
    console.warn('Firebase updateBookingStatus error:', error);
  }
};

// 3. Users
export const syncUserToFirebase = async (user: User): Promise<void> => {
  try {
    const userRef = doc(db, USERS_COLLECTION, user.id);
    await setDoc(userRef, user, { merge: true });
  } catch (error) {
    console.warn('Firebase syncUser error:', error);
  }
};
