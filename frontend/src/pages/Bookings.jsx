
import { useEffect, useState } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import { CalendarDays, Wrench, ArrowLeft, CheckCircle2 } from "lucide-react";
import "../styles/booking.css";

const API = import.meta.env.VITE_API_URL || "http://localhost:8080";

function Booking() {
    const navigate = useNavigate();
    const location = useLocation();

    const [customer] = useState(() => {
        try {
            return JSON.parse(localStorage.getItem("customer"));
        } catch {
            return null;
        }
    });

    const [services, setServices] = useState([]);
    const [serviceName, setServiceName] = useState(location.state?.serviceName || "");
    const [bookingDate, setBookingDate] = useState("");
    const [customerName, setCustomerName] = useState(customer?.name || "");
    const [customerPhone, setCustomerPhone] = useState(customer?.phone || "");
    const [loading, setLoading] = useState(false);
    const [loadingServices, setLoadingServices] = useState(true);
    const [error, setError] = useState("");
    const [bookingTime, setBookingTime] = useState("");

    const today = new Date();
    const minDate = `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, "0")}-${String(today.getDate()).padStart(2, "0")}`;

    useEffect(() => {
        const controller = new AbortController();

        async function loadServices() {
            try {
                const response = await fetch(`${API}/api/services`, {
                    credentials: "include",
                    signal: controller.signal
                });

                if (!response.ok) throw new Error("Үйлчилгээний мэдээлэл авахад алдаа гарлаа.");

                const data = await response.json();
                setServices(Array.isArray(data) ? data : []);
            } catch (err) {
                if (err.name !== "AbortError") {
                    setError(err.message);
                }
            } finally {
                if (!controller.signal.aborted) setLoadingServices(false);
            }
        }

        loadServices();
        return () => controller.abort();
    }, []);

    const isBookingValid =
        customerName.trim() !== "" &&
        customerPhone.trim() !== "" &&
        serviceName !== "" &&
        bookingDate >= minDate &&
        bookingTime !== "" &&
        services.some(service => service.name === serviceName);

    const handleBooking = async (e) => {
        e.preventDefault();
        if (loading || !isBookingValid) return;

        setLoading(true);
        setError("");

        try {
            const response = await fetch(`${API}/api/bookings`, {
                method: "POST",
                credentials: "include",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    customerName: customerName.trim(),
                    customerPhone: customerPhone.trim(),
                    serviceName,
                    bookingDate,
                    bookingTime
                })
            });

            if (!response.ok) {
                if (response.status === 401 || response.status === 403) {
                    throw new Error("Нэвтрэх эрх хүчингүй болсон байна. Дахин нэвтэрнэ үү.");
                }
                throw new Error(`Захиалга үүсгэхэд алдаа гарлаа. HTTP ${response.status}`);
            }

            navigate("/profile", { state: { success: true } });
        } catch (err) {
            setError(err.message);
        } finally {
            setLoading(false);
        }
    };

    if (!customer) {
        return (
            <div className="booking-container">
                <div className="booking-card booking-auth">
                    <Wrench size={38} />
                    <h1>Нэвтрэх шаардлагатай</h1>
                    <p>Засвар үйлчилгээний цаг захиалахын тулд нэвтэрнэ үү.</p>
                    <button className="booking-btn" onClick={() => navigate("/login")}>Нэвтрэх</button>
                </div>
            </div>
        );
    }

    return (
        <main className="booking-container">
            <div className="booking-card">
                <div className="booking-heading">
                    <div className="booking-icon"><CalendarDays size={28} /></div>
                    <span className="booking-eyebrow">ОНЛАЙН ЗАХИАЛГА</span>
                    <h1>Засварын <span>цаг захиалах</span></h1>
                    <p>Мэдээллээ бөглөж, үйлчилгээгээ сонгон захиалгаа илгээнэ үү.</p>
                </div>

                {error && <div className="booking-error" role="alert">{error}</div>}

                <form onSubmit={handleBooking}>
                    <div className="booking-form-row">
                        <div className="booking-form-group">
                            <label htmlFor="booking-name">Таны нэр</label>
                            <input id="booking-name" type="text" value={customerName} onChange={(e) => setCustomerName(e.target.value)} required />
                        </div>

                        <div className="booking-form-group">
                            <label htmlFor="booking-phone">Утасны дугаар</label>
                            <input id="booking-phone" type="tel" value={customerPhone} onChange={(e) => setCustomerPhone(e.target.value)} required />
                        </div>
                    </div>

                    <div className="booking-form-group">
                        <label htmlFor="booking-service">Үйлчилгээ</label>
                        <select id="booking-service" value={serviceName} onChange={(e) => setServiceName(e.target.value)} disabled={loadingServices} required>
                            <option value="">{loadingServices ? "Ачаалж байна..." : "Үйлчилгээ сонгох"}</option>
                            {services.map(service => (
                                <option key={service.id} value={service.name}>{service.name}</option>
                            ))}
                        </select>
                    </div>

                    <div className="booking-form-group">
                        <label htmlFor="booking-date">Захиалгын өдөр</label>
                        <input id="booking-date" type="date" value={bookingDate} min={minDate} onChange={(e) => setBookingDate(e.target.value)} required />
                    </div>

                    <div className="booking-form-group">
                        <label htmlFor="booking-time">Захиалгын цаг</label>
                        <select id="booking-time" value={bookingTime} onChange={(e) => setBookingTime(e.target.value)} required>
                            <option value="">Цаг сонгох</option>
                            {["09:00", "10:00", "11:00", "12:00", "13:00", "14:00", "15:00", "16:00", "17:00"].map(time => (
                                <option key={time} value={time}>{time}</option>
                            ))}
                        </select>
                    </div>

                    <div className="booking-info">
                        <CheckCircle2 size={19} />
                        <p>Захиалга эхлээд <strong>Pending</strong> төлөвтэй бүртгэгдэнэ. Админ засварчин хуваарилсаны дараа төлөв шинэчлэгдэнэ.</p>
                    </div>
                    <button className="booking-btn" type="submit" disabled={!isBookingValid || loading || loadingServices}>
                        <CalendarDays size={19} />
                        {loading ? "Захиалж байна..." : "Захиалга илгээх"}
                    </button>

                    <button className="get-back" type="button" onClick={() => navigate(-1)}>
                        <ArrowLeft size={17} /> Буцах
                    </button>
                </form>
            </div>
        </main>
    );
}

export default Booking;
