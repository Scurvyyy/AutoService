import Navbar from "../components/Navbar";
import "../styles/admin.css";
import { useNavigate } from "react-router-dom";
import { useState, useEffect } from "react";

function Admin() {
    const navigate = useNavigate();

    const [bookingCount, setBookingCount] = useState(0);
    const [partCount, setPartCount] = useState(0);
    const [mechanicCount, setMechanicCount] = useState(0);

    const [pendingCount, setPendingCount] = useState(0);
    const [assignedCount, setAssignedCount] = useState(0);
    const [completedCount, setCompletedCount] = useState(0);
    const [customerCount, setCustomerCount] = useState(0);
    const [serviceCount, setServiceCount] = useState(0);

    

    useEffect(() => {

            fetch("http://localhost:8080/api/bookings", {
            credentials: "include"
        })
            .then((response) => {
                if (!response.ok) {
                    throw new Error(`HTTP ${response.status}`);
                }
                return response.json();
            })
            .then((data) => {
                setBookingCount(data.length);

                setPendingCount(
                    data.filter(booking => booking.status === "Pending").length
                );

                setAssignedCount(
                    data.filter(booking => booking.status === "Assigned").length
                );

                setCompletedCount(
                    data.filter(booking => booking.status === "Completed").length
                );
            })
            .catch(error => {
                console.error("Bookings error:", error);
            });

        fetch("http://localhost:8080/api/parts")
                .then((response) => response.json())
                .then((data) =>
                    setPartCount(data.length)
                );

        fetch("http://localhost:8080/api/mechanics")
                .then((response) => response.json())
                .then((data) =>
                    setMechanicCount(data.length)
                );

        fetch("http://localhost:8080/api/customers", {
                credentials: "include"
            })
                .then(response => {
                    if (!response.ok) {
                        throw new Error(`Customers HTTP ${response.status}`);
                    }
                    return response.json();
                })
                .then(data => {
                    setCustomerCount(Array.isArray(data) ? data.length : 0);
                })
                .catch(error => {
                    console.error("Failed to load customers:", error);
                });


        fetch("http://localhost:8080/api/services", {
                credentials: "include"
            })
                .then(response => {
                    if (!response.ok) {
                        throw new Error(`Services HTTP ${response.status}`);
                    }
                    return response.json();
                })
                .then(data => {
                    setServiceCount(Array.isArray(data) ? data.length : 0);
                })
                .catch(error => {
                    console.error("Failed to load services:", error);
                });

    }, []);
        
        const handleLogout = async () => {
        try {
            const response = await fetch(
                "http://localhost:8080/api/admin/logout",
                {
                    method: "POST",
                    credentials: "include"
                }
            );

            if (!response.ok) {
                throw new Error("Logout failed");
            }

            sessionStorage.removeItem("admin");
            navigate("/adminLogin", { replace: true });
        } catch (error) {
            console.error(error);
            alert("Гарахад алдаа гарлаа");
        }
    };

    return (

        <div>

            <Navbar />
            <div className="dashboard-container">
                <h1>
                    Admin Dashboard
                </h1>
                <div className="admin-grid">
                    <div className="admin-card" onClick={() => navigate("/admin/adminBookings")}>
                        <h2> Захиалга</h2>
                        <h1>{bookingCount}</h1>
                        <p>
                            Захиалгууд удирдах
                        </p>
                    </div>

                    <div className="admin-card" onClick={() => navigate("/admin/parts")}>
                        <h2>Сэлбэг</h2>
                        <h1>{partCount}</h1>
                        <p>
                            Сэлбэг удирдах
                        </p>
                    </div>

                    <div className="admin-card" onClick={() => navigate("/admin/customers")}>
                        <h2>Харилцагчид</h2>
                        <h1>{customerCount}</h1>
                        <p>Харилцагчид удирдах</p>
                    </div>

                    <div className="admin-card" onClick={() => navigate("/admin/mechanic")}>
                        <h2>Засварчин</h2>
                        <h1>{mechanicCount}</h1>
                        
                    </div>

                     <div className="admin-card" onClick={() => navigate("/admin/services")}>
                        <h2>Үйлчилгээ</h2>
                        <h1>{serviceCount}</h1>
                        <p>Үйлчилгээ нэмэх, засах, устгах</p>
                    </div>

                    <div className="admin-card" onClick={() => navigate("/admin/reports")}>
                        <h2>Тайлан</h2>
                        <p>Тайлан, статистик харах</p>
                    </div>


                   
                </div>
                 <button className="logout-btn" onClick={handleLogout}>
                        Гарах
                    </button>

            </div>

        </div>

    );

}

export default Admin;