
import { useEffect, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import {
    UserRound, Phone, Mail, CalendarDays, Clock3,
    Wrench, ArrowLeft, LogOut, Plus, CheckCircle2,
    CalendarX, UserCog ,Star, ShieldCheck
} from "lucide-react";
import "../styles/Profile.css";

const API = "http://localhost:8080";

function Profile() {
    const navigate = useNavigate();
    const location = useLocation();

    const [customer] = useState(() => {
        try {
            return JSON.parse(localStorage.getItem("customer") || "null") || {};
        } catch {
            return {};
        }
    });

    const [bookings, setBookings] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [cancellingId, setCancellingId] = useState(null);
    const [loggingOut, setLoggingOut] = useState(false);
    const [reviewedIds, setReviewedIds] = useState([]);
    const [reviewingId, setReviewingId] = useState(null);
    const [rating, setRating] = useState(0);
    const [reviewComment, setReviewComment] = useState("");
    const [submittingReview, setSubmittingReview] = useState(false);


    useEffect(() => {
        const controller = new AbortController();

        async function loadReviewedBookings() {
            try {
                const response = await fetch(`${API}/api/reviews/my`, {
                    credentials: "include",
                    signal: controller.signal
                });

                if (!response.ok) throw new Error(`HTTP ${response.status}`);

                const data = await response.json();
                if (!controller.signal.aborted) {
                    setReviewedIds(Array.isArray(data) ? data : []);
                }
            } catch (err) {
                if (err.name !== "AbortError") {
                    console.error("Review history error:", err);
                    setError("Үнэлгээний мэдээллийг ачаалж чадсангүй.");
                }
            }
        }

        async function loadBookings() {
            try {
                const response = await fetch(`${API}/api/bookings/my`, {
                    credentials: "include",
                    signal: controller.signal
                });

                if (!response.ok) throw new Error("Захиалгын түүхийг ачаалж чадсангүй.");

                const data = await response.json();
                if (!controller.signal.aborted) {
                    setBookings(Array.isArray(data) ? data : []);
                }
            } catch (err) {
                if (err.name !== "AbortError") setError(err.message);
            } finally {
                if (!controller.signal.aborted) setLoading(false);
            }
        }

        loadBookings();
        return () => controller.abort();
    }, []);

    const handleLogout = async () => {
        if (loggingOut) return;
        setLoggingOut(true);

        try {
            const response = await fetch(`${API}/api/customers/logout`, {
                method: "POST",
                credentials: "include"
            });

            if (!response.ok) throw new Error(`Logout failed: ${response.status}`);

            localStorage.removeItem("customer");
            navigate("/login", { replace: true });
        } catch (err) {
            console.error(err);
            setError("Системээс гарахад алдаа гарлаа.");
            setLoggingOut(false);
        }
    };

    const handleCancel = async (id) => {
        if (!window.confirm("Та энэ захиалгыг цуцлахдаа итгэлтэй байна уу?")) return;

        setCancellingId(id);
        setError("");

        try {
            const response = await fetch(`${API}/api/bookings/${id}/cancel`, {
                method: "POST",
                credentials: "include"
            });

            if (!response.ok) throw new Error(`Cancel failed: ${response.status}`);

            const updatedBooking = await response.json();

            setBookings(prev => prev.map(booking =>
                booking.id === id ? updatedBooking : booking
            ));
        } catch (err) {
            console.error(err);
            setError("Захиалга цуцлахад алдаа гарлаа.");
        } finally {
            setCancellingId(null);
        }
    };


    const handleReviewSubmit = async (bookingId) => {
        if (rating < 1 || rating > 5 || submittingReview) return;

        setSubmittingReview(true);
        setError("");

        try {
            const response = await fetch(`${API}/api/reviews`, {
                method: "POST",
                credentials: "include",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    bookingId,
                    rating,
                    comment: reviewComment.trim()
                })
            });

            if (!response.ok) {
                if (response.status === 409) {
                    setReviewedIds(prev => [...new Set([...prev, bookingId])]);
                    setReviewingId(null);
                    throw new Error("Энэ захиалгад аль хэдийн үнэлгээ өгсөн байна.");
                }
                throw new Error(`Үнэлгээ илгээхэд алдаа гарлаа. HTTP ${response.status}`);
            }

            setReviewedIds(prev => [...new Set([...prev, bookingId])]);
            setReviewingId(null);
            setRating(0);
            setReviewComment("");

        } catch (err) {
            console.error(err);
            setError(err.message);
        } finally {
            setSubmittingReview(false);
        }
    };


    const statusLabels = {
        Pending: "Хүлээгдэж байна",
        Assigned: "Засварчин хуваарилагдсан",
        "In Progress": "Засвар хийгдэж байна",
        Completed: "Дууссан",
        Cancelled: "Цуцлагдсан"
    };

    const customerName = customer.name || customer.customerName || "Хэрэглэгч";

    return (
        <main className="profile-page">
            <div className="profile-wrapper">

                <div className="profile-header">
                    <div className="profile-avatar">
                        {customerName.charAt(0).toUpperCase()}
                    </div>

                    <div className="profile-welcome">
                        <span className="profile-eyebrow">МИНИЙ БҮРТГЭЛ</span>
                        <h1>Сайн байна уу, <span>{customerName}</span></h1>
                        <p>Өөрийн мэдээлэл болон захиалгын түүхээ харах боломжтой.</p>
                    </div>
                </div>

                {location.state?.success && (
                    <div className="profile-success" role="status">
                        <CheckCircle2 size={20} />
                        Захиалга амжилттай бүртгэгдлээ.
                    </div>
                )}

                {error && <div className="profile-error" role="alert">{error}</div>}

                <div className="profile-card">
                    <div className="profile-section-heading">
                        <div className="profile-section-icon"><UserRound size={21} /></div>
                        <div>
                            <h2>Хувийн мэдээлэл</h2>
                            <p>Таны бүртгэлтэй мэдээлэл</p>
                        </div>
                    </div>

                    <div className="profile-details">
                        <div className="profile-detail">
                            <UserRound size={19} />
                            <div>
                                <span>Нэр</span>
                                <strong>{customerName}</strong>
                            </div>
                        </div>

                        <div className="profile-detail">
                            <Phone size={19} />
                            <div>
                                <span>Утасны дугаар</span>
                                <strong>{customer.phone || "Мэдээлэл байхгүй"}</strong>
                            </div>
                        </div>

                        <div className="profile-detail">
                            <Mail size={19} />
                            <div>
                                <span>И-мэйл хаяг</span>
                                <strong>{customer.email || "Мэдээлэл байхгүй"}</strong>
                            </div>
                        </div>
                    </div>

                    <div className="profile-actions">
                        <button className="profile-btn-primary" onClick={() => navigate("/bookings")}>
                            <Plus size={18} /> Цаг захиалах
                        </button>

                        <button className="profile-btn-secondary" onClick={() => navigate("/")}>
                            <ArrowLeft size={17} /> Нүүр хуудас
                        </button>

                        <button className="profile-btn-logout" onClick={handleLogout} disabled={loggingOut}>
                            <LogOut size={17} /> {loggingOut ? "Гарч байна..." : "Гарах"}
                        </button>
                    </div>
                </div>

                <div className="profile-card">
                    <div className="profile-history-heading">
                        <div className="profile-section-heading">
                            <div className="profile-section-icon"><CalendarDays size={21} /></div>
                            <div>
                                <h2>Цаг захиалгын түүх</h2>
                                <p>Таны өмнөх болон одоогийн захиалгууд</p>
                            </div>
                        </div>
                        <span className="profile-count">{bookings.length} захиалга</span>
                    </div>

                    <div className="profile-bookings-container">
                        {loading ? (
                            <div className="profile-empty">Захиалгын мэдээлэл ачаалж байна...</div>
                        ) : bookings.length === 0 ? (
                            <div className="profile-empty">
                                <CalendarX size={35} />
                                <h3>Захиалга байхгүй байна</h3>
                                <p>Та анхны засвар үйлчилгээний цагаа захиалаарай.</p>
                                <button className="profile-btn-primary" onClick={() => navigate("/bookings")}>
                                    Цаг захиалах
                                </button>
                            </div>
                        ) : (
                            bookings.map(booking => (
                                <div key={booking.id} className="profile-booking-card">
                                    <div className="profile-booking-top">
                                        <div className="profile-booking-service">
                                            <div className="profile-service-icon"><Wrench size={20} /></div>
                                            <div>
                                                <span>ЗАХИАЛГА #{booking.id}</span>
                                                <h3>{booking.serviceName}</h3>
                                            </div>
                                        </div>

                                        <span className={`profile-booking-status status-${(booking.status || "").toLowerCase().replace(/\s+/g, "-")}`}>
                                            {statusLabels[booking.status] || booking.status || "Тодорхойгүй"}
                                        </span>
                                    </div>

                                    <div className="profile-booking-info">
                                        <span><CalendarDays size={17} /> {booking.bookingDate || "Огноо байхгүй"}</span>
                                        <span><Clock3 size={17} /> {booking.bookingTime ? booking.bookingTime.slice(0, 5) : "Цаг сонгоогүй"}</span>
                                        {booking.mechanic && (
                                            <span><UserCog size={17} /> {booking.mechanic}</span>
                                        )}
                                    </div>

                                    {booking.status === "Pending" && (
                                        <div className="profile-booking-actions">
                                            <button className="profile-cancel-btn" onClick={() => handleCancel(booking.id)} disabled={cancellingId === booking.id}>
                                                {cancellingId === booking.id ? "Цуцалж байна..." : "Захиалга цуцлах"}
                                            </button>
                                        </div>
                                    )}


                                    {booking.status === "Completed" && booking.mechanic && (
                                        <div className="profile-review-section">

                                            {reviewedIds.includes(booking.id) ? (
                                                <div className="profile-reviewed">
                                                    <CheckCircle2 size={18} />
                                                    Үнэлгээ өгсөн
                                                </div>
                                            ) : reviewingId === booking.id ? (
                                                <div className="profile-review-form">
                                                    <div className="profile-review-title">
                                                        <ShieldCheck size={20} />
                                                        <strong>Нууцлалтай үнэлгээ</strong>
                                                    </div>

                                                    <p>Засварчин {booking.mechanic}-ийн үйлчилгээг үнэлнэ үү.</p>
                                                    <p className="profile-review-privacy">
                                                        Таны нэр, утас болон захиалгын дугаар үнэлгээний дэлгэцэд харагдахгүй.
                                                    </p>

                                                    <div className="profile-review-stars">
                                                        {[1, 2, 3, 4, 5].map(star => (
                                                            <button key={star} type="button" className={star <= rating ? "active" : ""} onClick={() => setRating(star)} aria-label={`${star} од`}>
                                                                <Star size={27} fill={star <= rating ? "currentColor" : "none"} />
                                                            </button>
                                                        ))}
                                                    </div>

                                                    <textarea value={reviewComment} maxLength={2000} onChange={(e) => setReviewComment(e.target.value)} placeholder="Сэтгэгдэл бичих (заавал биш)" rows={3} />

                                                    <div className="profile-review-actions">
                                                        <button className="profile-review-submit" disabled={rating === 0 || submittingReview} onClick={() => handleReviewSubmit(booking.id)}>
                                                            {submittingReview ? "Илгээж байна..." : "Үнэлгээ илгээх"}
                                                        </button>

                                                        <button className="profile-review-close" onClick={() => setReviewingId(null)} disabled={submittingReview}>Болих</button>
                                                    </div>
                                                </div>
                                            ) : (
                                                <button className="profile-review-open" onClick={() => {
                                                    setReviewingId(booking.id);
                                                    setRating(0);
                                                    setReviewComment("");
                                                }}>
                                                    <Star size={17} /> Засварчныг үнэлэх
                                                </button>
                                            )}

                                        </div>
                                    )}

                                </div>
                            ))
                        )}
                    </div>
                </div>

            </div>
        </main>
    );
}

export default Profile;
