import { useEffect, useRef, useState } from 'react';
import { postJson } from '../../services/api.js';
import './BookingForm.css';

function getLocalDate() {
  const date = new Date();
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

function createFormData(initialValues = {}) {
  return {
    name: '',
    email: '',
    phone: '',
    destination: initialValues.destination || '',
    travelDate: '',
    travelers: '1',
    packageType: initialValues.packageType || 'Domestic',
  };
}

function BookingPopup({ initialValues, onClose }) {
  const [formData, setFormData] = useState(() => createFormData(initialValues));
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState('');
  const [error, setError] = useState(false);
  const dialogRef = useRef(null);

  useEffect(() => {
    const previousOverflow = document.body.style.overflow;
    const previouslyFocused = document.activeElement;
    const dialog = dialogRef.current;

    function getFocusableElements() {
      return dialog?.querySelectorAll(
        'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled])'
      ) ?? [];
    }

    function handleKeyDown(event) {
      if (event.key === 'Escape') {
        onClose();
        return;
      }

      if (event.key !== 'Tab') return;

      const focusable = getFocusableElements();
      const first = focusable[0];
      const last = focusable[focusable.length - 1];

      if (!first) {
        event.preventDefault();
        dialog?.focus();
      } else if (!dialog?.contains(document.activeElement)) {
        event.preventDefault();
        first.focus();
      } else if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    }

    document.body.style.overflow = 'hidden';
    dialog?.querySelector('input:not([disabled]), select:not([disabled])')?.focus();
    window.addEventListener('keydown', handleKeyDown);

    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener('keydown', handleKeyDown);
      if (previouslyFocused instanceof HTMLElement && previouslyFocused.isConnected) {
        previouslyFocused.focus();
      }
    };
  }, [onClose]);

  function handleChange(event) {
    const { name, value } = event.target;
    setFormData((current) => ({ ...current, [name]: value }));
    setMessage('');
    setError(false);
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setLoading(true);
    setMessage('');
    setError(false);

    try {
      const result = await postJson('bookings.php', formData);
      setMessage(result.message || 'Your booking request has been submitted.');
      setFormData(createFormData());
    } catch (requestError) {
      setError(true);
      setMessage(
        requestError instanceof Error
          ? requestError.message
          : 'Booking submission failed. Please try again.'
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="booking-overlay" onClick={onClose}>
      <section
        className="booking-popup"
        ref={dialogRef}
        tabIndex={-1}
        role="dialog"
        aria-modal="true"
        aria-labelledby="booking-title"
        onClick={(event) => event.stopPropagation()}
      >
        <div className="popup-header">
          <div>
            <span>PLAN YOUR JOURNEY</span>
            <h2 id="booking-title">Book Your Dream Trip</h2>
            <p>Share a few details and the team can help plan your holiday.</p>
          </div>
          <button
            type="button"
            className="popup-close"
            onClick={onClose}
            aria-label="Close booking form"
          >
            &times;
          </button>
        </div>

        <form className="booking-form" onSubmit={handleSubmit}>
          <div className="form-group">
            <label htmlFor="booking-name">Full Name</label>
            <input
              id="booking-name"
              type="text"
              name="name"
              autoComplete="name"
              placeholder="Your name"
              value={formData.name}
              onChange={handleChange}
              minLength={2}
              maxLength={100}
              required
            />
          </div>

          <div className="form-group">
            <label htmlFor="booking-email">Email</label>
            <input
              id="booking-email"
              type="email"
              name="email"
              autoComplete="email"
              placeholder="Your email"
              value={formData.email}
              onChange={handleChange}
              maxLength={254}
              required
            />
          </div>

          <div className="form-group">
            <label htmlFor="booking-phone">Phone</label>
            <input
              id="booking-phone"
              type="tel"
              name="phone"
              autoComplete="tel"
              placeholder="Phone number"
              value={formData.phone}
              onChange={handleChange}
              minLength={7}
              maxLength={30}
              required
            />
          </div>

          <div className="form-group">
            <label htmlFor="booking-destination">Destination</label>
            <select
              id="booking-destination"
              name="destination"
              value={formData.destination}
              onChange={handleChange}
              required
            >
              <option value="">Select Destination</option>
              <option value="Bali">Bali</option>
              <option value="Dubai">Dubai</option>
              <option value="Maldives">Maldives</option>
              <option value="Goa">Goa</option>
              <option value="Kerala">Kerala</option>
              <option value="Manali">Manali</option>
              <option value="Singapore">Singapore</option>
              <option value="Paris">Paris</option>
            </select>
          </div>

          <div className="form-group">
            <label htmlFor="booking-date">Travel Date</label>
            <input
              id="booking-date"
              type="date"
              name="travelDate"
              min={getLocalDate()}
              value={formData.travelDate}
              onChange={handleChange}
              required
            />
          </div>

          <div className="form-group">
            <label htmlFor="booking-travelers">Travelers</label>
            <select
              id="booking-travelers"
              name="travelers"
              value={formData.travelers}
              onChange={handleChange}
            >
              <option value="1">1 Traveler</option>
              <option value="2">2 Travelers</option>
              <option value="3">3 Travelers</option>
              <option value="4">4 Travelers</option>
              <option value="5">5 Travelers</option>
              <option value="6+">6+ Travelers</option>
            </select>
          </div>

          <div className="form-group full-width">
            <label htmlFor="booking-package">Package Type</label>
            <select
              id="booking-package"
              name="packageType"
              value={formData.packageType}
              onChange={handleChange}
            >
              <option value="Domestic">Domestic Tour</option>
              <option value="International">International Tour</option>
              <option value="Honeymoon">Honeymoon Package</option>
              <option value="Family">Family Package</option>
              <option value="Umrah">Umrah Package</option>
            </select>
          </div>

          <button type="submit" className="booking-submit" disabled={loading}>
            {loading ? 'Sending...' : 'Submit Booking ↗'}
          </button>

          {message && (
            <p
              className={`booking-message ${error ? 'is-error' : 'is-success'}`}
              role={error ? 'alert' : 'status'}
            >
              {message}
            </p>
          )}
        </form>
      </section>
    </div>
  );
}

export default BookingPopup;
