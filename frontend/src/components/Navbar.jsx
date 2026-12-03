
import "../styles/navbar.css";
import { Link, NavLink } from "react-router-dom";

function Navbar() {
  let customer = null;

  try {
    customer = JSON.parse(localStorage.getItem("customer"));
  } catch {
    customer = null;
  }

  return (
    <nav className="navbar">
      <Link to="/" className="logo">
        Од Авто Засвар
      </Link>

      <div className="nav-links">
        <NavLink to="/" end>
          Нүүр
        </NavLink>

        <NavLink to="/services">
          Үйлчилгээ
        </NavLink>

        <NavLink to="/parts">
          Сэлбэг
        </NavLink>

        <NavLink to="/bookings">
          Цаг захиалах
        </NavLink>

        {customer ? (
          <NavLink to="/profile" className="profile-link">
            <div className="avatar">
              {customer.name?.charAt(0)?.toUpperCase() || "U"}
            </div>

            <span>{customer.name}</span>
          </NavLink>
        ) : (
          <Link to="/login" className="login-btn">
            Нэвтрэх
          </Link>
        )}
      </div>
    </nav>
  );
}

export default Navbar;
