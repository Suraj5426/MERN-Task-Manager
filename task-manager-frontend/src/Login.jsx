
import { useState } from "react";
import axios from "axios";
import { Link, useNavigate } from "react-router-dom";

function Login({ onLogin }) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      const response = await axios.post(
        "http://localhost:3000/api/auth/login",
        { email, password }
      );

      onLogin(response.data.token);
      navigate("/dashboard");
    } catch (err) {
      setError(
        err.response?.data?.message || "Login failed!"
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-page">
      <header className="auth-header">
        <div className="brand">
          <span className="brand-icon">✓</span>
          Task Manager
        </div>

        <div className="header-tagline">
          Organize <span>•</span> Prioritize <span>•</span>
          <strong>Get Things Done</strong>
        </div>
      </header>

      <main className="auth-main">
        <section className="hero-section">
          <h1>Task <span>Manager</span></h1>

          <p className="hero-description">
            Stay organized, boost productivity
            and achieve more!
          </p>

          <div className="features">
            <div className="feature">
              <span>⚡</span>
              <p>Add & manage tasks</p>
            </div>

            <div className="feature">
              <span>▦</span>
              <p>Set deadlines</p>
            </div>

            <div className="feature">
              <span>✓</span>
              <p>Track your progress</p>
            </div>
          </div>

          <div className="hero-illustration">
            <div className="illustration-card">
              <div className="illustration-top">✓</div>
              <div className="task-line">✓ Plan your day</div>
              <div className="task-line">✓ Complete tasks</div>
              <div className="task-line">✓ Track progress</div>
            </div>

            <div className="clock">◷</div>
          </div>
        </section>

        <section className="login-section">
          <div className="login-card">
            <div className="login-logo">✓</div>

            <h2>Welcome Back!</h2>

            <p className="login-subtitle">
              Login to manage your tasks
            </p>

            <form onSubmit={handleSubmit}>
              <div className="input-group">
                <span>✉</span>
                <input
                  type="email"
                  placeholder="Email Address"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                />
              </div>

              <div className="input-group">
                <span>♙</span>
                <input
                  type="password"
                  placeholder="Password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                />
              </div>

              {error && (
                <p className="login-error">{error}</p>
              )}

              <button
                type="submit"
                className="login-button"
                disabled={loading}
              >
                {loading ? "Logging in..." : "→ Login"}
              </button>
            </form>

            <div className="separator">
              <span></span> OR <span></span>
            </div>

            <p className="register-text">
              Don't have an account?
              <Link to="/register"> Register</Link>
            </p>
          </div>

          <footer>
            © 2026 Task Manager. All rights reserved.
          </footer>
        </section>
      </main>
    </div>
  );
}

export default Login;
