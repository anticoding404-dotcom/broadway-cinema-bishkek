import React, { useEffect } from 'react';
import { HashRouter, Routes, Route, Navigate, useLocation } from 'react-router-dom';
import { AppProvider } from './context/AppContext';
import { Navbar } from './components/Navbar';
import { Footer } from './components/Footer';
import { TrailerModal } from './components/TrailerModal';
import { SearchModal } from './components/SearchModal';
import { HomePage } from './pages/HomePage';
import { MoviesPage } from './pages/MoviesPage';
import { MovieDetailPage } from './pages/MovieDetailPage';
import { CinemasPage } from './pages/CinemasPage';
import { BookingPage } from './pages/BookingPage';
import { FoodPage } from './pages/FoodPage';
import { TicketPage } from './pages/TicketPage';
import { AccountPage } from './pages/AccountPage';
import { AdminPage } from './pages/AdminPage';
import { AboutPage } from './pages/AboutPage';

const ScrollToTop: React.FC = () => {
  const { pathname } = useLocation();
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);
  return null;
};

export function App() {
  return (
    <AppProvider>
      <HashRouter>
        <ScrollToTop />
        <div className="min-h-screen flex flex-col bg-[#111013] text-[#F5F0EB]">
          <Navbar />
          <main className="flex-1 pb-16 sm:pb-0">
            <Routes>
              <Route path="/" element={<HomePage />} />
              <Route path="/movies" element={<MoviesPage defaultStatus="all" />} />
              <Route path="/coming-soon" element={<MoviesPage defaultStatus="coming_soon" />} />
              <Route path="/movie/:id" element={<MovieDetailPage />} />
              <Route path="/cinemas" element={<CinemasPage />} />
              <Route path="/booking" element={<BookingPage />} />
              <Route path="/food" element={<FoodPage />} />
              <Route path="/ticket/:bookingId" element={<TicketPage />} />
              <Route path="/account" element={<AccountPage />} />
              <Route path="/admin" element={<AdminPage />} />
              <Route path="/about" element={<AboutPage />} />
              <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
          </main>
          <Footer />
          <TrailerModal />
          <SearchModal />
        </div>
      </HashRouter>
    </AppProvider>
  );
}

export default App;
