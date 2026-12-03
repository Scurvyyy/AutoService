
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  Plus,
  Pencil,
  Trash2,
  ArrowLeft,
  Wrench,
  X,
  Save,
  RefreshCw
} from "lucide-react";

import Navbar from "../components/Navbar";
import "../styles/adminServices.css";

const API = (
  import.meta.env.VITE_API_URL || "http://localhost:8080"
).replace(/\/$/, "");

const emptyForm = {
  name: "",
  description: "",
  price: "",
  imageUrl: ""
};

function AdminServices() {
  const navigate = useNavigate();

  const [services, setServices] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [deletingId, setDeletingId] = useState(null);

  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(emptyForm);

  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  const loadServices = async () => {
    setLoading(true);
    setError("");

    try {
      const response = await fetch(`${API}/api/services`, {
        credentials: "include"
      });

      if (!response.ok) {
        throw new Error("Үйлчилгээний мэдээлэл авахад алдаа гарлаа.");
      }

      const data = await response.json();

      if (!Array.isArray(data)) {
        throw new Error("Серверийн өгөгдөл буруу байна.");
      }

      setServices(data);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadServices();
  }, []);

  const formatPrice = (price) => {
    if (price == null) return "—";
    return `${Number(price).toLocaleString("en-US")} ₮`;
  };

  const getImageUrl = (url) => {
    if (!url) return null;
    if (/^https?:\/\//i.test(url)) return url;
    if (url.startsWith("data:") || url.startsWith("javascript:")) {
      return null;
    }

    return `${API}/${url.replace(/^\//, "")}`;
  };

  const openAddForm = () => {
    setEditingId(null);
    setForm({ ...emptyForm });
    setError("");
    setMessage("");
    setShowForm(true);
  };

  const openEditForm = (service) => {
    setEditingId(service.id);
    setForm({
      name: service.name || "",
      description: service.description || "",
      price: service.price ?? "",
      imageUrl: service.imageUrl || ""
    });

    setError("");
    setMessage("");
    setShowForm(true);
  };

  const closeForm = () => {
    if (saving) return;
    setShowForm(false);
    setEditingId(null);
    setForm({ ...emptyForm });
  };

  const handleChange = (event) => {
    const { name, value } = event.target;

    setForm((previous) => ({
      ...previous,
      [name]: value
    }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();

    if (saving) return;

    const name = form.name.trim();
    const price = Number(form.price);

    if (
      !name ||
      form.price === "" ||
      !Number.isFinite(price) ||
      price < 0
    ) {
      setError("Нэр болон зөв үнийг оруулна уу.");
      return;
    }

    setSaving(true);
    setError("");
    setMessage("");

    const isEditing = editingId !== null;

    const payload = {
      name,
      description: form.description.trim(),
      price,
      imageUrl: form.imageUrl.trim()
    };

    try {
      const url = isEditing
        ? `${API}/api/services/${editingId}`
        : `${API}/api/services`;

      const response = await fetch(url, {
        method: isEditing ? "PUT" : "POST",
        credentials: "include",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify(payload)
      });

      if (!response.ok) {
        if (response.status === 401 || response.status === 403) {
          throw new Error(
            "Админы эрх шаардлагатай. Дахин нэвтэрнэ үү."
          );
        }

        throw new Error(
          `Үйлчилгээг хадгалж чадсангүй. HTTP ${response.status}`
        );
      }

      closeFormAfterSave();
      await loadServices();

      setMessage(
        isEditing
          ? "Үйлчилгээ амжилттай шинэчлэгдлээ."
          : "Шинэ үйлчилгээ амжилттай нэмэгдлээ."
      );
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  };

  const closeFormAfterSave = () => {
    setShowForm(false);
    setEditingId(null);
    setForm({ ...emptyForm });
  };

  const handleDelete = async (service) => {
    if (deletingId !== null) return;

    const confirmed = window.confirm(
      `"${service.name}" үйлчилгээг устгах уу?`
    );

    if (!confirmed) return;

    setDeletingId(service.id);
    setError("");
    setMessage("");

    try {
      const response = await fetch(
        `${API}/api/services/${service.id}`,
        {
          method: "DELETE",
          credentials: "include"
        }
      );

      if (!response.ok) {
        if (response.status === 401 || response.status === 403) {
          throw new Error("Админы эрх шаардлагатай.");
        }

        throw new Error(
          `Устгахад алдаа гарлаа. HTTP ${response.status}`
        );
      }

      await loadServices();
      setMessage("Үйлчилгээ амжилттай устгагдлаа.");
    } catch (err) {
      setError(err.message);
    } finally {
      setDeletingId(null);
    }
  };

  return (
    <>
      <Navbar />

      <main className="admin-services-page">
        <div className="admin-services-container">

          <button
            className="as-back-btn"
            onClick={() => navigate("/admin")}
          >
            <ArrowLeft size={18} />
            Dashboard руу буцах
          </button>

          <div className="as-heading">
            <div>
              <span className="as-eyebrow">
                ADMIN MANAGEMENT
              </span>

              <h1>Үйлчилгээний удирдлага</h1>

              <p>
                Үйлчилгээ нэмэх, засварлах болон устгах.
              </p>
            </div>

            <button
              className="as-add-btn"
              onClick={openAddForm}
            >
              <Plus size={19} />
              Үйлчилгээ нэмэх
            </button>
          </div>

          <div className="as-summary">
            <div className="as-summary-icon">
              <Wrench size={26} />
            </div>

            <div>
              <span>Нийт үйлчилгээ</span>
              <strong>{services.length}</strong>
            </div>
          </div>

          {message && (
            <div className="as-message as-success" role="status">
              {message}
            </div>
          )}

          {error && (
            <div className="as-message as-error" role="alert">
              {error}
            </div>
          )}

          {showForm && (
            <div
              className="as-modal-overlay"
              onMouseDown={(event) => {
                if (event.target === event.currentTarget) {
                  closeForm();
                }
              }}
            >
              <div
                className="as-modal"
                role="dialog"
                aria-modal="true"
                aria-labelledby="as-form-title"
              >
                <div className="as-modal-header">
                  <h2 id="as-form-title">
                    {editingId !== null
                      ? "Үйлчилгээ засах"
                      : "Шинэ үйлчилгээ нэмэх"}
                  </h2>

                  <button
                    type="button"
                    className="as-close-btn"
                    onClick={closeForm}
                    disabled={saving}
                    aria-label="Хаах"
                  >
                    <X size={22} />
                  </button>
                </div>

                <form onSubmit={handleSubmit} className="as-form">
                  <label htmlFor="as-name">
                    Үйлчилгээний нэр *
                  </label>
                  <input
                    id="as-name"
                    type="text"
                    name="name"
                    value={form.name}
                    onChange={handleChange}
                    placeholder="Жишээ: Тос солих"
                    maxLength={255}
                    required
                  />

                  <label htmlFor="as-description">
                    Тайлбар
                  </label>
                  <textarea
                    id="as-description"
                    name="description"
                    value={form.description}
                    onChange={handleChange}
                    rows={4}
                    maxLength={2000}
                    placeholder="Үйлчилгээний дэлгэрэнгүй мэдээлэл..."
                  />

                  <label htmlFor="as-price">
                    Үнэ (₮) *
                  </label>
                  <input
                    id="as-price"
                    type="number"
                    name="price"
                    value={form.price}
                    onChange={handleChange}
                    min="0"
                    step="any"
                    placeholder="Жишээ: 20000"
                    required
                  />

                  <label htmlFor="as-image">
                    Зургийн URL (заавал биш)
                  </label>
                  <input
                    id="as-image"
                    type="text"
                    name="imageUrl"
                    value={form.imageUrl}
                    onChange={handleChange}
                    placeholder="/images/service.jpg"
                  />

                  {getImageUrl(form.imageUrl) && (
                    <img
                      className="as-image-preview"
                      src={getImageUrl(form.imageUrl)}
                      alt="Үйлчилгээний зургийн урьдчилсан харагдац"
                      onError={(event) => {
                        event.currentTarget.style.display = "none";
                      }}
                    />
                  )}

                  <div className="as-form-actions">
                    <button
                      type="button"
                      className="as-cancel-btn"
                      onClick={closeForm}
                      disabled={saving}
                    >
                      Болих
                    </button>

                    <button
                      type="submit"
                      className="as-save-btn"
                      disabled={saving}
                    >
                      <Save size={17} />
                      {saving ? "Хадгалж байна..." : "Хадгалах"}
                    </button>
                  </div>
                </form>
              </div>
            </div>
          )}

          <div className="as-table-card">
            <div className="as-table-heading">
              <h2>Үйлчилгээний жагсаалт</h2>

              <button className="as-refresh-btn" onClick={loadServices} disabled={loading} title="Шинэчлэх"
              >
                <RefreshCw size={18} />
              </button>
            </div>

            {loading ? (
              <div className="as-empty">
                Үйлчилгээнүүдийг ачаалж байна...
              </div>
            ) : services.length === 0 ? (
              <div className="as-empty">
                <Wrench size={32} />
                <p>Одоогоор үйлчилгээ байхгүй байна.</p>
              </div>
            ) : (
              <div className="as-table-wrapper">
                <table className="as-table">
                  <thead>
                    <tr>
                      <th>ID</th>
                      <th>Үйлчилгээ</th>
                      <th>Тайлбар</th>
                      <th>Үнэ</th>
                      <th>Үйлдэл</th>
                    </tr>
                  </thead>

                  <tbody>
                    {services.map((service) => (
                      <tr key={service.id}>
                        <td>#{service.id}</td>

                        <td>
                          <div className="as-service-name">
                            {getImageUrl(service.imageUrl) ? (
                              <img
                                src={getImageUrl(service.imageUrl)}
                                alt=""
                              />
                            ) : (
                              <div className="as-service-icon">
                                <Wrench size={19} />
                              </div>
                            )}

                            <strong>{service.name}</strong>
                          </div>
                        </td>

                        <td className="as-description-cell">
                          {service.description || "—"}
                        </td>

                        <td className="as-price">
                          {formatPrice(service.price)}
                        </td>

                        <td>
                          <div className="as-row-actions">
                            <button
                              className="as-edit-btn"
                              onClick={() => openEditForm(service)}
                              title="Засах"
                            >
                              <Pencil size={17} />
                              Засах
                            </button>

                            <button
                              className="as-delete-btn"
                              onClick={() => handleDelete(service)}
                              disabled={deletingId !== null}
                              title="Устгах"
                            >
                              <Trash2 size={17} />
                              {deletingId === service.id
                                ? "Устгаж байна..."
                                : "Устгах"}
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>

        </div>
      </main>
    </>
  );
}

export default AdminServices;
