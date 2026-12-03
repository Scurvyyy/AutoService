
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  Wrench,
  ArrowRight,
  ChevronDown,
  CalendarCheck,
  RefreshCw
} from "lucide-react";

import Navbar from "../components/Navbar";
import "../styles/services.css";

const API_BASE = (
  import.meta.env.VITE_API_URL || "http://localhost:8080"
).replace(/\/$/, "");

function Services() {
  const navigate = useNavigate();

  const [services, setServices] = useState([]);
  const [openService, setOpenService] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const controller = new AbortController();

    async function loadServices() {
      try {
        setLoading(true);
        setError("");

        const response = await fetch(`${API_BASE}/api/services`, {
          credentials: "include",
          signal: controller.signal
        });

        if (!response.ok) {
          throw new Error("Үйлчилгээний мэдээллийг авахад алдаа гарлаа.");
        }

        const data = await response.json();

        if (!Array.isArray(data)) {
          throw new Error("Серверийн өгөгдлийн формат буруу байна.");
        }

        setServices(data);
      } catch (err) {
        if (err.name !== "AbortError") {
          setError(err.message || "Сервертэй холбогдож чадсангүй.");
        }
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    }

    loadServices();

    return () => controller.abort();
  }, []);

  const formatPrice = (price) => {
    if (price == null || price === "") return "Үнэ лавлах";

    const value = Number(price);
    if (!Number.isFinite(value)) return "Үнэ лавлах";

    return `${value.toLocaleString("en-US")} ₮`;
  };

  const getImageUrl = (url) => {
    if (!url) return null;
    if (/^https?:\/\//i.test(url)) return url;

    return `${API_BASE}/${url.replace(/^\//, "")}`;
  };

  return (
    <>
      <Navbar />

      <main className="services-page">
        <div className="services-container">

          <div className="services-heading">
            <span className="services-eyebrow">
              АВТОМАШИНЫ ЗАСВАР ҮЙЛЧИЛГЭЭ
            </span>

            <h1>
              Манай <span>үйлчилгээ</span>
            </h1>

            <p>
              Автомашиндаа шаардлагатай үйлчилгээг сонгож,
              үнийн мэдээлэлтэй танилцан онлайнаар захиалаарай.
            </p>
          </div>

          {loading && (
            <div className="services-message" role="status">
              <RefreshCw className="services-loading-icon" size={24} />
              <p>Үйлчилгээнүүдийг ачаалж байна...</p>
            </div>
          )}

          {!loading && error && (
            <div className="services-message services-error" role="alert">
              <p>{error}</p>
              <button onClick={() => window.location.reload()}>
                Дахин оролдох
              </button>
            </div>
          )}

          {!loading && !error && services.length === 0 && (
            <div className="services-message">
              <Wrench size={32} />
              <p>Одоогоор үйлчилгээ бүртгэгдээгүй байна.</p>
            </div>
          )}

          {!loading && !error && services.length > 0 && (
            <div className="services-grid">
              {services.map((service) => {
                const isOpen = openService === service.id;
                const imageUrl = getImageUrl(service.imageUrl);

                return (
                  <article className="services-card" key={service.id}>

                    {imageUrl ? (
                      <div className="services-image">
                        <img
                          src={imageUrl}
                          alt={service.name}
                          loading="lazy"
                        />
                      </div>
                    ) : (
                      <div className="services-image services-placeholder">
                        <Wrench size={40} />
                      </div>
                    )}

                    <div className="services-card-body">
                      <div className="services-card-header">
                        <span className="services-category">
                          ЗАСВАР ҮЙЛЧИЛГЭЭ
                        </span>

                        <h2>{service.name}</h2>

                        <p className="services-price">
                          {formatPrice(service.price)}
                        </p>
                      </div>

                      {service.description && (
                        <p className={
                          isOpen
                            ? "services-description expanded"
                            : "services-description"
                        }>
                          {service.description}
                        </p>
                      )}

                      {service.description && (
                        <button
                          type="button"
                          className="services-more"
                          aria-expanded={isOpen}
                          onClick={() =>
                            setOpenService(isOpen ? null : service.id)
                          }
                        >
                          {isOpen ? "Хураах" : "Дэлгэрэнгүй"}
                          <ChevronDown
                            size={17}
                            className={isOpen ? "rotated" : ""}
                          />
                        </button>
                      )}

                      <button className="services-book-btn" type="button" onClick={() => navigate("/bookings", { state: { serviceName: service.name } })}
                      >
                        <CalendarCheck size={18} />
                        Цаг захиалах
                        <ArrowRight size={17} />
                      </button>
                    </div>

                  </article>
                );
              })}
            </div>
          )}

        </div>
      </main>
    </>
  );
}

export default Services;
