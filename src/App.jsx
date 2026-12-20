import { useEffect, useState } from 'react';
import { Navigate, Route, Routes, useLocation } from 'react-router-dom';
import './App.css';
import Navbar from './components/Navbar.jsx';
import TravelHero from './components/TravelHero.jsx';
import TravelDetails from './components/TravelDetails.jsx';
import PopularPackages from './components/PopularPackages.jsx';
import AboutPage from './components/AboutPage.jsx';
import ClientFeedback from './components/ClientFeedback.jsx';
import ContactSection from './components/ContactSection.jsx';
import Footer from './components/Footer.jsx';
import BookingPopup from './components/BookingForm.jsx';
import AdminPage from './components/AdminPage.jsx';

function HomePage() {
  const [bookingOpen, setBookingOpen] = useState(false);
  const [bookingPreset, setBookingPreset] = useState({});
  const [bookingVersion, setBookingVersion] = useState(0);

  function openBooking(preset = {}) {
    setBookingPreset(preset);
    setBookingVersion((version) => version + 1);
    setBookingOpen(true);
  }

  return (
    <>
      <Navbar onBook={() => openBooking()} />
      <main>
        <TravelHero onBook={openBooking} />
        <TravelDetails onBook={openBooking} />
        <PopularPackages onBook={openBooking} />
        <AboutPage />
        <ClientFeedback />
        <ContactSection onBook={() => openBooking()} />
      </main>
      <Footer />
      {bookingOpen && (
        <BookingPopup
          key={bookingVersion}
          initialValues={bookingPreset}
          onClose={() => setBookingOpen(false)}
        />
      )}
    </>
  );
}

function ScrollToTop() {
  const { pathname } = useLocation();

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'instant' });
  }, [pathname]);

  return null;
}

function App() {
  return (
    <>
      <ScrollToTop />
      <Routes>
        <Route path="/" element={<HomePage />} />
        <Route path="/admin" element={<AdminPage />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </>
  );
}

export default App;
