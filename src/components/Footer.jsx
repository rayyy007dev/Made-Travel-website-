import { useState } from 'react';
import { Link } from 'react-router-dom';
import { postJson } from '../services/api.js';
import './Footer.css';

const galleryImages = [
  '/images/Bali.avif',
  '/images/Dubai.avif',
  '/images/Goa.avif',
  '/images/Maldives.avif',
  '/images/Paris.avif',
];

function Footer() {
  const [email, setEmail] = useState('');
  const [isSubscribing, setIsSubscribing] = useState(false);
  const [subscriptionMessage, setSubscriptionMessage] = useState('');
  const [subscriptionError, setSubscriptionError] = useState(false);

  async function handleSubscribe(event) {
    event.preventDefault();
    setIsSubscribing(true);
    setSubscriptionMessage('');
    setSubscriptionError(false);

    try {
      const result = await postJson('newsletter.php', { email: email.trim() });
      setSubscriptionMessage(result.message || 'Thank you for subscribing.');
      setEmail('');
    } catch (requestError) {
      setSubscriptionError(true);
      setSubscriptionMessage(
        requestError instanceof Error
          ? requestError.message
          : 'Subscription failed. Please try again.'
      );
    } finally {
      setIsSubscribing(false);
    }
  }

  function scrollToTop() {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  return (
    <footer className="travel-footer">
      <section className="footer-newsletter" aria-labelledby="newsletter-title">
        <span className="footer-tag">EXPLORE MORE • TRAVEL MORE</span>
        <h2 id="newsletter-title">
          SUBSCRIBE FOR
          <br />
          TRAVEL UPDATES &amp; OFFERS
        </h2>

        <form className="subscribe-form" onSubmit={handleSubscribe}>
          <label className="visually-hidden" htmlFor="newsletter-email">
            Email address
          </label>
          <input
            id="newsletter-email"
            type="email"
            name="email"
            autoComplete="email"
            placeholder="Enter your email"
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            maxLength={254}
            required
          />
          <button type="submit" disabled={isSubscribing}>
            {isSubscribing ? (
              'Subscribing...'
            ) : (
              <>
                Subscribe <span>↗</span>
              </>
            )}
          </button>
        </form>

        {subscriptionMessage && (
          <p
            className={`privacy-text subscription-message ${
              subscriptionError ? 'is-error' : 'is-success'
            }`}
            role={subscriptionError ? 'alert' : 'status'}
          >
            {subscriptionMessage}
          </p>
        )}
        <p className="privacy-text">
          Travel updates and offers from Hyderabad Made.
        </p>
      </section>

      <section className="footer-gallery" aria-label="Featured destinations">
        <div className="gallery-track">
          {[...galleryImages, ...galleryImages].map((image, index) => (
            <div className="gallery-item" key={`${image}-${index}`}>
              <img src={image} alt="" loading="lazy" />
            </div>
          ))}
        </div>
      </section>

      <div className="footer-bottom">
        <p className="copyright">© {new Date().getFullYear()} Hyderabad Made</p>

        <nav className="footer-links" aria-label="Footer navigation">
          <a href="#home">Home</a>
          <a href="#about">About Us</a>
          <a href="#destinations">Destinations</a>
          <a href="#packages">Packages</a>
          <a href="#contact">Contact</a>
          <Link to="/admin">Admin</Link>
        </nav>

        <a
          className="footer-whatsapp"
          href="https://wa.me/919920251972"
          target="_blank"
          rel="noreferrer"
        >
          WhatsApp ↗
        </a>

        <button
          type="button"
          className="back-to-top"
          onClick={scrollToTop}
          aria-label="Back to top"
        >
          ↑
        </button>
      </div>
    </footer>
  );
}

export default Footer;
