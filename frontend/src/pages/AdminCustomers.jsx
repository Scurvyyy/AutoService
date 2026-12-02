
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import Navbar from "../components/Navbar";
import "../styles/adminCustomers.css";

function AdminCustomers() {
    const navigate = useNavigate();

    const [customers, setCustomers] = useState([]);
    const [search, setSearch] = useState("");
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    useEffect(() => {
        const loadCustomers = async () => {
            try {
                const response = await fetch(
                    "http://localhost:8080/api/customers",
                    {
                        credentials: "include"
                    }
                );

                if (!response.ok) {
                    throw new Error(`HTTP ${response.status}`);
                }

                const data = await response.json();

                if (!Array.isArray(data)) {
                    throw new Error("Invalid customer data");
                }

                setCustomers(data);

            } catch (error) {
                console.error("Customers error:", error);
                setError("Харилцагчдын мэдээлэл ачаалахад алдаа гарлаа.");
            } finally {
                setLoading(false);
            }
        };

        loadCustomers();
    }, []);

    const filteredCustomers = customers.filter(customer => {
        const keyword = search.toLowerCase().trim();

        return (
            (customer.name || "").toLowerCase().includes(keyword) ||
            (customer.phone || "").includes(keyword) ||
            (customer.email || "").toLowerCase().includes(keyword)
        );
    });

    return (
        <div>
            <Navbar />

            <div className="customers-page">

                <div className="customers-header">
                    <div>
                        <h1>Харилцагчид</h1>
                        <p>Бүртгэлтэй хэрэглэгчдийн мэдээлэл</p>
                    </div>

                    <button className="customers-back" onClick={() => navigate("/admin")}>
                        Dashboard
                    </button>
                </div>

                <div className="customers-panel">

                    <div className="customers-toolbar">
                        <div>
                            <h2>Харилцагчдын жагсаалт</h2>
                            <p>Нийт: {customers.length}</p>
                        </div>

                        <input
                            type="search"
                            placeholder="Нэр, утас, имэйлээр хайх..."
                            value={search}
                            onChange={e => setSearch(e.target.value)}
                        />
                    </div>

                    {loading ? (<p className="customers-message">
                            Мэдээлэл ачаалж байна...</p> ) : error ? (
                        <p className="customers-error">{error}</p>
                    ) : (
                        <div className="customers-table-wrapper">
                            <table className="customers-table">
                                <thead>
                                    <tr>
                                        <th>ID</th>
                                        <th>Нэр</th>
                                        <th>Утас</th>
                                        <th>И-мэйл</th>
                                        <th>Ноймор</th>
                                    </tr>
                                </thead>

                                <tbody>
                                    {filteredCustomers.length === 0 ? (
                                        <tr>
                                            <td colSpan="4" className="customers-empty">
                                                Харилцагч олдсонгүй.
                                            </td>
                                        </tr>
                                    ) : (
                                        filteredCustomers.map(customer => (
                                            <tr key={customer.id}>
                                                <td>#{customer.id}</td>
                                                <td className="customer-name">
                                                    {customer.name}
                                                </td>
                                                <td>{customer.phone}</td>
                                                <td>{customer.email || "—"}</td>
                                            </tr>
                                        ))
                                    )}
                                </tbody>
                            </table>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
}

export default AdminCustomers;
