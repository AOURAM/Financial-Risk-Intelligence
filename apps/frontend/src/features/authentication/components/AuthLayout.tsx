import type { ReactNode } from "react";
import Brand from "../../../components/ui/Brand";
// @ts-ignore: The bundler handles CSS side-effect imports.
import "../authentication.css";

interface AuthLayoutProps {
  children: ReactNode;
}

export default function AuthLayout({
  children,
}: AuthLayoutProps) {
  return (
    <main className="auth-page">
      <header className="auth-header">
        <Brand />
      </header>

      <section className="auth-main">
        <div className="auth-decoration" aria-hidden="true" />

        <div className="auth-form-container">
          {children}
        </div>
      </section>

      <footer className="auth-footer">
        © {new Date().getFullYear()} Financial Risk Intelligence
      </footer>
    </main>
  );
}