
import { useNavigate } from "react-router-dom";
import "../styles/adminParts.css";
import { useState, useEffect, useMemo } from "react";

function AdminParts() {

    const [name, setName] = useState("");
    const [price, setPrice] = useState("");
    const [stock, setStock] = useState("");
    const [category, setCategory] = useState("");
    const [description, setDescription] = useState("");
    const [parts, setParts] = useState([]);
    const [image, setImage] = useState(null);
    const [editingId, setEditingId] = useState(null);
    const [existingImage, setExistingImage] = useState("");
    const [search, setSearch] = useState("");
    const [activeView, setActiveView] = useState("form");
    const navigate = useNavigate();
    
    const previewUrl = useMemo(() => {
    return image ? URL.createObjectURL(image) : "";
    }, [image]);

    useEffect(() => {
        return () => {
            if (previewUrl) URL.revokeObjectURL(previewUrl);
        };
    }, [previewUrl]);

    useEffect(() => {

    fetch("http://localhost:8080/api/parts")
        .then((response) => response.json())
        .then((data) => setParts(data));

    }, []);

    const handleSave = async () => {
            if (!name.trim() || price === "" || stock === "") {
            alert("Нэр, үнэ болон үлдэгдлийг заавал бөглөнө үү!");
            return;
        }

        if (!Number.isFinite(Number(price)) || Number(price) <= 0 ||
            !Number.isInteger(Number(stock)) || Number(stock) < 0
        ) {
            alert("Үнэ 0-ээс их, үлдэгдэл 0 эсвэл эерэг бүхэл тоо байх ёстой!");
            return;
        }
        try {
            let imageUrl = editingId ? existingImage : "";

            if (image) {
                const formData = new FormData();
                formData.append("file", image);

                const uploadResponse = await fetch(
                    "http://localhost:8080/api/parts/upload",
                    {
                        method: "POST",
                        credentials: "include",
                        body: formData
                    }
                );

                if (!uploadResponse.ok) {
                    throw new Error("Image upload failed");
                }

                imageUrl = await uploadResponse.text();
            }

            const response = await fetch(
                editingId
                    ? `http://localhost:8080/api/parts/${editingId}`
                    : "http://localhost:8080/api/parts",
                {
                    method: editingId ? "PUT" : "POST",
                    credentials: "include",
                    headers: {
                        "Content-Type": "application/json"
                    },
                    body: JSON.stringify({
                        name,
                        price: Number(price),
                        stock: Number(stock),
                        category,
                        description,
                        image: imageUrl
                    })
                }
                
            );

            if (!response.ok) {
                throw new Error("Failed to save part");
            }

            const data = await response.json();
            setParts(prev =>
            editingId ? prev.map(part => part.id === editingId ? data : part) : [...prev, data]
                
        );

            alert("Сэлбэг амжилттай нэмэгдлээ");

            setName("");
            setPrice("");
            setStock("");
            setCategory("");
            setDescription("");
            setImage(null);
            setEditingId(null);
            setExistingImage("");
            setActiveView("list");

        } catch (error) {
            console.error(error);
            alert("Сэлбэг нэмэхэд алдаа гарлаа");
        }
    };

        const handleDelete = async (id) => {
        if (!window.confirm("Энэ сэлбэгийг устгах уу?")) return;

        const response = await fetch(`http://localhost:8080/api/parts/${id}`,
            { method: "DELETE",credentials: "include" }
        );

        if (!response.ok) {
            alert("Сэлбэг устгахад алдаа гарлаа");
            return;
        }

        setParts(prev => prev.filter(part => part.id !== id));
        
    };

        const handleEdit = (part) => {
        setEditingId(part.id);
        setName(part.name ?? "");
        setPrice(part.price ?? "");
        setStock(part.stock ?? "");
        setCategory(part.category ?? "");
        setDescription(part.description ?? "");
        setExistingImage(part.image ?? "");
        setImage(null);
        setActiveView("form");
    };

        const handleSale = async (part) => {
        const input = prompt(`${part.name} — Борлуулах тоо ширхэг:`);

        if (input === null) return;

        const quantity = Number(input);

        if (!Number.isInteger(quantity) || quantity <= 0) {
            alert("Зөв тоо оруулна уу");
            return;
        }

        if (quantity > part.stock) {
            alert("Үлдэгдэл хүрэлцэхгүй байна");
            return;
        }

        try {
            const response = await fetch("http://localhost:8080/api/part-sales", {
                method: "POST",
                credentials: "include",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    partId: part.id,
                    quantity
                })
            });

            if (!response.ok) {
                throw new Error("Sale failed");
            }

            setParts(prev =>
                prev.map(item =>
                    item.id === part.id ? { ...item, stock: item.stock - quantity } : item
                )
            );

            alert("Борлуулалт амжилттай бүртгэгдлээ");
        } catch (error) {
            console.error(error);
            alert("Борлуулалт бүртгэхэд алдаа гарлаа");
        }
    };


    const filteredParts = parts.filter((part) => {
    const keyword = search.toLowerCase().trim();

        return (
            (part.name || "").toLowerCase().includes(keyword) ||
            (part.category || "").toLowerCase().includes(keyword) ||
            String(part.id).includes(keyword)
        );
    });

    
