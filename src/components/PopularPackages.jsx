import { useEffect, useState } from 'react';
import { getJson } from '../services/api.js';
import './PopularPackages.css';

const destinationImages = {
  bali: '/images/Bali.avif',
  dubai: '/images/Dubai.avif',
  goa: '/images/Goa.avif',
  maldives: '/images/Maldives.avif',
  paris: '/images/Paris.avif',
};

const currency = new Intl.NumberFormat('en-IN', {
  style: 'currency',
  currency: 'INR',
  maximumFractionDigits: 0,
});

function formatPrice(value) {
  const amount = Number(value);
  return Number.isFinite(amount) && amount > 0 ? currency.format(amount) : null;
}

function PackageCard({ item, onBook, index }) {
  const destination = item.destination || item.country || 'Destination';
  const image =
    item.image_url || destinationImages[destination.toLowerCase()] || '';
  const [failedImageUrl, setFailedImageUrl] = useState('');
  const showImage = Boolean(image) && failedImageUrl !== image;
  const price = formatPrice(item.price);
  const oldPrice = formatPrice(item.old_price);
  const packageType =
    item.package_type ||
    (item.country?.toLowerCase() === 'india' ? 'Domestic' : 'International');

  return (
    <article
      className="package-card"
      style={{ '--delay': `${Math.min(index, 6) * 80}ms` }}
    >
      <div className="package-image-wrap">
        {showImage ? (
          <img
            src={image}
            alt={`${destination} travel destination`}
            loading="lazy"
            onError={() => setFailedImageUrl(image)}
          />
        ) : (
          <div className="package-image-placeholder" aria-hidden="true">
            HM
          </div>
        )}
        <span className="package-country">{destination}</span>
      </div>

      <div className="package-info">
        {item.days && <span className="package-days">{item.days}</span>}
        <h3>{item.title}</h3>
        {item.description && <p>{item.description}</p>}

        <div className="package-bottom">
          <div className="package-price">
            {price ? <strong>{price}</strong> : <strong>Ask for price</strong>}
            {oldPrice && price && Number(item.old_price) > Number(item.price) && (
              <del>{oldPrice}</del>
            )}
          </div>
          <button
            type="button"
            className="package-arrow"
            aria-label={`Enquire about ${item.title}`}
            onClick={() => onBook({ destination, packageType })}
          >
            ↗
          </button>
        </div>
      </div>
    </article>
  );
}

function PopularPackages({ onBook }) {
  const [packages, setPackages] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [retry, setRetry] = useState(0);

  useEffect(() => {
    let isCurrent = true;

    getJson('packages.php')
      .then((result) => {
        if (isCurrent) {
          setPackages(Array.isArray(result.packages) ? result.packages : []);
        }
      })
      .catch((requestError) => {
        if (isCurrent) {
          setError(
            requestError instanceof Error
              ? requestError.message
              : 'Unable to load packages.'
          );
        }
      })
      .finally(() => {
        if (isCurrent) {
          setLoading(false);
        }
      });

    return () => {
      isCurrent = false;
    };
  }, [retry]);

  return (
    <section
      className="popular-packages"
      id="packages"
      aria-labelledby="packages-title"
    >
      <div className="packages-container">
        <div className="packages-heading">
          <span className="packages-eyebrow">FIND YOUR NEXT ESCAPE</span>
          <h2 id="packages-title">
            POPULAR
            <br />
            PACKAGES
          </h2>
          <p>
            Explore our current travel packages. Share your dates to enquire or
            customize any itinerary.
          </p>
          <span className="heading-decoration" />
        </div>

        <div className="packages-results">
          {loading && (
            <p className="packages-state" role="status">
              Loading packages...
            </p>
          )}

          {!loading && error && (
            <div className="packages-state packages-error" role="alert">
              <p>{error}</p>
              <button
                type="button"
                onClick={() => {
                  setLoading(true);
                  setError('');
                  setRetry((count) => count + 1);
                }}
              >
                Try again
              </button>
            </div>
          )}

          {!loading && !error && packages.length === 0 && (
            <div className="packages-state">
              <p>
                Packages are being updated. Contact our team to plan a custom
                trip.
              </p>
              <button type="button" onClick={() => onBook()}>
                Enquire now ↗
              </button>
            </div>
          )}

          {!loading && !error && packages.length > 0 && (
            <div className="packages-grid">
              {packages.map((item, index) => (
                <PackageCard
                  key={item.id}
                  item={item}
                  index={index}
                  onBook={onBook}
                />
              ))}
            </div>
          )}
        </div>
      </div>
    </section>
  );
}

export default PopularPackages;
