
import { useEffect, useState } from "react";
import { Star, MessageSquare, RefreshCw } from "lucide-react";
import "../styles/mechanicReviewStats.css";

const API = "http://localhost:8080";

function MechanicReviewStats() {
    const [reviews, setReviews] = useState([]);
    const [bookings, setBookings] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [expanded, setExpanded] = useState(null);

    const loadData = async () => {
        setLoading(true);
        setError("");

        try {
            const [reviewResponse, bookingResponse] = await Promise.all([
                fetch(`${API}/api/reviews/admin`, { credentials: "include" }),
                fetch(`${API}/api/bookings`, { credentials: "include" })
            ]);

            if (!reviewResponse.ok || !bookingResponse.ok) {
                throw new Error("Засварчдын мэдээлэл ачаалж чадсангүй.");
            }

            const reviewData = await reviewResponse.json();
            const bookingData = await bookingResponse.json();

            setReviews(Array.isArray(reviewData) ? reviewData : []);
            setBookings(Array.isArray(bookingData) ? bookingData : []);
        } catch (err) {
            setError(err.message);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        loadData();
    }, []);

    const mechanicNames = [...new Set([
        ...bookings.map(b => b.mechanic).filter(Boolean),
        ...reviews.map(r => r.mechanicName).filter(Boolean)
    ])].sort();

    const stats = mechanicNames.map(name => {
        const mechanicBookings = bookings.filter(b => b.mechanic === name);
        const review = reviews.find(r => r.mechanicName === name);

        return {
            name,
            assigned: mechanicBookings.length,
            completed: mechanicBookings.filter(b => b.status === "Completed").length,
            averageRating: review?.averageRating ?? 0,
            reviewCount: review?.reviewCount ?? 0,
            comments: review?.reviews ?? []
        };
    });

    return (
        <section className="mrs-section">
            <div className="mrs-heading">
                <div>
                    <h2>Засварчдын үнэлгээ</h2>
                    <p>Засварчдын ажлын гүйцэтгэл болон хэрэглэгчийн нэргүй сэтгэгдэл</p>
                </div>
                <button className="mrs-refresh" onClick={loadData} disabled={loading}>
                    <RefreshCw size={17} /> Шинэчлэх
                </button>
            </div>

            {error && <p className="mrs-error">{error}</p>}

            {loading ? (
                <p className="mrs-empty">Мэдээлэл ачаалж байна...</p>
            ) : stats.length === 0 ? (
                <p className="mrs-empty">Засварчдын гүйцэтгэлийн мэдээлэл байхгүй байна.</p>
            ) : (
                <div className="mrs-table-wrap">
                    <table className="mrs-table">
                        <thead>
                            <tr>
                                <th>Засварчин</th>
                                <th>Хуваарилсан</th>
                                <th>Дууссан</th>
                                <th>Дундаж үнэлгээ</th>
                                <th>Үнэлгээний тоо</th>
                                <th>Сэтгэгдэл</th>
                            </tr>
                        </thead>
                        <tbody>
                            {stats.map(mechanic => (
                                <tr key={mechanic.name}>
                                    <td className="mrs-name">{mechanic.name}</td>
                                    <td>{mechanic.assigned}</td>
                                    <td>{mechanic.completed}</td>
                                    <td>
                                        {mechanic.reviewCount > 0 ? (
                                            <span className="mrs-rating">
                                                <Star size={16} fill="currentColor" />
                                                {mechanic.averageRating.toFixed(1)} / 5
                                            </span>
                                        ) : "—"}
                                    </td>
                                    <td>{mechanic.reviewCount}</td>
                                    <td>
                                        <button className="mrs-view" disabled={mechanic.reviewCount === 0} onClick={() => setExpanded(expanded === mechanic.name ? null : mechanic.name)}>
                                            <MessageSquare size={16} />
                                            {expanded === mechanic.name ? "Хаах" : "Харах"}
                                        </button>

                                        {expanded === mechanic.name && (
                                            <div className="mrs-comments">
                                                <h4>Нэргүй сэтгэгдлүүд</h4>
                                                {mechanic.comments.map((review, index) => (
                                                    <div className="mrs-comment" key={index}>
                                                        <span className="mrs-comment-stars">{"★".repeat(review.rating)}{"☆".repeat(5 - review.rating)}</span>
                                                        <p>{review.comment || "Сэтгэгдэл үлдээгээгүй"}</p>
                                                    </div>
                                                ))}
                                            </div>
                                        )}
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            )}
        </section>
    );
}

export default MechanicReviewStats;
