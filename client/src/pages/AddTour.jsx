import { useState } from "react";
import { createTour, uploadImage } from "../lib/api.js";

export default function AddTour() {
  const [form, setForm] = useState({
    name: "",
    price: "",
    days: "",
    image: "",
    summary: "",
    rating: "4.5",
  });
  const [msg, setMsg] = useState(null);
  const [loading, setLoading] = useState(false);
  const [file, setFile] = useState(null);

  const onChange = (e) =>
    setForm((f) => ({ ...f, [e.target.name]: e.target.value }));

  const handleUpload = async () => {
    if (!file) return;
    const { url } = await uploadImage(file);
    setForm((f) => ({ ...f, image: url }));
  };

  const submit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setMsg(null);
    try {
      const payload = {
        ...form,
        price: Number(form.price),
        days: Number(form.days),
        rating: Number(form.rating),
      };
      await createTour(payload);
      setMsg({ type: "success", text: "Tour created!" });
      setForm({
        name: "",
        price: "",
        days: "",
        image: "",
        summary: "",
        rating: "4.5",
      });
      setFile(null);
    } catch (err) {
      setMsg({ type: "danger", text: err.message || "Failed" });
    } finally {
      setLoading(false);
    }
  };

  return (
    <main
      className="container container-narrow"
      style={{ paddingTop: "6.25rem" }}
    >
      <h2 className="mb-3">Add Tour</h2>
      {msg && <div className={`alert alert-${msg.type}`}>{msg.text}</div>}
      <form className="card p-3 shadow-soft" onSubmit={submit}>
        <div className="row g-3">
          <div className="col-md-6">
            <label className="form-label">Name</label>
            <input
              className="form-control"
              name="name"
              value={form.name}
              onChange={onChange}
              required
            />
          </div>
          <div className="col-md-3">
            <label className="form-label">Price (₹)</label>
            <input
              className="form-control"
              type="number"
              min="0"
              name="price"
              value={form.price}
              onChange={onChange}
              required
            />
          </div>
          <div className="col-md-3">
            <label className="form-label">Days</label>
            <input
              className="form-control"
              type="number"
              min="1"
              name="days"
              value={form.days}
              onChange={onChange}
              required
            />
          </div>
          <div className="col-md-12">
            <label className="form-label">Image URL</label>
            <div className="input-group">
              <input
                className="form-control"
                name="image"
                value={form.image}
                onChange={onChange}
                placeholder="https://..."
              />
              <span className="input-group-text">or</span>
              <input
                className="form-control"
                type="file"
                onChange={(e) => setFile(e.target.files?.[0] || null)}
              />
              <button
                type="button"
                className="btn btn-outline-primary"
                onClick={handleUpload}
                disabled={!file}
              >
                Upload
              </button>
            </div>
          </div>
          <div className="col-md-12">
            <label className="form-label">Summary</label>
            <textarea
              className="form-control"
              name="summary"
              rows="3"
              value={form.summary}
              onChange={onChange}
            />
          </div>
          <div className="col-md-3">
            <label className="form-label">Rating</label>
            <input
              className="form-control"
              type="number"
              step="0.1"
              min="0"
              max="5"
              name="rating"
              value={form.rating}
              onChange={onChange}
            />
          </div>
        </div>
        <div className="mt-3 d-flex justify-content-end">
          <button className="btn btn-primary btn-rounded" disabled={loading}>
            {loading ? "Saving..." : "Save Tour"}
          </button>
        </div>
      </form>
    </main>
  );
}
