import { useState } from "react";
import type { FormEvent } from "react";
import { Link } from "react-router-dom";
import { Eye, EyeOff, ArrowRight } from "lucide-react";
import AuthLayout from "./components/AuthLayout";

export default function LoginPage() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [message, setMessage] = useState("");

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    setMessage(
      "The authentication service is not connected yet."
    );
  }

  return (
    <AuthLayout>
      <span className="auth-eyebrow">Your workspace</span>

      <h1>Welcome back.</h1>

      <p className="auth-description">
        Sign in to your Financial Risk Intelligence workspace.
      </p>

      <form className="auth-form" onSubmit={handleSubmit}>
        <div className="auth-field">
          <label htmlFor="login-email">Email address</label>

          <input
            id="login-email"
            type="email"
            placeholder="name@company.com"
            autoComplete="email"
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            required
          />
        </div>

        <div className="auth-field">
          <label htmlFor="login-password">Password</label>

          <div className="auth-password">
            <input
              id="login-password"
              type={showPassword ? "text" : "password"}
              placeholder="Enter your password"
              autoComplete="current-password"
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              required
            />

            <button
              type="button"
              aria-label={showPassword ? "Hide password" : "Show password"}
              onClick={() => setShowPassword(!showPassword)}
            >
              {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
            </button>
          </div>
        </div>

        <div className="auth-options">
          <label className="auth-checkbox">
            <input type="checkbox" />
            Remember me
          </label>

          <button
            type="button"
            className="auth-text-button"
            onClick={() => setMessage("Password recovery is not yet available.")}
          >
            Forgot password?
          </button>
        </div>

        <button type="submit" className="auth-submit">
          Sign in
          <ArrowRight size={18} />
        </button>

        {message && (
          <p className="auth-message" role="status">
            {message}
          </p>
        )}
      </form>

      <p className="auth-switch">
        Don't have an account?{" "}
        <Link to="/signup">Create an account</Link>
      </p>
    </AuthLayout>
  );
}