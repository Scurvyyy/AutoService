import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import "../styles/Profile.css";

function Profile() {
    const [bookings, setBookings] = useState([]);
    const navigate = useNavigate();

    const handleLogout = async () => {
        try {
            const response = await fetch("http://localhost:8080/api/customers/logout",
                {
                    method: "POST",
                    credentials: "include"
                }
            );

            if (!response.ok) { throw new Error(`Logout failed: ${response.status}`); }

            localStorage.removeItem("customer");
            navigate("/login", { replace: true });

        } catch (error) {
            console.error("Logout error:", error);
            alert("Системээс гарахад алдаа гарлаа.");
        }
    };

    const customer = JSON.parse(
        localStorage.getItem("customer") || "null"
    ) || {};

    useEffect(() => {fetch("http://localhost:8080/api/bookings/my", {credentials: "include"})
            .then(response => { if (!response.ok) { throw new Error(`HTTP ${response.status}`);
                }
                return response.json();
            })
            .then(data => {
                setBookings(Array.isArray(data) ? data : []);
            })
            .catch(error => console.error(error));
    }, []);


    const handleCancel = async (id) => {
        try {
            const response = await fetch(
                `http://localhost:8080/api/bookings/${id}/cancel`,
                {
                    method: "POST",
                    credentials: "include"
                }
            );

            if (!response.ok) {
                throw new Error(`Cancel failed: ${response.status}`);
            }

            const updatedBooking = await response.json();

            setBookings(prev =>
                prev.map(booking =>
                    booking.id === id ? updatedBooking : booking
                )
            );

        } catch (error) {
            console.error(error);
            alert("Захиалга цуцлахад алдаа гарлаа.");
        }
    };

    return (
        <div >   

           <div className="profile-header">

                <div className="profile-avatar">
                    {(customer?.name || customer?.customerName || "?").charAt(0).toUpperCase()}
                </div>

                <div>

                    <h1>
                        Сайн байна уу, {customer?.name || customer?.customerName || "Хэрэглэгч"}
                    </h1>

                    <p>
                        Миний бүртгэл
                    </p>

                </div>

            </div>

            <hr />

            <div className="profile-container">

            <div className="profile-card">

                <h2 className="profile-title">
                    Хувийн мэдээлэл
                </h2>

                <p>
                    <b>Нэр:</b> {customer?.name || customer?.customerName || "Мэдээлэл байхгүй"}
                </p>

                <p>
                    <b>Утас:</b> {customer.phone}
                </p>

                <p>
                    <b>И-мэйл:</b> {customer.email}
                </p>

                <div className="profile-actions">

                    
                    <button onClick={() => navigate("/")}>
                        Нүүр хуудас
                    </button>

                    <button>
                        Мэдээлэл засах
                    </button>

                    
                    <button
                        onClick={() => navigate("/bookings")}
                    >
                        Цаг захиалах
                    </button>


                    <button
                        onClick={handleLogout}
                    >
                        Гарах
                    </button>

                    

            </div>


        <h2>
            Цаг захиалгын түүх ({bookings.length})
        </h2>

        <div className="bookings-container">

            {bookings.length === 0 ? (

                <p>
                    Захиалга байхгүй байна.
                </p>

            ) : (

                bookings.map((booking) => (

                    <div
                        key={booking.id}
                        className="booking-card"
                    >

                        <h3>
                            {booking.serviceName}
                        </h3>

                        <p>
                            Огноо:
                            {booking.bookingDate}
                        </p>

                        {booking.mechanic && (

                            <p>
                                 Засварчин:
                                {booking.mechanic}
                            </p>

                        )}

                       <p className={`booking-status ${(booking.status || "").toLowerCase().replace(/\s+/g, "-")}`}>
                            Төлөв: {
                                booking.status === "Cancelled" ? "Цуцлагдсан"
                                    : booking.status === "Pending" ? "Хүлээгдэж байна"
                                    : booking.status === "Assigned" ? "Засварчин хуваарилагдсан"
                                    : booking.status === "In Progress" ? "Засвар хийгдэж байна"
                                    : booking.status === "Completed"? "Дууссан"
                                    : booking.status
                            }
                        </p>


                        {
                            booking.status === "Pending" && (

                                <button
                                    onClick={() =>
                                        handleCancel(booking.id)
                                    }
                                >
                                    Цуцлах
                                </button>

                            )
                        }

                    </div>

                ))

            )}

        </div>

    </div>

</div>


            
        </div>
    );
}

export default Profile;