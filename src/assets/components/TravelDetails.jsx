import './TravelDetails.css'

const destinations = [
  {
    name: 'Goa',
    country: 'India',
    tag: 'EXPLORE INDIA',
    title: 'Discover Beautiful Goa',
    image: '/images/Goa.avif',
    alt: 'Beautiful coastal scenery in Goa',
    description:
      'Escape to golden beaches, beautiful sunsets and the vibrant atmosphere of India’s favourite coastal destination.',
    about:
      'Experience relaxing beach days, Portuguese architecture, lively markets and unforgettable coastal adventures.',
    bestTime: 'November – February',
    activities: 'Beaches, sightseeing, water sports',
    imageSide: 'left',
  },
  {
    name: 'Bali',
    country: 'Indonesia',
    tag: 'EXPLORE INDONESIA',
    title: 'Experience Magical Bali',
    image: '/images/Bali.avif',
    alt: 'Beautiful tropical scenery in Bali',
    description:
      'Discover a tropical paradise filled with beautiful temples, emerald rice terraces and breathtaking beaches.',
    about:
      'Explore traditional Balinese culture, volcanic landscapes, peaceful resorts and stunning natural scenery.',
    bestTime: 'April – October',
    activities: 'Beaches, temples, nature',
    imageSide: 'right',
  },
  {
    name: 'Dubai',
    country: 'United Arab Emirates',
    tag: 'EXPLORE THE UAE',
    title: 'Experience Incredible Dubai',
    image: '/images/Dubai.avif',
    alt: 'Dubai city and skyline',
    description:
      'Explore a destination where futuristic architecture meets golden desert landscapes and luxury experiences.',
    about:
      'Discover iconic landmarks, traditional souks, spectacular shopping and unforgettable desert adventures.',
    bestTime: 'November – March',
    activities: 'City tours, shopping, desert trips',
    imageSide: 'left',
  },
  {
    name: 'Maldives',
    country: 'Indian Ocean',
    tag: 'EXPLORE THE ISLANDS',
    title: 'Escape to the Maldives',
    image: '/images/Maldives.avif',
    alt: 'Turquoise ocean and tropical Maldives islands',
    description:
      'Find your perfect island escape surrounded by crystal-clear turquoise waters and beautiful tropical scenery.',
    about:
      'Enjoy peaceful island resorts, coral reefs, beautiful beaches and unforgettable ocean experiences.',
    bestTime: 'November – April',
    activities: 'Snorkeling, diving, island stays',
    imageSide: 'right',
  },
  {
    name: 'Paris',
    country: 'France',
    tag: 'EXPLORE EUROPE',
    title: 'Fall in Love with Paris',
    image: '/images/Paris.avif',
    alt: 'Beautiful streets and architecture in Paris',
    description:
      'Discover the romance of Paris through historic landmarks, elegant streets and unforgettable city experiences.',
    about:
      'Explore famous attractions, beautiful architecture, art galleries and charming neighbourhood cafés.',
    bestTime: 'April – June, September – October',
    activities: 'Sightseeing, museums, dining',
    imageSide: 'left',
  },
]

function TravelDetails({ onBook }) {
  return (
    <div className="destinations-list" id="destinations">
      <div className="destinations-heading">
        <span>FIND YOUR NEXT ADVENTURE</span>
        <h2>Explore the World</h2>
        <p>
          Discover extraordinary destinations and create memories
          that stay with you forever.
        </p>
      </div>

      {destinations.map((destination, index) => (
        <section
          className={`destination-section ${destination.imageSide === 'right'
            ? 'destination-section--image-right'
            : ''
            }`}
          key={destination.name}
        >
          <div className="destination-image">
            <img
              src={destination.image}
              alt={destination.alt}
              loading={index === 0 ? 'eager' : 'lazy'}
              decoding="async"
            />

            <div className="destination-image-caption">
              <span>0{index + 1}</span>
              <strong>{destination.name}, {destination.country}</strong>
            </div>
          </div>

          <div className="destination-info">
            <span className="destination-tag">
              {destination.tag}
            </span>

            <h2>{destination.title}</h2>

            <p className="destination-description">
              {destination.description}
            </p>

            <div className="destination-about">
              <h3>About the destination</h3>
              <p>{destination.about}</p>
            </div>

            <div className="destination-details">
              <div>
                <span>LOCATION</span>
                <strong>{destination.name}, {destination.country}</strong>
              </div>

              <div>
                <span>BEST TIME TO VISIT</span>
                <strong>{destination.bestTime}</strong>
              </div>

              <div>
                <span>TOP EXPERIENCES</span>
                <strong>{destination.activities}</strong>
              </div>
            </div>

            <div className="destination-discover">
              <button
                type="button"
                className="destination-book-button"
                onClick={() => onBook({
                  destination: destination.name,
                  packageType: destination.country === 'India' ? 'Domestic' : 'International',
                })}
              >
                Plan a trip to {destination.name} ↗
              </button>
              <span className="destination-number">
                DESTINATION 0{index + 1}
              </span>
            </div>
          </div>
        </section>
      ))}
    </div>
  )
}

export default TravelDetails