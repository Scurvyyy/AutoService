
import "../styles/hero.css";
import { useNavigate } from "react-router-dom";
import {
  ArrowRight,
  CalendarCheck,
  ShieldCheck,
  Wrench
} from "lucide-react";

function Hero() {
  const navigate = useNavigate();

  return (
    <section className="hero">
      <div className="hero-container">

        <div className="hero-content">
          <div className="hero-badge">
            <Wrench size={16} />
            <span>АВТОМАШИНЫ ЗАСВАР ҮЙЛЧИЛГЭЭ</span>
          </div>

          <h1>
            Таны автомашин
            <br />
            <span>найдвартай гарт.</span>
          </h1>

          <p className="hero-description">
            Од Авто Засвар — автомашины засвар үйлчилгээ,
            онлайн захиалга болон сэлбэгийн мэдээллийг
            нэг дороос авах боломжтой систем.
          </p>

          <div className="hero-actions">
            <button
              className="hero-primary-btn"
              onClick={() => navigate("/bookings")}
            >
              <CalendarCheck size={19} />
              Цаг захиалах
              <ArrowRight size={18} />
            </button>

            <button
              className="hero-secondary-btn"
              onClick={() => navigate("/services")}
            >
              Үйлчилгээ харах
              <ArrowRight size={18} />
            </button>
          </div>

          <div className="hero-features">
            <div>
              <ShieldCheck size={20} />
              <span>Найдвартай үйлчилгээ</span>
            </div>

            <div>
              <CalendarCheck size={20} />
              <span>Онлайн захиалга</span>
            </div>
          </div>
        </div>

        <div className="hero-visual">
          <div className="hero-image-frame">
            <img src="/images/carHero.png"
              alt="Автомашины засвар үйлчилгээ"
              className="hero-car-image"
            />
          </div>

          <div className="hero-floating-card">
            <span className="hero-floating-icon">
              <Wrench size={20} />
            </span>

            <div>
              <strong>Мэргэжлийн үйлчилгээ</strong>
              <span>Танд тохирсон засварын шийдэл</span>
            </div>
          </div>
        </div>

      </div>
    </section>
  );
}

export default Hero;
