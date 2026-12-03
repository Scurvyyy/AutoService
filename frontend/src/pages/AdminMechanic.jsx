import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import MechanicReviewStats from "../components/MechanicReviewStats";
import "../styles/AdminMechanics.css";

function AdminMechanics() {

    const [mechanics, setMechanics] = useState([]);

    const [name, setName] = useState("");
    const [phone, setPhone] = useState("");
    const [address, setAddress] = useState("");
    const [major, setMajor] = useState("");
    const [bookings, setBookings] = useState([]);
    const navigate = useNavigate();

    const [editingId, setEditingId] = useState(null);
    const [editForm, setEditForm] = useState({ name: "", phone: "", address: "", major: "" });


    useEffect(() => {

        fetch("http://localhost:8080/api/mechanics")
            .then((response) => response.json())
            .then((data) =>
                setMechanics(data)
            );


        fetch("http://localhost:8080/api/bookings", {credentials: "include"})
            .then(response => {
                if (!response.ok) {
                    throw new Error(`Bookings HTTP ${response.status}`);
                }
                return response.json();
            })
            .then(data => {
                setBookings(Array.isArray(data) ? data : []);
            })
            .catch(error => console.error("Rankings error:", error));


    }, []);

        const handleSave = async () => {
        const cleanName = name.trim();
        const cleanPhone = phone.trim();
        const cleanAddress = address.trim();
        const cleanMajor = major.trim();

        if (!cleanName || !cleanPhone || !cleanAddress || !cleanMajor) {
            alert("Бүх талбарыг бөглөнө үү!");
            return;
        }

        if (!/^\d{8}$/.test(cleanPhone)) {
            alert("Утасны дугаар 8 оронтой байх ёстой!");
            return;
        }

        try {
            const response = await fetch("http://localhost:8080/api/mechanics",
                {
                    method: "POST",
                    credentials: "include",
                    headers: {
                        "Content-Type": "application/json"
                    },
                    body: JSON.stringify({
                        name: cleanName,
                        phone: cleanPhone,
                        address: cleanAddress,
                        major: cleanMajor
                    })
                }
            );

            if (!response.ok) {
                throw new Error(`HTTP ${response.status}`);
            }

            const data = await response.json();

            setMechanics(prev => [...prev, data]);
            setName("");
            setPhone("");
            setAddress("");
            setMajor("");

            alert("Засварчин амжилттай нэмэгдлээ!");

        } catch (error) {
            console.error("Add mechanic error:", error);
            alert("Засварчин нэмэхэд алдаа гарлаа.");
        }
    };

        const handleDelete = async (id) => {

            if (!window.confirm(
                "Устгах уу ?"
            )){
                return
            }

            await fetch(`http://localhost:8080/api/mechanics/${id}`,
                {
                    method: "DELETE"
                }
            );

            setMechanics(mechanics.filter((mechanic) => mechanic.id !== id)
            );
        };

        const startEdit = (mechanic) => {
            setEditingId(mechanic.id);
            setEditForm({
                name: mechanic.name,
                phone: mechanic.phone,
                address: mechanic.address,
                major: mechanic.major
            });
        };

        const cancelEdit = () => {
            setEditingId(null);
            setEditForm({
                name: "",
                phone: "",
                address: "",
                major: ""
            });
        };

        const saveEdit = async (id) => {

            const response = await fetch(`http://localhost:8080/api/mechanics/${id}`,
                {
                    method: "PUT", headers: {
                        "Content-Type": "application/json"
                    },
                    body: JSON.stringify(editForm)
                }
            );

            const updatedMechanic = await response.json();
            setMechanics(mechanics.map((mechanic) => mechanic.id === id ? updatedMechanic : mechanic)
            );

            setEditingId(null);
        };

            const mechanicRanking = mechanics
            .map(mechanic => {
                const assignedBookings = bookings.filter(booking =>
                    booking.mechanic?.trim().toLowerCase() ===
                        mechanic.name?.trim().toLowerCase() &&
                    booking.status !== "Cancelled"
                );

                return {
                    ...mechanic,
                    assignedCount: assignedBookings.length,
                    completedCount: assignedBookings.filter(
                        booking => booking.status === "Completed"
                    ).length
                };
            })
            .sort((a, b) => b.assignedCount - a.assignedCount);
            


return (
    <div className="mechanics-page">
        <div className="mechanics-header">
            <div>
                <h1>Засварчдын удирдлага</h1>
                <p>Засварчдын бүртгэл болон ажлын үзүүлэлт</p>
            </div>

            <button className="mechanics-dashboard-btn" onClick={() => navigate("/admin")}>
                Dashboard
            </button>
        </div>

        <div className="mechanics-panel">
            <div className="mechanics-panel-header">
                <h2>Шинэ засварчин нэмэх</h2>
                <p>Засварчны мэдээллийг оруулна уу</p>
            </div>

            <div className="mechanics-form-grid">
                <div className="mechanics-field">
                    <label>Нэр</label>
                    <input placeholder="Засварчны нэр" value={name} onChange={(e) => setName(e.target.value)}/>
                </div>

                <div className="mechanics-field">
                    <label>Утас</label>
                    <input
                        placeholder="Утасны дугаар"
                        value={phone}
                        onChange={(e) => setPhone(e.target.value)}
                    />
                </div>

                <div className="mechanics-field">
                    <label>Хаяг</label>
                    <input
                        placeholder="Хаяг"
                        value={address}
                        onChange={(e) => setAddress(e.target.value)}
                    />
                </div>

                <div className="mechanics-field">
                    <label>Мэргэжил</label>
                    <input
                        placeholder="Жишээ: Хөдөлгүүрийн засварчин"
                        value={major}
                        onChange={(e) => setMajor(e.target.value)}
                    />
                </div>
            </div>

            <div className="mechanics-form-actions">
                <button
                    className="mechanics-save-btn"
                    onClick={handleSave}
                >
                    + Засварчин нэмэх
                </button>
            </div>
        </div>

        {/* MECHANICS LIST */}
        <div className="mechanics-panel">
            <div className="mechanics-panel-header">
                <h2>Засварчдын жагсаалт</h2>
                <p>Нийт {mechanics.length} засварчин бүртгэлтэй</p>
            </div>

            <div className="mechanics-table-wrapper">
                <table className="mechanics-table">
                    <thead>
                        <tr>
                            <th>Нэр</th>
                            <th>Утас</th>
                            <th>Хаяг</th>
                            <th>Мэргэжил</th>
                            <th>Үйлдэл</th>
                        </tr>
                    </thead>

                    <tbody>
                        {mechanics.length === 0 ? (
                            <tr>
                                <td colSpan={5} className="mechanics-empty">
                                    Засварчин бүртгэгдээгүй байна.
                                </td>
                            </tr>
                        ) : (
                            mechanics.map((mechanic) => (
                                <tr key={mechanic.id}>
                                    <td>
                                        {editingId === mechanic.id ? (
                                            <input
                                                value={editForm.name}
                                                onChange={(e) =>
                                                    setEditForm({
                                                        ...editForm,
                                                        name: e.target.value
                                                    })
                                                }
                                            />
                                        ) : (
                                            <strong>{mechanic.name}</strong>
                                        )}
                                    </td>

                                    <td>
                                        {editingId === mechanic.id ? (
                                            <input
                                                value={editForm.phone}
                                                onChange={(e) =>
                                                    setEditForm({
                                                        ...editForm,
                                                        phone: e.target.value
                                                    })
                                                }
                                            />
                                        ) : (
                                            mechanic.phone
                                        )}
                                    </td>

                                    <td>
                                        {editingId === mechanic.id ? (
                                            <input
                                                value={editForm.address}
                                                onChange={(e) =>
                                                    setEditForm({
                                                        ...editForm,
                                                        address: e.target.value
                                                    })
                                                }
                                            />
                                        ) : (
                                            mechanic.address
                                        )}
                                    </td>

                                    <td>
                                        {editingId === mechanic.id ? (
                                            <input
                                                value={editForm.major}
                                                onChange={(e) =>
                                                    setEditForm({
                                                        ...editForm,
                                                        major: e.target.value
                                                    })
                                                }
                                            />
                                        ) : (
                                            <span className="mechanics-major">
                                                {mechanic.major || "—"}
                                            </span>
                                        )}
                                    </td>

                                    <td>
                                        <div className="mechanics-actions">
                                            {editingId === mechanic.id ? (
                                                <>
                                                    <button
                                                        className="mechanics-save-btn"
                                                        onClick={() => saveEdit(mechanic.id)}
                                                    >
                                                        Хадгалах
                                                    </button>

                                                    <button
                                                        className="mechanics-neutral-btn"
                                                        onClick={cancelEdit}
                                                    >
                                                        Цуцлах
                                                    </button>
                                                </>
                                            ) : (
                                                <>
                                                    <button
                                                        className="mechanics-edit-btn"
                                                        onClick={() => startEdit(mechanic)}
                                                    >
                                                        Засах
                                                    </button>

                                                    <button
                                                        className="mechanics-delete-btn"
                                                        onClick={() => handleDelete(mechanic.id)}
                                                    >
                                                        Устгах
                                                    </button>
                                                </>
                                            )}
                                        </div>
                                    </td>
                                </tr>
                            ))
                        )}
                    </tbody>
                </table>
            </div>
        </div>
                    
        <div className="mechanics-ranking">
            <div className="mechanics-ranking-header">
                <h2>Засварчдын ажлын үзүүлэлт</h2>
                <p>Захиалгын хуваарилалт болон дуусгасан ажлууд</p>
            </div>

            {mechanicRanking.length === 0 ? (
                <p>Одоогоор засварчин байхгүй байна.</p>
            ) : (
                mechanicRanking.map((mechanic, index) => {
                    const maxCount = Math.max(1,...mechanicRanking.map(item => item.assignedCount));

                    return (
                        <div
                            className="mechanic-rank-row"
                            key={mechanic.id}
                        >
                            <span className="mechanic-rank-number">
                                #{index + 1}
                            </span>

                            <div className="mechanic-rank-details">
                                <strong>{mechanic.name}</strong>
                                <span>{mechanic.major}</span>
                            </div>

                            <div className="mechanic-rank-progress">
                                <div style={{ width: `${mechanic.assignedCount / maxCount * 100}%`
                                    }}
                                />
                            </div>

                            <div className="mechanic-rank-stats">
                                <strong>
                                    {mechanic.assignedCount} хуваарилалт
                                </strong>
                                <span>
                                    {mechanic.completedCount} дууссан
                                </span>
                            </div>

                            
                        </div>
                    );
                })
            )}
        </div>
        <MechanicReviewStats />
    </div>
);
}

export default AdminMechanics;