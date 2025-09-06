export default function Footer() {
  return (
    <footer className="mt-5 border-top">
      <div className="container py-4 d-flex flex-wrap gap-3 justify-content-between align-items-center">
        <div className="text-secondary small">
          © {new Date().getFullYear()} Travelly
        </div>
        <div className="d-flex gap-3">
          <a href="#" className="text-secondary">
            <i className="bi bi-github"></i>
          </a>
          <a href="#" className="text-secondary">
            <i className="bi bi-twitter-x"></i>
          </a>
          <a href="#" className="text-secondary">
            <i className="bi bi-linkedin"></i>
          </a>
        </div>
      </div>
    </footer>
  );
}
