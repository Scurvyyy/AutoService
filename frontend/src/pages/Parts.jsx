
import { useState, useEffect } from "react";
import Navbar from "../components/Navbar";
import "../styles/parts.css";

const categories = [
    { value: "", label: "Бүх сэлбэг" },
    { value: "Engine", label: "Хөдөлгүүр" },
    { value: "Oil", label: "Тос" },
    { value: "Brake", label: "Тоормос" },
    { value: "Electrical", label: "Цахилгаан" }
];

function Parts() {
    const [parts, setParts] = useState([]);
    const [search, setSearch] = useState("");
    const [category, setCategory] = useState("");
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    useEffect(() => {
        fetch("http://localhost:8080/api/parts")
            .then(response => {
                if (!response.ok) {
                    throw new Error(`HTTP ${response.status}`);
                }
                return response.json();
            })
            .then(data => {
                setParts(Array.isArray(data) ? data : []);
            })
            .catch(error => {
                console.error("Parts error:", error);
                setError("Сэлбэгийн мэдээлэл ачаалж чадсангүй.");
            })
            .finally(() => setLoading(false));
    }, []);

    const filteredParts = parts.filter(part =>
        (part.name || "")
            .toLowerCase()
            .includes(search.toLowerCase().trim()) &&
        (category === "" || part.category === category)
    );

    const getImageUrl = (image) => {
        if (!image) return "";

        return image.startsWith("http")
            ? image
            : `http://localhost:8080${image.startsWith("/") ? "" : "/"}${image}`;
    };

    return (
        <div>
            <Navbar />

            <div className="parts-page">

                <div className="parts-intro">
                    <span className="parts-eyebrow">
                        AUTO SERVICE · PARTS
                    </span>

                    <h1>Автомашины сэлбэг</h1>
                    <p>
                        Манай засварын газрын сэлбэгийн
                        мэдээлэл, үнэ болон үлдэгдлийг харах боломжтой.
                    </p>
                </div>

                <div className="parts-layout">

                    <aside className="parts-sidebar">
                        <h3>Ангилал</h3>

                        <div className="parts-category-list">
                            {categories.map(item => (
                                <button
                                    key={item.value}
                                    className={
                                        category === item.value
                                            ? "active"
                                            : ""
                                    }
                                    onClick={() => setCategory(item.value)}
                                >
                                    <span>{item.label}</span>

                                    {category === item.value && (
                                        <span className="category-check">
                                            ✓
                                        </span>
                                    )}
                                </button>
                            ))}
                        </div>
                    </aside>

                    <main className="parts-content">

                        <div className="parts-toolbar">
                            <div>
                                <h2>Сэлбэгийн жагсаалт</h2>
                                <p>
                                    {filteredParts.length} сэлбэг олдлоо
                                </p>
                            </div>

                            <div className="parts-search">
                                <span>⌕</span>
                                <input
                                    type="search"
                                    placeholder="Сэлбэг хайх..."
                                    value={search}
                                    onChange={e => setSearch(e.target.value)}
                                />
                            </div>
                        </div>

                        {loading ? (
                            <div className="parts-message">
                                Сэлбэгийн мэдээлэл ачаалж байна...
                            </div>
                        ) : error ? (
                            <div className="parts-message parts-error">
                                {error}
                            </div>
                        ) : filteredParts.length === 0 ? (
                            <div className="parts-message">
                                <h3>Сэлбэг олдсонгүй</h3>
                                <p>
                                    Хайлтын үг эсвэл ангиллаа өөрчилнө үү.
                                </p>
                                <button
                                    onClick={() => {
                                        setSearch("");
                                        setCategory("");
                                    }}
                                >
                                    Шүүлтүүр цэвэрлэх
                                </button>
                            </div>
                        ) : (
                            <div className="parts-grid">
                                {filteredParts.map(part => (
                                    <article
                                        className="part-card"
                                        key={part.id}
                                    >
                                        <div className="part-image-box">
                                            {part.image ? (
                                                <img
                                                    src={getImageUrl(part.image)}
                                                    alt={part.name}
                                                    className="part-image"
                                                    loading="lazy"
                                                />
                                            ) : (
                                                <div className="part-image-empty">
                                                    <span>⚙</span>
                                                    <p>Зураг байхгүй</p>
                                                </div>
                                            )}

                                            <span
                                                className={`part-availability ${
                                                    Number(part.stock) > 0
                                                        ? "available"
                                                        : "unavailable"
                                                }`}
                                            >
                                                {Number(part.stock) > 0
                                                    ? "Бэлэн байгаа"
                                                    : "Дууссан"}
                                            </span>
                                        </div>

                                        <div className="part-card-content">
                                            <span className="part-card-category">
                                                {categories.find(
                                                    item =>
                                                        item.value === part.category
                                                )?.label || part.category || "Сэлбэг"}
                                            </span>

                                            <h3>{part.name}</h3>

                                            {part.description && (
                                                <p className="part-description">
                                                    {part.description}
                                                </p>
                                            )}

                                            <div className="part-card-footer">
                                                <strong className="part-price">
                                                    {Number(part.price || 0)
                                                        .toLocaleString("mn-MN")}₮
                                                </strong>

                                                <span className="part-stock-text">
                                                    Үлдэгдэл: {part.stock}
                                                </span>
                                            </div>
                                        </div>
                                    </article>
                                ))}
                            </div>
                        )}
                    </main>
                </div>
            </div>
        </div>
    );
}

export default Parts;
