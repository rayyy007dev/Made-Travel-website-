import { useState } from 'react';
import './TravelHero.css';

const heroContent = {
  International: {
    title: 'Explore the world, one journey at a time',
    description:
      'Discover international destinations with flights, stays, and experiences planned around your trip.',
  },
  Domestic: {
    title: 'India holidays, from Kashmir to Kerala',
    description:
      'Explore destinations across India, from mountain escapes to relaxing coastal holidays.',
  },
  Umrah: {
    title: 'Your spiritual journey begins here',
    description:
      'Start planning your Umrah journey with travel and stay arrangements suited to your needs.',
  },
};

function TravelHero({ onBook }) {
  const [activeTab, setActiveTab] = useState('Domestic');
  const content = heroContent[activeTab];

  return (
    <section className="travel-hero" id="home">
      <div className="hero-overlay" />

      <div className="hero-content">
        <div
          className="hero-tabs"
          role="group"
          aria-label="Choose a travel category"
        >
          {Object.keys(heroContent).map((tab) => (
            <button
              type="button"
              key={tab}
              className={activeTab === tab ? 'active' : ''}
              aria-pressed={activeTab === tab}
              onClick={() => setActiveTab(tab)}
            >
              {tab}
            </button>
          ))}
        </div>

        <div className="hero-text" key={activeTab}>
          <h1>{content.title}</h1>
          <p>{content.description}</p>

          <div className="hero-buttons">
            <button
              type="button"
              className="hero-primary-btn"
              onClick={() => onBook({ packageType: activeTab })}
            >
              Plan my {activeTab === 'Domestic' ? 'India' : activeTab} holiday
            </button>
            <a
              href="https://wa.me/919920251972"
              target="_blank"
              rel="noreferrer"
              className="hero-whatsapp-btn"
            >
              <span aria-hidden="true">◉</span> Ask on WhatsApp
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}

export default TravelHero;
