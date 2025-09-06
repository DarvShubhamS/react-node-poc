import { Link } from "react-router-dom";

export default function Home() {
  return (
    <main className="pt-5">
      <section className="container" style={{ paddingTop: "7rem" }}>
        <div className="row align-items-center">
          <div className="col-lg-6 position-relative">
            <span className="badge rounded-pill text-bg-primary badge-glow">
              Get Starter
            </span>
            <h1 className="display-5 fw-bold lh-1 mt-3">
              Manage and Create Your Tour Packages
            </h1>
            <div className="d-flex gap-2 mt-3">
              <Link to="/tours" className="btn btn-primary btn-lg btn-rounded">
                Explore Tours <i className="bi bi-arrow-right"></i>
              </Link>
            </div>
            <div className="hero-blob"></div>
          </div>
        </div>
      </section>
    </main>
  );
}
