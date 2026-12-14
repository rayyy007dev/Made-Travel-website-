
import { useEffect, useRef, useState } from "react";
import "./UpcomingTrips.css";

const trips = [
    {
        id: 1,
        title: "Island Wilderness",
        location: "Himalayan Mountains",
        price: "₹19,999",
        image:
            "https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?auto=format&fit=crop&w=900&q=90",
    },
    {
        id: 2,
        title: "Bengal Wild Escape",
        location: "Ranthambore, India",
        price: "₹14,999",
        image:
            "https://images.unsplash.com/photo-1561731216-c3a4d99437d5?auto=format&fit=crop&w=900&q=90",
    },
    {
        id: 3,
        title: "Island Paradise",
        location: "Tropical Islands",
        price: "₹24,999",
        image:
            "https://images.unsplash.com/photo-1510414842594-a61c69b5ae57?auto=format&fit=crop&w=900&q=90",
    },
    {
        id: 4,
        title: "Desert Adventure",
        location: "Dubai Desert",
        price: "₹17,999",
        image:
            "https://images.unsplash.com/photo-1509316785289-025f5b846b35?auto=format&fit=crop&w=900&q=90",
    },
    {
        id: 5,
        title: "Forest Adventure",
        location: "Green Wilderness",
        price: "₹12,999",
        image:
            "https://images.unsplash.com/photo-1448375240586-882707db888b?auto=format&fit=crop&w=900&q=90",
    },
];

function UpcomingTrips({ onViewDetails, onViewAll }) {
    const sliderRef = useRef(null);
    const [isPaused, setIsPaused] = useState(false);

    // Move the carousel by one card
    const moveSlider = (direction = 1) => {
        const slider = sliderRef.current;
        if (!slider) return;

        const card = slider.querySelector(".trip-card");
        if (!card) return;

        const gap =
            parseFloat(getComputedStyle(slider).columnGap) || 24;

        const distance = card.getBoundingClientRect().width + gap;

        slider.scrollBy({
            left: direction * distance,
            behavior: "smooth",
        });
    };

    // Automatically slide every 4.5 seconds
    useEffect(() => {
        if (isPaused) return;

        const interval = setInterval(() => {
            const slider = sliderRef.current;
            if (!slider) return;

            const card = slider.querySelector(".trip-card");
            if (!card) return;

            const gap =
                parseFloat(getComputedStyle(slider).columnGap) || 24;

            const distance = card.getBoundingClientRect().width + gap;

            const isAtEnd =
                slider.scrollLeft + slider.clientWidth >=
                slider.scrollWidth - distance / 2;

            slider.scrollTo({
                left: isAtEnd ? 0 : slider.scrollLeft + distance,
                behavior: "smooth",
            });
        }, 4500);

        return () => clearInterval(interval);
    }, [isPaused]);

    const handleDetails = (trip) => {
        if (onViewDetails) {
            onViewDetails(trip);
        }
    };

    const handleViewAll = () => {
        if (onViewAll) {
            onViewAll();
        } else {
            moveSlider(1);
        }
    };

    return (
        <section className="upcoming-trips" id="upcoming-trips">
            <div className="trips-layout">

                {/* LEFT CONTENT */}
                <div className="trips-intro">
                    <span className="trips-small-label">
                        EXPLORE THE WORLD
                    </span>

                    <h2>
                        UPCOMING
                        <br />
                        TRIPS
                    </h2>

                    <p>
                        Exciting upcoming trips to beaches, mountains,
                        cities, and wildlife spots. Adventure, culture,
                        and unforgettable memories await you soon!
                    </p>

                    <button
                        className="trips-view-all"
                        onClick={handleViewAll}
                    >
                        View All <span>↗</span>
                    </button>

                    <div className="trips-intro-line"></div>
                </div>

                {/* RIGHT CAROUSEL */}
                <div className="trips-slider-area">
                    <div
                        className="trips-slider"
                        ref={sliderRef}
                        onMouseEnter={() => setIsPaused(true)}
                        onMouseLeave={() => setIsPaused(false)}
                        onFocusCapture={() => setIsPaused(true)}
                        onBlurCapture={() => setIsPaused(false)}
                    >
                        {trips.map((trip, index) => (
                            <article
                                className="trip-card"
                                key={trip.id}
                                style={{ "--card-delay": `${index * 150}ms` }}
                            >
                                <img
                                    className="trip-image"
                                    src={trip.image}
                                    alt={trip.title}
                                    loading="lazy"
                                />

                                <div className="trip-overlay"></div>

                                <div className="trip-card-content">
                                    <span className="trip-location">
                                        {trip.location}
                                    </span>

                                    <h3>{trip.title}</h3>
                                </div>

                                <button
                                    className="trip-details-button"
                                    onClick={() => handleDetails(trip)}
                                >
                                    View
                                    <br />
                                    Details
                                    <span>↗</span>
                                </button>

                                <div className="trip-price">
                                    <small>FROM</small>
                                    <strong>{trip.price}</strong>
                                </div>
                            </article>
                        ))}
                    </div>

                    {/* SLIDER CONTROLS */}
                    <div className="trips-slider-controls">
                        <span>DISCOVER YOUR NEXT JOURNEY</span>

                        <div className="trips-arrows">
                            <button
                                aria-label="Previous trips"
                                onClick={() => moveSlider(-1)}
                            >
                                ←
                            </button>

                            <button
                                aria-label="Next trips"
                                onClick={() => moveSlider(1)}
                            >
                                →
                            </button>
                        </div>
                    </div>
                </div>

            </div>
        </section>
    );
}

export default UpcomingTrips;
