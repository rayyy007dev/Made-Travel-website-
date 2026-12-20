import './ContactSection.css';

function ContactSection({ onBook }) {
  return (
    <section
      className="contact-section"
      id="contact"
      aria-labelledby="contact-title"
    >
      <div className="contact-copy">
        <span>LET&apos;S PLAN YOUR NEXT JOURNEY</span>
        <h2 id="contact-title">Have a destination in mind?</h2>
        <p>
          Send a booking enquiry or speak with our team on WhatsApp to discuss
          your travel plans.
        </p>
      </div>

      <div className="contact-actions">
        <button type="button" onClick={onBook}>
          Send a booking enquiry ↗
        </button>
        <a
          href="https://wa.me/919920251972"
          target="_blank"
          rel="noreferrer"
        >
          Chat on WhatsApp
        </a>
      </div>
    </section>
  );
}

export default ContactSection;
