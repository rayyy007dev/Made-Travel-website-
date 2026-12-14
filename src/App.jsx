import { useState } from 'react';
import './App.css';
import Navbar from './assets/components/navbar.jsx';
import TravelHero from './assets/components/TravelHero.jsx';
import TravelDetails from './assets/components/TravelDetails.jsx';
import PopularPackages from './assets/components/PopularPackages.jsx';
import AboutPage from './assets/components/AboutPage.jsx';
import ClientFeedback from './assets/components/ClientFeedback.jsx';
import ContactSection from './assets/components/ContactSection.jsx';
import Footer from './assets/components/Footer.jsx';
import BookingPopup from './assets/components/BookingForm.jsx';

function App() {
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
      <Navbar onBook={openBooking} />
      <main>
        <TravelHero onBook={openBooking} />
        <TravelDetails onBook={openBooking} />
        <PopularPackages onBook={openBooking} />
        <AboutPage />
        <ClientFeedback />
        <ContactSection onBook={openBooking} />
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

export default App;
