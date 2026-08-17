import React, { useEffect } from 'react';
import { AppProvider, useApp } from './context/AppContext';
import { Header } from './components/common/Header';
import { Footer } from './components/common/Footer';
import { ToastContainer } from './components/common/Toast';
import { AuthModal } from './components/auth/AuthModal';
import { BookingModal } from './components/booking/BookingModal';

// Views
import { HomeView } from './components/home/HomeView';
import { StatesView } from './components/states/StatesView';
import { CitiesView } from './components/cities/CitiesView';
import { HotelsListView } from './components/hotels/HotelsListView';
import { HotelDetailView } from './components/hotels/HotelDetailView';
import { BookingConfirmationView } from './components/booking/BookingConfirmationView';
import { MyBookingsView } from './components/account/MyBookingsView';
import { WishlistView } from './components/account/WishlistView';
import { MyAccountView } from './components/account/MyAccountView';
import { AdminPortalView } from './components/admin/AdminPortalView';

const MainContent: React.FC = () => {
  const { currentView } = useApp();

  // Scroll to top on view change
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, [currentView]);

  return (
    <main className="flex-1">
      {currentView === 'home' && <HomeView />}
      {currentView === 'states' && <StatesView />}
      {currentView === 'cities' && <CitiesView />}
      {currentView === 'hotels' && <HotelsListView />}
      {currentView === 'hotel_detail' && <HotelDetailView />}
      {currentView === 'booking_confirmation' && <BookingConfirmationView />}
      {currentView === 'my_bookings' && <MyBookingsView />}
      {currentView === 'wishlist' && <WishlistView />}
      {currentView === 'my_account' && <MyAccountView />}
      {currentView === 'admin' && <AdminPortalView />}
    </main>
  );
};

export default function App() {
  return (
    <AppProvider>
      <div className="min-h-screen flex flex-col bg-slate-100/60 font-sans text-slate-800 antialiased selection:bg-orange-500 selection:text-white">
        <Header />
        <MainContent />
        <Footer />
        
        {/* Modals & Overlays */}
        <AuthModal />
        <BookingModal />
        <ToastContainer />
      </div>
    </AppProvider>
  );
}
