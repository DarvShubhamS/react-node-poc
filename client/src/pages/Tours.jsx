import { useEffect, useMemo, useState } from "react";
import Loading from "../components/Loading.jsx";
import Empty from "../components/Empty.jsx";
import { getTours } from "../lib/api.js";

export default function Tours() {
  const [q, setQ] = useState("");
  const [sort, setSort] = useState("popular");
  const [data, setData] = useState(null);
  const [error, setError] = useState(null);

  useEffect(() => {
    (async () => {
      try {
        setData(await getTours());
      } catch (e) {
        setError(e.message);
      }
    })();
    window.scrollTo(0, 0);
  }, []);

  const list = useMemo(() => {
    if (!data) return [];
    let l = data.filter((t) => t.name.toLowerCase().includes(q.toLowerCase()));
    if (sort === "price") l.sort((a, b) => a.price - b.price);
    if (sort === "rating") l.sort((a, b) => b.rating - a.rating);
    return l;
  }, [q, sort, data]);

  if (error)
    return (
      <div className="container" style={{ paddingTop: "6.25rem" }}>
        <div className="alert alert-danger mt-3">{error}</div>
      </div>
    );
  if (!data)
    return (
      <div className="container" style={{ paddingTop: "6.25rem" }}>
        <Loading />
      </div>
    );

  return (
    <main className="container" style={{ paddingTop: "6.25rem" }}>
      <div className="d-flex flex-wrap gap-2 align-items-center mb-3">
        <div className="input-group" style={{ maxWidth: 360 }}>
          <span className="input-group-text">
            <i className="bi bi-search"></i>
          </span>
          <input
            className="form-control"
            placeholder="Search tours..."
            value={q}
            onChange={(e) => setQ(e.target.value)}
          />
        </div>

        <div className="ms-auto d-flex gap-2">
          <select
            className="form-select"
            value={sort}
            onChange={(e) => setSort(e.target.value)}
          >
            <option value="popular">Sort: Popular</option>
            <option value="price">Sort: Price</option>
            <option value="rating">Sort: Rating</option>
          </select>
        </div>
      </div>

      <div className="row g-4">
        {list.map((t) => (
          <div className="col-md-6 col-lg-4" key={t._id}>
            <div className="card h-100 shadow-soft">
              <div className="ratio ratio-4x3">
                <img
                  src={
                    t.image ||
                    "https://images.unsplash.com/photo-1526772662000-3f88f10405ff"
                  }
                  alt={t.name}
                  className="object-fit-cover"
                />
              </div>
              <div className="card-body d-flex flex-column">
                <div className="d-flex justify-content-between align-items-start">
                  <h5 className="card-title mb-0">{t.name}</h5>
                  <span className="badge text-bg-primary">{t.days} days</span>
                </div>
                <div className="text-secondary small mt-1">
                  <i className="bi bi-star-fill me-1"></i>{" "}
                  {t.rating?.toFixed(1) ?? "—"}
                </div>
                <p className="text-secondary mt-2">{t.summary}</p>
                <div className="mt-auto d-flex justify-content-between align-items-center">
                  <div className="fs-5 fw-semibold">
                    ₹{Number(t.price).toLocaleString("en-IN")}
                  </div>
                  <button className="btn btn-outline-primary btn-rounded">
                    Book <i className="bi bi-arrow-right"></i>
                  </button>
                </div>
              </div>
            </div>
          </div>
        ))}
        {list.length === 0 && (
          <Empty text="No tours found. Try a different search." />
        )}
      </div>
    </main>
  );
}
