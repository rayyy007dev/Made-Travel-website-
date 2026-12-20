import { useState } from 'react';
import './ClientFeedback.css';

const clients = [
  {
    name: 'Asaduddin Owaisi',
    role: 'Politician',
    image: '/images/clients/asad.webp',
    feedback:
      'Well-coordinated itineraries and dependable support from departure to return. Everything was handled smoothly and on schedule.',
  },
  {
    name: 'Hafeez Contractor',
    role: 'Top Architect',
    image: '/images/clients/hafeez.webp',
    feedback:
      'Amazing experience! The entire journey was thoughtfully organized. The team was professional, friendly, and helpful throughout my trip.',
  },
  {
    name: 'Shah Rukh Khan',
    role: 'Actor',
    image: '/images/clients/srk.webp',
    feedback:
      'Everything was wonderful. The service was excellent and the experience exceeded my expectations. I would definitely recommend it.',
  },
  {
    name: 'Anant Ambani',
    role: 'Businessman',
    image: '/images/clients/anant.webp',
    feedback:
      'A fantastic experience from beginning to end. Every arrangement was smooth, comfortable, and professionally managed.',
  },
  {
    name: 'Sabitha Indra Reddy',
    role: 'Education Minister',
    image: '/images/clients/savitha.webp',
    feedback:
      'One of the best travel experiences I have had. Great planning, beautiful destinations, and attentive customer support.',
  },
];

function ClientFeedback() {
  const [activeClient, setActiveClient] = useState(0);
  const client = clients[activeClient];

  return (
    <section className="feedback-section" aria-labelledby="feedback-title">
      <div className="feedback-container">
        <div className="feedback-heading">
          <span className="heading-dot" aria-hidden="true" />
          <h2 id="feedback-title">CLIENT FEEDBACK</h2>
        </div>

        <div className="feedback-content">
          <div className="feedback-profile" key={client.name}>
            <img
              src={client.image}
              alt={client.name}
              className="main-profile"
            />
          </div>

          <div className="feedback-divider" aria-hidden="true" />

          <div className="feedback-text" key={activeClient}>
            <div className="quote-icon" aria-hidden="true">
              “
            </div>
            <p>{client.feedback}</p>
            <h4>{client.name}</h4>
            <span>{client.role}</span>
          </div>

          <div className="feedback-avatars" role="group" aria-label="Select client feedback">
            {clients.map((item, index) => (
              <button
                type="button"
                key={item.name}
                className={`avatar-btn ${activeClient === index ? 'active' : ''}`}
                onClick={() => setActiveClient(index)}
                aria-label={`View feedback from ${item.name}`}
                aria-pressed={activeClient === index}
              >
                <img src={item.image} alt="" />
              </button>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}

export default ClientFeedback;
