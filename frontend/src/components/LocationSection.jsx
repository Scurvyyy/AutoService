
import {
  MapPin,
  Clock3,
  Navigation,
  CalendarDays
} from "lucide-react";

import "../styles/location.css";

function LocationSection() {
  const mapUrl = "https://www.google.com/maps?q=44.901278,110.152842";

  return (
    <section className="location-section" id="location">
      <div className="location-container">

        <div className="location-heading">
          <span className="location-eyebrow">
            БИДНИЙ БАЙРШИЛ
          </span>

          <h2>
            Байршил & <span>Цагийн хуваарь</span>
          </h2>

          <p>
            Манай засварын газрын байршил болон
            ажиллах цагийн мэдээлэлтэй танилцаарай.
          </p>
        </div>

        <div className="location-grid">

          {/* Location card */}
          <div className="location-card">
            <div className="location-icon">
              <MapPin size={27} />
            </div>

            <h3>Манай байршил</h3>

            <p className="location-business">
              Од Авто Засвар
            </p>

            <p className="location-coordinates">
              <Navigation size={16} />
              44.901278, 110.152842
            </p>

            <a
              className="location-map-btn"
              href={mapUrl}
              target="_blank"
              rel="noopener noreferrer"
            >
              <Navigation size={18} />
              Google Maps дээр харах
            </a>
          </div>

          {/* Working hours card */}
          <div className="location-card">
            <div className="location-icon">
              <Clock3 size={27} />
            </div>

            <h3>Ажиллах цагийн хуваарь</h3>

            <div className="location-hours">
              <div className="location-hours-row">
                <span>Даваа – Баасан</span>
                <strong>09:00 – 18:00</strong>
              </div>

              <div className="location-hours-row">
                <span>Бямба</span>
                <strong>10:00 – 16:00</strong>
              </div>

              <div className="location-hours-row location-closed">
                <span>Ням</span>
                <strong>Амарна</strong>
              </div>
            </div>

            <div className="location-note">
              <CalendarDays size={18} />
              <span>
                Үйлчилгээний захиалгаа онлайнаар илгээгээрэй.
              </span>
            </div>
          </div>

        </div>
      </div>
    </section>
  );
}

export default LocationSection;
