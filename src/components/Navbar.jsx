import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import './Navbar.css';

const navLinks = [
  { name: 'Home', href: '#home' },
  { name: 'Destinations', href: '#destinations' },
  { name: 'Packages', href: '#packages' },
  { name: 'About Us', href: '#about' },
  { name: 'Contact', href: '#contact' },
  { name: 'Admin', to: '/admin' },
];

function Navbar({ onBook }) {
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    if (!menuOpen) return;

    function handleKeyDown(event) {
      if (event.key === 'Escape') {
        setMenuOpen(false);
      }
    }

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [menuOpen]);

  function closeMenu() {
    setMenuOpen(false);
  }

  function handleBooking() {
    closeMenu();
    onBook();
  }

  return (
    <header className="navbar">
      <a href="#home" className="navbar-logo" onClick={closeMenu}>
        HYDERABAD<span> MADE.</span>
        <small>TRAVEL &amp; EXPLORE</small>
      </a>

      <button
        type="button"
        className="navbar-menu-toggle"
        aria-label={menuOpen ? 'Close navigation menu' : 'Open navigation menu'}
        aria-expanded={menuOpen}
        aria-controls="primary-navigation"
        onClick={() => setMenuOpen((open) => !open)}
      >
        <span />
        <span />
        <span />
      </button>

      <nav
        id="primary-navigation"
        className={`navbar-links ${menuOpen ? 'active' : ''}`}
        aria-label="Primary navigation"
      >
        {navLinks.map((item) =>
          item.to ? (
            <Link key={item.name} to={item.to} onClick={closeMenu}>
              {item.name}
            </Link>
          ) : (
            <a key={item.name} href={item.href} onClick={closeMenu}>
              {item.name}
            </a>
          )
        )}

        <button type="button" className="mobile-book" onClick={handleBooking}>
          Book a Trip ↗
        </button>
      </nav>

      <div className="navbar-actions">
        <button type="button" className="desktop-book" onClick={handleBooking}>
          Book a Trip ↗
        </button>
      </div>
    </header>
  );
}

export default Navbar;
