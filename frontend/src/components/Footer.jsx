
import { Link } from "react-router-dom";
import {
  MapPin,
  Phone,
  Mail,
  Clock3,
  ArrowUpRight,
  Wrench
} from "lucide-react";

import "../styles/footer.css";

function Footer() {
  return (
    <footer className="footer">
      <div className="footer-container">

        <div className="footer-grid">

          {/* Brand */}
          <div className="footer-brand">
            <div className="footer-logo">
              <span className="footer-logo-icon">
                <Wrench size={22} />
              </span>
              <h3>ОД АВТО ЗАСВАР</h3>
            </div>

            <p>
              Автомашины засвар үйлчилгээг илүү хялбар,
              найдвартай, хүртээмжтэй болгох
              онлайн захиалгын систем.
            </p>
          </div>

          {/* Navigation */}
          <div className="footer-column">
            <h4>Хуудаснууд</h4>

            <Link to="/">Нүүр хуудас</Link>
            <Link to="/services">Үйлчилгээ</Link>
            <Link to="/parts">Сэлбэг</Link>
            <Link to="/bookings">Цаг захиалах</Link>
            <Link to="/contact">Холбоо барих</Link>
          </div>

          {/* Contact */}
          <div className="footer-column">
            <h4>Холбоо барих</h4>

            <a href="tel:99999999">
              <Phone size={17} />
              99999999
            </a>

            <a href="mailto:info@odauto.mn">
              <Mail size={17} />
              info@odauto.mn
            </a>

            <a
              href="https://www.google.com/maps?q=44.901278,110.152842"
              target="_blank"
              rel="noopener noreferrer"
            >
              <MapPin size={17} />
              Google Maps дээр харах
              <ArrowUpRight size={14} />
            </a>
          </div>

          {/* Working hours */}
          <div className="footer-column">
            <h4>Ажиллах цаг</h4>

            <div className="footer-hours">
              <Clock3 size={17} />
              <div>
                <p>Даваа – Баасан</p>
                <strong>09:00 – 18:00</strong>
              </div>
            </div>

            <div className="footer-hours">
              <Clock3 size={17} />
              <div>
                <p>Бямба</p>
                <strong>10:00 – 16:00</strong>
              </div>
            </div>

            <p className="footer-closed">Ням: Амарна</p>
          </div>

        </div>

        <div className="footer-bottom">
          <p>© {new Date().getFullYear()} Од Авто Засвар. Бүх эрх хуулиар хамгаалагдсан.</p>

          <Link to="/" className="footer-home-link">
            Нүүр хуудас
            <ArrowUpRight size={16} />
          </Link>
        </div>

      </div>
    </footer>
  );
}

export default Footer;
