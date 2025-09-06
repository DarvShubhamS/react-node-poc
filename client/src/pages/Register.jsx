import { useState } from "react";
import { registerUser } from "../lib/api.js";
import { useNavigate, Link } from "react-router-dom";

export default function Register() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [msg, setMsg] = useState(null);
  const nav = useNavigate();

  const submit = async (e) => {
    e.preventDefault();
    try {
      await registerUser(name, email, password);
      setMsg({ type: "success", text: "Registered! Please login." });
      setTimeout(() => nav("/login"), 600);
    } catch (err) {
      setMsg({ type: "danger", text: err.message || "Failed" });
    }
  };

  return (
    <main
      className="container container-narrow"
      style={{ paddingTop: "6.25rem" }}
    >
      <h2 className="mb-3">Create account</h2>
      {msg && <div className={`alert alert-${msg.type}`}>{msg.text}</div>}
      <form className="card p-3 shadow-soft" onSubmit={submit}>
        <div className="mb-3">
          <label className="form-label">Name</label>
          <input
            className="form-control"
            value={name}
            onChange={(e) => setName(e.target.value)}
            required
          />
        </div>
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
        <button className="btn btn-primary btn-rounded">Sign up</button>
        <div className="mt-3 text-secondary">
          Already have an account? <Link to="/login">Login</Link>
        </div>
      </form>
    </main>
  );
}
