import { useState } from "react";
import { login } from "../lib/api.js";
import { useAuth } from "../lib/auth.jsx";
import { useNavigate, Link } from "react-router-dom";

export default function Login() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [msg, setMsg] = useState(null);
  const { setToken } = useAuth();
  const nav = useNavigate();

  const submit = async (e) => {
    e.preventDefault();
    try {
      const { token } = await login(email, password);
      setToken(token);
      nav("/admin/add");
    } catch (err) {
      setMsg({ type: "danger", text: err.message || "Login failed" });
    }
  };

  return (
    <main
      className="container container-narrow"
      style={{ paddingTop: "6.25rem" }}
    >
      <h2 className="mb-3">Login</h2>
      {msg && <div className={`alert alert-${msg.type}`}>{msg.text}</div>}
      <form className="card p-3 shadow-soft" onSubmit={submit}>
        <div className="mb-3">
          <label className="form-label">Email</label>
          <input
            className="form-control"
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
          />
        </div>
        <div className="mb-3">
          <label className="form-label">Password</label>
          <input
            className="form-control"
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
          />
        </div>
        <button className="btn btn-primary btn-rounded">Login</button>
        <div className="mt-3 text-secondary">
          No account? <Link to="/register">Register</Link>
        </div>
      </form>
    </main>
  );
}
