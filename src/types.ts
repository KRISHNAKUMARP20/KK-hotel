export type ViewMode = 
  | 'home'
  | 'states'
  | 'cities'
  | 'hotels'
  | 'hotel-detail'
  | 'booking'
  | 'confirmation'
  | 'my-bookings'
  | 'wishlist'
  | 'account'
  | 'admin';

export type IndianRegion = 'South India' | 'North India' | 'West India' | 'East India' | 'Central India' | 'North-East';

export interface StateInfo {
  id: string;
  name: string;
  capital: string;
  region: IndianRegion;
  image: string;
  tagline: string;
  description: string;
  popularCities: string[];
  famousFor: string[];
  bestTimeToVisit: string;
  hotelCount: number;
}

export interface CityInfo {
  id: string;
  name: string;
  stateId: string;
  stateName: string;
  image: string;
  tagline?: string;
  description: string;
  famousAttractions: string[];
  localFood: string[];
  airportCode?: string;
  railwayJunction: string;
  hotelCount: number;
  popularType: 'Heritage' | 'Hill Station' | 'Beach' | 'Spiritual' | 'Metropolis' | 'Backwaters' | 'Wildlife';
}

export type RoomCategory = 'Single Room' | 'Double Room' | 'Deluxe Room' | 'Suite' | 'Family Room';
export type RoomType = RoomCategory;

export type HotelCategory = 'Heritage Palace' | '5 Star Luxury' | 'Hill Resort' | 'Beachside' | 'Spiritual & Temple' | 'Boutique Stay' | 'Business Hotel';

export interface Room {
  id: string;
  hotelId: string;
  name: string;
  type: RoomCategory;
  pricePerNight: number;
  originalPrice?: number;
  maxGuests: number;
  bedType: string;
  sizeSqFt: number;
  image: string;
  images?: string[];
  amenities: string[];
  freeBreakfast: boolean;
  freeCancellation: boolean;
  availableCount: number;
  availableUnits?: number;
  description: string;
}

export interface Review {
  id: string;
  hotelId: string;
  userName: string;
  userCity: string;
  userAvatar?: string;
  rating: number;
  date: string;
  title: string;
  comment: string;
  ratingsBreakdown: {
    cleanliness: number;
    food: number;
    location: number;
    service: number;
    value: number;
  };
  travelerType: 'Solo' | 'Couple' | 'Family' | 'Business' | 'Friends';
  verifiedStay: boolean;
}

export interface Hotel {
  id: string;
  name: string;
  tagline: string;
  description: string;
  stateId: string;
  stateName: string;
  cityId: string;
  cityName: string;
  address: string;
  pincode: string;
  category: 'Heritage Palace' | '5 Star Luxury' | 'Hill Resort' | 'Beachside' | 'Spiritual & Temple' | 'Boutique Stay' | 'Business Hotel';
  rating: number;
  reviewCount: number;
  priceStartingFrom: number;
  originalPrice?: number;
  featured: boolean;
  badge?: string;
  images: string[];
  facilities: string[];
  coupleFriendly: boolean;
  pureVegAvailable: boolean;
  jainFoodAvailable: boolean;
  templeDarshanAssistance: boolean;
  checkInTime: string;
  checkOutTime: string;
  latitude?: number;
  longitude?: number;
  nearbyLandmarks: {
    name: string;
    distance: string;
    type: 'airport' | 'railway' | 'temple' | 'beach' | 'monument' | 'market';
  }[];
  rooms: Room[];
  reviews: Review[];
  policies: string[];
  contactNumber: string;
  contactEmail: string;
  isActive: boolean;
}

export interface SearchParams {
  state: string;
  city: string;
  checkIn: string;
  checkOut: string;
  guests: number;
  adults: number;
  children: number;
  roomsCount: number;
  category?: string;
}

export interface BookingGuestDetails {
  fullName: string;
  email: string;
  phone: string;
  city: string;
  state: string;
  idProofType: 'Aadhaar Card' | 'Passport' | 'Voter ID' | 'Driving License';
  idProofNumber: string;
  specialRequests: string[];
  gstNumber?: string;
  companyName?: string;
}

export type PaymentMethod = 'upi' | 'card' | 'netbanking' | 'pay_at_hotel';
export type BookingStatus = 'Confirmed' | 'Checked-in' | 'Completed' | 'Cancelled';

export interface Booking {
  id: string;
  bookingNumber: string;
  userId: string;
  hotelId: string;
  hotelName: string;
  hotelAddress: string;
  hotelCity: string;
  hotelState: string;
  hotelImage: string;
  hotelContact: string;
  roomId: string;
  roomName: string;
  roomType: RoomCategory;
  checkInDate: string;
  checkOutDate: string;
  totalNights: number;
  roomsBooked: number;
  guestsCount: number;
  adults: number;
  children: number;
  guestDetails: BookingGuestDetails;
  pricePerNight: number;
  basePrice: number;
  gstAmount: number;
  discountAmount: number;
  totalAmount: number;
  currency: string;
  couponApplied?: string;
  paymentMethod: PaymentMethod;
  paymentStatus: 'Paid' | 'Pending' | 'Refunded';
  transactionId: string;
  status: BookingStatus;
  createdAt: string;
  qrCodeData: string;
}

export interface User {
  id: string;
  name: string;
  email: string;
  phone: string;
  role: 'customer' | 'admin';
  avatar: string;
  city: string;
  state: string;
  idType?: string;
  idNumber?: string;
  dietaryPreference?: 'Vegetarian' | 'Non-Vegetarian' | 'Pure Jain' | 'Vegan';
  joinedDate: string;
}

export interface Coupon {
  code: string;
  discountPercent: number;
  maxDiscount: number;
  flatDiscount?: number;
  minOrderValue: number;
  description: string;
  badge: string;
}

export type Currency = 'INR' | 'USD' | 'EUR' | 'GBP' | 'AED';
