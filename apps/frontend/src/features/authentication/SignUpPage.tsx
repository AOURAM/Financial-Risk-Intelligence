import { useState } from "react";
import type { FormEvent } from "react";
import { Link } from "react-router-dom";
import { Eye, EyeOff, ArrowRight } from "lucide-react";
import AuthLayout from "./components/AuthLayout";

export default function SignUpPage() {
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [message, setMessage] = useState("");

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setMessage("");

    if (password.length < 8) {
      setMessage("Your password must contain at least 8 characters.");
      return;
    }

    if (password !== confirmPassword) {
      setMessage("Your passwords do not match.");
      return;
    }

    setMessage("The account registration service is not connected yet.");
  }

  return (
    <AuthLayout>
      <span className="auth-eyebrow">Get started</span>

      <h1>Create your account.</h1>

      <p className="auth-description">
        Start building your financial intelligence workspace.
      </p>

      <form className="auth-form" onSubmit={handleSubmit}>
        <div className="auth-field">
          <label htmlFor="full-name">Full name</label>

          <input
            id="full-name"
            type="text"
            placeholder="Enter your full name"
            autoComplete="name"
            required
          />
        </div>

        <div className="auth-field">
          <label htmlFor="signup-email">Email address</label>

          <input
            id="signup-email"
            type="email"
            placeholder="name@company.com"
            autoComplete="email"
            required
          />
        </div>

        <div className="auth-field">
          <label htmlFor="signup-password">Password</label>

          <div className="auth-password">
            <input
              id="signup-password"
              type={showPassword ? "text" : "password"}
              placeholder="Create a password"
              autoComplete="new-password"
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              minLength={8}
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

          <small className="auth-hint">
            Use at least 8 characters.
          </small>
        </div>

        <div className="auth-field">
          <label htmlFor="confirm-password">
            Confirm password
          </label>

          <input
            id="confirm-password"
            type={showPassword ? "text" : "password"}
            placeholder="Confirm your password"
            autoComplete="new-password"
            value={confirmPassword}
            onChange={(event) => setConfirmPassword(event.target.value)}
            required
          />
        </div>

        <label className="auth-checkbox">
          <input type="checkbox" required />
          I agree to the Terms of Service and Privacy Policy.
        </label>

        <button type="submit" className="auth-submit">
          Create account
          <ArrowRight size={18} />
        </button>

        {message && (
          <p className="auth-message" role="status">
            {message}
          </p>
        )}
      </form>

<p className="auth-switch">
  Already have an account?{" "}
  <Link to="/login">Sign in</Link>
</p>

    </AuthLayout>
  );
}