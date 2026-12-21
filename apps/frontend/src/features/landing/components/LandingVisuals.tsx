import { ArrowRight } from "lucide-react";
import { motion, useReducedMotion } from "motion/react";
import type { ReactNode } from "react";
interface RevealProps {
  children: ReactNode;
  className?: string;
}

export function Reveal({ children, className }: RevealProps) {
  const reducedMotion = useReducedMotion();

  return (
    <motion.div
      className={className}
      initial={
        reducedMotion ? false : { opacity: 0, y: 35 }
      }
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.2 }}
      transition={{
        duration: reducedMotion ? 0 : 0.8,
        ease: "easeOut",
      }}
    >
      {children}
    </motion.div>
  );
}

interface AnimatedBarProps {
  value: number;
  color?: string;
}

export function AnimatedBar({
  value,
  color = "#14595a",
}: AnimatedBarProps) {
  const reducedMotion = useReducedMotion();

  return (
    <div className="fri-bar-track">
      <motion.div
        className="fri-bar-fill"
        style={{ backgroundColor: color }}
        initial={{ width: reducedMotion ? `${value}%` : "0%" }}
        whileInView={{ width: `${value}%` }}
        viewport={{ once: true }}
        transition={{
          duration: reducedMotion ? 0 : 1.2,
          ease: "easeOut",
        }}
      />
    </div>
  );
}

interface DiagnosticProps {
  id: string;
  category: string;
  title: string;
  description: string;
  children: ReactNode;
  reverse?: boolean;
}

export function DiagnosticSection({
  id,
  category,
  title,
  description,
  children,
  reverse = false,
}: DiagnosticProps) {
  return (
    <section
      id={id}
      className={`fri-diagnostic-section ${
        reverse ? "fri-reverse" : ""
      }`}
    >
      <div className="fri-container fri-diagnostic-grid">
        <Reveal className="fri-diagnostic-copy">
          <span className="fri-eyebrow">{category}</span>
          <h2>{title}</h2>
          <p>{description}</p>

          <a href="#report" className="fri-inline-link">
            Explore the review
            <ArrowRight size={16} />
          </a>
        </Reveal>

        <Reveal className="fri-visual-panel">
          <div className="fri-visual-header">
            <span>Meridian Industrial Supply</span>
            <span className="fri-demo-label">
              Fictional data
            </span>
          </div>

          {children}
        </Reveal>
      </div>
    </section>
  );
}

export function ParticleField() {
  const reducedMotion = useReducedMotion();

  return (
    <div className="fri-particle-field" aria-hidden="true">
      {Array.from({ length: 180 }, (_, index) => {
        const row = Math.floor(index / 30);
        const column = index % 30;

        return (
          <motion.i
            key={index}
            className="fri-particle"
            style={{
              left: `${3 + column * 3.2}%`,
              top: `${20 + row * 12}%`,
              backgroundColor:
                index % 7 === 0 ? "#8f2f3a" : "#14595a",
              opacity: 0.15 + (index % 5) * 0.08,
            }}
            animate={
              reducedMotion
                ? undefined
                : {
                    y: [
                      0,
                      Math.sin(column * 0.3 + row) * 25,
                      0,
                    ],
                  }
            }
            transition={{
              duration: 4 + (index % 4),
              repeat: Infinity,
              ease: "easeInOut",
              delay: (column % 8) * 0.12,
            }}
          />
        );
      })}
    </div>
  );
}