return (
    <div className="part-container">

        <div className="part-page-header">
            <h1>
                {activeView === "form"
                    ? editingId
                        ? "Сэлбэг засварлах"
                        : "Сэлбэг нэмэх"
                    : "Сэлбэгийн жагсаалт"}
            </h1>

            <div className="part-page-actions">
                <button
                    className={activeView === "form"
                        ? "part-list-jump"
                        : "part-dashboard-btn"}
                    onClick={() => setActiveView("form")}
                >
                    Сэлбэг нэмэх
                </button>

                <button
                    className={activeView === "list"
                        ? "part-list-jump"
                        : "part-dashboard-btn"}
                    onClick={() => setActiveView("list")}
                >
                    Сэлбэгийн жагсаалт
                </button>

                <button className="part-dashboard-btn" onClick={() => navigate("/admin")}
                >
                    Dashboard
                </button>
                
            </div>
        </div>

        {activeView === "form" && (
            <div className="part-form">
                <div className="part-form-grid">

                    <div className="part-field">
                        <label>Сэлбэгийн нэр</label>
                        <input
                            type="text"
                            placeholder="Нэр"
                            value={name}
                            onChange={(e) => setName(e.target.value)}
                        />
                    </div>

                    <div className="part-field">
                        <label>Үнэ (₮)</label>
                        <input
                            type="number"
                            placeholder="Үнэ"
                            min="0.01"
                            step="0.01"
                            value={price}
                            onChange={(e) => setPrice(e.target.value)}
                        />
                    </div>

                    <div className="part-field">
                        <label>Үлдэгдэл</label>
                        <input
                            type="number"
                            placeholder="Үлдэгдэл"
                            min="0"
                            step="1"
                            value={stock}
                            onChange={(e) => setStock(e.target.value)}
                        />
                    </div>

                    <div className="part-field">
                        <label>Ангилал</label>
                        <select
                            value={category}
                            onChange={(e) => setCategory(e.target.value)}
                        >
                            <option value="">Ангилал сонгох</option>
                            <option value="Engine">Engine</option>
                            <option value="Oil">Oil</option>
                            <option value="Brake">Brake</option>
                            <option value="Electrical">Electrical</option>
                        </select>
                    </div>

                    <div className="part-field full-width">
                        <label>Тайлбар</label>
                        <textarea
                            placeholder="Сэлбэгийн тайлбар"
                            value={description}
                            onChange={(e) => setDescription(e.target.value)}
                        />
                    </div>

                    <div className="part-field full-width">
                        <label>Сэлбэгийн зураг</label>
                        <input
                            type="file"
                            accept="image/png,image/jpeg,image/webp"
                            onChange={(e) =>
                                setImage(e.target.files[0] || null)}
                        />

                        {(previewUrl || existingImage) && (
                            <div className="part-image-preview">
                                <img
                                    src={
                                        previewUrl ||
                                        (existingImage.startsWith("http")
                                            ? existingImage
                                            : `http://localhost:8080${existingImage.startsWith("/") ? "" : "/"}${existingImage}`)
                                    }
                                    alt="Сэлбэгийн зураг"
                                />
                                <span>
                                    {image
                                        ? "Шинээр сонгосон зураг"
                                        : "Одоогийн зураг"}
                                </span>
                            </div>
                        )}
                    </div>
                </div>

                <div className="part-form-actions">
                    <button
                        className="part-save-btn"
                        onClick={handleSave}
                    >
                        {editingId ? "Шинэчлэх" : "Хадгалах"}
                    </button>
                </div>
            </div>
        )}

        {activeView === "list" && (
            <div className="part-list">
                <div className="part-list-header">
                    <div>
                        <h2>Сэлбэгийн жагсаалт</h2>
                        <p>Нийт {parts.length} сэлбэг бүртгэлтэй</p>
                    </div>

                    <div className="part-search">
                        <input
                            type="search"
                            placeholder="Сэлбэгийн нэр, ангилал, ID хайх..."
                            value={search}
                            onChange={(e) => setSearch(e.target.value)}
                        />
                    </div>
                </div>

                <div className="part-table-wrapper">
                    <table>
                        <thead>
                            <tr>
                                <th>ID</th>
                                <th>Зураг</th>
                                <th>Нэр</th>
                                <th>Үнэ</th>
                                <th>Үлдэгдэл</th>
                                <th>Ангилал</th>
                                <th>Үйлдэл</th>
                            </tr>
                        </thead>

                        <tbody>
                            {filteredParts.length === 0 ? (
                                <tr>
                                    <td colSpan={7} className="part-empty">
                                        Сэлбэг олдсонгүй.
                                    </td>
                                </tr>
                            ) : (
                                filteredParts.map((part) => (
                                    <tr key={part.id}>
                                        <td>{part.id}</td>

                                        <td>
                                            {part.image ? (
                                                <img
                                                    className="part-table-image"
                                                    src={
                                                        part.image.startsWith("http")
                                                            ? part.image
                                                            : `http://localhost:8080${part.image.startsWith("/") ? "" : "/"}${part.image}`
                                                    }
                                                    alt={part.name}
                                                />
                                            ) : (
                                                <span className="part-no-image">
                                                    Зураггүй
                                                </span>
                                            )}
                                        </td>

                                        <td className="part-name-cell">
                                            {part.name}
                                        </td>

                                        <td>
                                            {Number(part.price).toLocaleString()}₮
                                        </td>

                                        <td>
                                            <span
                                                className={`part-stock ${
                                                    part.stock === 0
                                                        ? "out"
                                                        : part.stock <= 5
                                                            ? "low"
                                                            : ""
                                                }`}
                                            >
                                                {part.stock === 0
                                                    ? "Дууссан"
                                                    : `${part.stock} ширхэг`}
                                            </span>
                                        </td>

                                        <td>
                                            <span className="part-category">
                                                {part.category || "—"}
                                            </span>
                                        </td>

                                        <td>
                                            <div className="part-action-buttons">
                                                <button
                                                    className="part-edit-btn"
                                                    onClick={() => handleEdit(part)}
                                                >
                                                    Засах
                                                </button>

                                                <button
                                                    className="part-delete-btn"
                                                    onClick={() => handleDelete(part.id)}
                                                >
                                                    Устгах
                                                </button>

                                                <button
                                                    className="part-sale-btn"
                                                    onClick={() => handleSale(part)}
                                                    disabled={part.stock === 0}
                                                >
                                                    Борлуулах
                                                </button>
                                            </div>
                                        </td>
                                    </tr>
                                ))
                            )}
                        </tbody>
                    </table>
                </div>
            </div>
        )}
    </div>
);
}

export default AdminParts;