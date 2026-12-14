import { useState } from "react";
import "./ClientFeedback.css";

const clients = [
    {
        name: "Asaduddin Owaisi",
        role: "Politician",
        image: "asad.webp",
        feedback:
            "Lorem ipsum dolor sit amet, consectetur adipiscing elit. Integer nec odio. Praesent libero. Sed cursus ante dapibus diam. Lorem ipsum dolor sit amet, consectetur adipiscing elit. Integer nec odio. Praesent libero. Lorem ipsum dolor sit amet, consectetur adipiscing elit.",
    },
    {
        name: "Hafeez Contractor",
        role: "Top Architect",
        image: "hafeez.webp",
        feedback:
            "Amazing experience! The entire journey was perfectly organized. The team was professional, friendly and helpful throughout my trip.",
    },
    {
        name: "Shah Rukh Khan",
        role: "Actor",
        image: "srk.webp",
        feedback:
            "Everything was wonderful. The service was excellent and the experience exceeded my expectations. I would definitely recommend it.",
    },
    {
        name: "Anant Ambani",
        role: "Businessman",
        image: "anant.webp",
        feedback:
            "A fantastic experience from beginning to end. Everything was smooth, comfortable and professionally managed.",
    },
    {
        name: "Sabitha Indra Reddy",
        role: "Education minister",
        image: "savitha.webp",
        feedback:
            "One of the best experiences I have ever had. Great planning, beautiful destinations and excellent customer support.",
    },
];

function ClientFeedback() {
    const [activeClient, setActiveClient] = useState(0);

    const client = clients[activeClient];

    return (
        <section className="feedback-section">

            <div className="feedback-container">

                {/* Heading */}
                <div className="feedback-heading">
                    <span className="heading-dot"></span>
                    <h2>CLIENT FEEDBACK</h2>
                </div>

                {/* Feedback Content */}
                <div className="feedback-content">

                    {/* Main Profile */}
                    <div className="feedback-profile" key={client.name}>
                        <img
                            src={client.image}
                            alt={client.name}
                            className="main-profile"
                        />
                    </div>

                    {/* Divider */}
                    <div className="feedback-divider"></div>

                    {/* Testimonial */}
                    <div className="feedback-text" key={client.feedback}>
                        <div className="quote-icon">“</div>

                        <p>{client.feedback}</p>

                        <h4>{client.name}</h4>
                        <span>{client.role}</span>
                    </div>

                    {/* Client Selector */}
                    <div className="feedback-avatars">
                        {clients.map((item, index) => (
                            <button
                                key={item.name}
                                className={`avatar-btn ${activeClient === index ? "active" : ""
                                    }`}
                                onClick={() => setActiveClient(index)}
                                aria-label={`View feedback from ${item.name}`}
                            >
                                <img src={item.image} alt={item.name} />
                            </button>
                        ))}
                    </div>

                </div>
            </div>

        </section>
    );
}
export default ClientFeedback;