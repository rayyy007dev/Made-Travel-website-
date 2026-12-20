import './AboutPage.css';

function AboutPage() {
  return (
    <section className="about-section" id="about" aria-labelledby="about-title">
      <div className="about-content">
        <span className="about-eyebrow">ABOUT HYDERABAD MADE</span>
        <h2 id="about-title">Good journeys begin with a clear plan.</h2>
        <p>
          Hyderabad Made helps travellers explore destinations across India and
          around the world, with tailored options for holidays, family trips,
          and Umrah journeys. Tell the team where you want to go and what you
          have in mind to start planning the details.
        </p>
        <a href="#contact" className="about-link">
          Talk about your next trip <span>↗</span>
        </a>
      </div>

      <div className="about-note" aria-label="Hyderabad Made travel categories">
        <div>
          <span>01</span>
          <strong>Domestic holidays</strong>
        </div>
        <div>
          <span>02</span>
          <strong>International travel</strong>
        </div>
        <div>
          <span>03</span>
          <strong>Umrah journeys</strong>
        </div>
      </div>
    </section>
  );
}

export default AboutPage;
