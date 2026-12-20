import { motion, useReducedMotion } from "motion/react";
import type { ReactNode } from "react";
import { Link } from "react-router-dom";
import {
  ArrowRight,
  ArrowDown,
  FileText,
  CheckCircle2,
  AlertCircle,
  ShieldCheck,
  Layers,
} from "lucide-react";

import Brand from "../../components/ui/Brand";

// @ts-expect-error CSS assets are handled by the bundler.
import "@fontsource/inter/400.css";
import "@fontsource/inter/500.css";
import "@fontsource/inter/600.css";
import "@fontsource/newsreader/400.css";
import "@fontsource/newsreader/500.css";

import "./landing.css";

interface RevealProps {
  children: ReactNode;
  className?: string;
}

function Reveal({ children, className }: RevealProps) {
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

function AnimatedBar({
  value,
  color = "#0E6F73",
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

function DiagnosticSection({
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

function ParticleField() {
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
                index % 7 === 0 ? "#B44420" : "#0E6F73",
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

export default function LandingPage() {
  const reducedMotion = useReducedMotion();

  const anomalies = [
    [25, 115],
    [45, 93],
    [72, 108],
    [95, 88],
    [120, 110],
    [145, 83],
    [170, 100],
    [195, 75],
    [215, 96],
    [240, 82],
    [260, 110],
    [285, 89],
    [310, 104],
    [330, 80],
    [355, 94],
    [175, 30],
    [270, 36],
    [335, 18],
  ];

  return (
    <div className="fri-experience">
      {/* Navigation */}
      <header className="fri-experience-header">
        <div className="fri-container fri-header-inner">
          <Brand />

          <nav aria-label="Main navigation">
            <a href="#workflow">Platform</a>
            <a href="#financial-health">Diagnostics</a>
            <a href="#report">Reports</a>
            <a href="#trust">Methodology</a>
          </nav>

          <div className="fri-header-actions">
            <Link to="/login" className="fri-login">
              Sign in
            </Link>

            <Link to="/signup" className="fri-primary-button">
              Get started
            </Link>
          </div>
        </div>
      </header>

      <main>
        {/* Opening hero — no diagnostic charts */}
        <section className="fri-immersive-hero">
          <ParticleField />

          <div className="fri-hero-content">
            <Reveal>
              <span className="fri-eyebrow">
                Financial Risk Intelligence
              </span>

              <h1>
                See what your numbers
                <em> really mean.</em>
              </h1>

              <p>
                Transform financial complexity into clear insights,
                traceable evidence, and a deeper understanding
                of your business.
              </p>

              <div className="fri-hero-actions">
                <Link
                  to="/signup"
                  className="fri-primary-button"
                >
                  Get started
                  <ArrowRight size={18} />
                </Link>

                <a
                  href="#workflow"
                  className="fri-secondary-button"
                >
                  Explore the experience
                  <ArrowDown size={17} />
                </a>
              </div>
            </Reveal>
          </div>

          <div className="fri-scroll-indicator">
            <span>Discover financial intelligence</span>
            <ArrowDown size={18} />
          </div>
        </section>

        {/* Document intelligence */}
        <section id="workflow" className="fri-workflow">
          <div className="fri-container">
            <Reveal className="fri-centered-heading">
              <span className="fri-eyebrow">
                From information to intelligence
              </span>

              <h2>Every insight begins with evidence.</h2>

              <p>
                Organize financial documents, evaluate their quality,
                and explore supported financial indicators.
              </p>
            </Reveal>

            <Reveal className="fri-document-flow">
              <div className="fri-flow-column">
                {[
                  "Balance sheet",
                  "Income statement",
                  "Cash flow statement",
                  "Financial notes",
                ].map((document) => (
                  <div className="fri-document" key={document}>
                    <FileText size={19} />
                    <span>{document}</span>
                  </div>
                ))}
              </div>

              <ArrowRight className="fri-flow-arrow" />

              <div className="fri-processing">
                <Layers size={32} />
                <h3>Structured financial data</h3>
                <p>Classification and validation</p>
              </div>

              <ArrowRight className="fri-flow-arrow" />

              <div className="fri-flow-column">
                <div className="fri-document">
                  <CheckCircle2 size={19} />
                  <span>Supported indicators</span>
                </div>

                <div className="fri-document">
                  <CheckCircle2 size={19} />
                  <span>Source evidence</span>
                </div>

                <div className="fri-document">
                  <AlertCircle size={19} />
                  <span>Missing information</span>
                </div>
              </div>
            </Reveal>
          </div>
        </section>

        {/* Financial Health */}
        <DiagnosticSection
          id="financial-health"
          category="Financial Health"
          title="Understand the strength of your business."
          description="Explore profitability, liquidity, capital structure,
          and financial performance across comparable reporting periods."
        >
          <div className="fri-metric-grid">
            <article>
              <span>Net profit margin</span>
              <strong>12.4%</strong>
            </article>

            <article>
              <span>Current ratio</span>
              <strong>1.82×</strong>
            </article>

            <article>
              <span>Equity ratio</span>
              <strong>48%</strong>
            </article>
          </div>

          <div className="fri-chart-title">
            <h3>Annual revenue</h3>
            <span>MAD millions</span>
          </div>

          <div className="fri-revenue-chart">
            {[
              { year: "2022", value: 30 },
              { year: "2023", value: 35 },
              { year: "2024", value: 39 },
              { year: "2025", value: 42.85 },
            ].map(({ year, value }) => (
              <div className="fri-chart-column" key={year}>
                <span>{value}</span>

                <motion.div
                  className="fri-column-bar"
                  initial={{
                    height: reducedMotion
                      ? `${(value / 50) * 100}%`
                      : "0%",
                  }}
                  whileInView={{
                    height: `${(value / 50) * 100}%`,
                  }}
                  viewport={{ once: true }}
                  transition={{
                    duration: reducedMotion ? 0 : 1.2,
                  }}
                />

                <small>{year}</small>
              </div>
            ))}
          </div>
        </DiagnosticSection>

        {/* Credit Risk */}
        <DiagnosticSection
          id="credit-risk"
          category="Credit Risk"
          title="See the evidence behind credit exposure."
          description="Examine debt obligations, receivables,
          and available financial evidence before drawing conclusions."
          reverse
        >
          <div className="fri-main-metric">
            <span>Illustrative outstanding debt</span>
            <strong>14.2M MAD</strong>
          </div>

          <h3 className="fri-chart-subtitle">
            Required evidence
          </h3>

          <div className="fri-bar-list">
            <div>
              <label>
                Financial statements
                <span>Available</span>
              </label>
              <AnimatedBar value={100} />
            </div>

            <div>
              <label>
                Debt terms
                <span>Available</span>
              </label>
              <AnimatedBar value={100} />
            </div>

            <div>
              <label>
                Receivables aging
                <span>Missing</span>
              </label>
              <AnimatedBar value={0} />
            </div>
          </div>

          <div className="fri-notice">
            <AlertCircle size={18} />
            Credit prediction unavailable. Further evidence required.
          </div>
        </DiagnosticSection>

        {/* Fraud and anomaly review */}
        <DiagnosticSection
          id="fraud-detection"
          category="Fraud & Anomaly Review"
          title="Bring unusual financial activity into focus."
          description="Explore unusual observations and financial
          movements that may require additional human investigation."
        >
          <div className="fri-main-metric">
            <span>Illustrative observations for review</span>
            <strong>03</strong>
          </div>

          <div className="fri-chart-title">
            <h3>Transaction variance</h3>
            <span>Illustrative review leads</span>
          </div>

          <svg
            viewBox="0 0 390 160"
            className="fri-svg-chart"
            role="img"
            aria-label="Illustrative scatter plot showing three unusual observations"
          >
            {[20, 60, 100, 140].map((y) => (
              <line
                key={y}
                x1="10"
                x2="380"
                y1={y}
                y2={y}
                stroke="#E4DFD6"
                strokeDasharray="4 4"
              />
            ))}

            {anomalies.map(([x, y], index) => (
              <motion.circle
                key={index}
                cx={x}
                cy={y}
                r={index > 14 ? 6 : 4}
                fill={index > 14 ? "#B44420" : "#0E6F73"}
                initial={{ opacity: reducedMotion ? 1 : 0 }}
                whileInView={{ opacity: 1 }}
                viewport={{ once: true }}
                transition={{
                  duration: reducedMotion ? 0 : 0.4,
                  delay: reducedMotion ? 0 : index * 0.045,
                }}
              />
            ))}
          </svg>

          <div className="fri-chart-legend">
            <span><i /> Observations</span>
            <span><i className="fri-copper-dot" /> Review leads</span>
          </div>

          <div className="fri-notice">
            <AlertCircle size={18} />
            Unusual activity does not establish fraud.
          </div>
        </DiagnosticSection>

        {/* Cash Flow */}
        <DiagnosticSection
          id="cash-flow"
          category="Cash Flow Intelligence"
          title="Follow the movement of money."
          description="Understand how operating, investing,
          and financing activities affect company liquidity."
          reverse
        >
          <div className="fri-main-metric">
            <span>Operating cash flow</span>
            <strong>6.12M MAD</strong>
          </div>

          <svg
            className="fri-sankey-chart"
            viewBox="0 0 440 210"
            role="img"
            aria-label="Illustrative cash allocation of 6.12 million MAD: 2.8 million investing, 1.4 million financing, and 1.92 million net movement"
          >
            <rect
              x="15"
              y="40"
              width="9"
              height="122.4"
              rx="3"
              fill="#0E6F73"
            />

            {[
              {
                path: "M24 68 C180 68 210 36 330 36",
                color: "#B44420",
                width: 56,
              },
              {
                path: "M24 110 C180 110 210 106 330 106",
                color: "#D4A264",
                width: 28,
              },
              {
                path: "M24 143.2 C180 143.2 210 166 330 166",
                color: "#0E6F73",
                width: 38.4,
              },
            ].map((flow, index) => (
              <motion.path
                key={index}
                d={flow.path}
                stroke={flow.color}
                strokeWidth={flow.width}
                fill="none"
                opacity={0.7}
                initial={{
                  pathLength: reducedMotion ? 1 : 0,
                }}
                whileInView={{ pathLength: 1 }}
                viewport={{ once: true }}
                transition={{
                  duration: reducedMotion ? 0 : 1.5,
                  delay: reducedMotion ? 0 : index * 0.2,
                }}
              />
            ))}

            <g fontSize="11" fill="#1D1724">
              <text x="337" y="32">Investing</text>
              <text x="337" y="47">2.80M</text>

              <text x="337" y="102">Financing</text>
              <text x="337" y="117">1.40M</text>

              <text x="337" y="162">Net movement</text>
              <text x="337" y="177">1.92M</text>
            </g>
          </svg>

          <p className="fri-visual-caption">
            Illustrative cash allocation · MAD millions
          </p>
        </DiagnosticSection>

        {/* Bankruptcy Risk */}
        <DiagnosticSection
          id="bankruptcy-risk"
          category="Bankruptcy Risk"
          title="Understand long-term financial resilience."
          description="Review available solvency indicators and establish
          whether the evidence supports a deeper assessment."
        >
          <div className="fri-metric-grid fri-two-metrics">
            <article>
              <span>Equity ratio</span>
              <strong>48%</strong>
            </article>

            <article>
              <span>Debt-to-equity</span>
              <strong>1.08×</strong>
            </article>
          </div>

          <div className="fri-evidence-list">
            <div>
              <CheckCircle2 />
              Balance sheet available
            </div>

            <div>
              <CheckCircle2 />
              Income statement available
            </div>

            <div>
              <AlertCircle />
              Additional financial notes required
            </div>
          </div>

          <div className="fri-notice">
            <ShieldCheck size={18} />
            Bankruptcy prediction unavailable.
          </div>
        </DiagnosticSection>

        {/* Financial report */}
        <section className="fri-report-section" id="report">
          <div className="fri-container">
            <Reveal className="fri-centered-heading">
              <span className="fri-eyebrow">
                Financial intelligence report
              </span>

              <h2>A clearer financial picture.</h2>

              <p>
                Bring indicators, findings, evidence, and limitations
                together in one comprehensive review.
              </p>
            </Reveal>

            <Reveal className="fri-report-preview">
              <div className="fri-report-header">
                <Brand />
                <span>Illustrative report · FY 2025</span>
              </div>

              <h3>Financial review summary</h3>

              {[
                ["Financial Health", "Indicators available"],
                ["Credit Risk", "Additional evidence required"],
                ["Fraud & Anomaly Review", "Investigation leads only"],
                ["Cash Flow Intelligence", "Historical review"],
                ["Bankruptcy Risk", "Assessment unavailable"],
              ].map(([name, status]) => (
                <div className="fri-report-row" key={name}>
                  <strong>{name}</strong>
                  <span>{status}</span>
                </div>
              ))}
            </Reveal>
          </div>
        </section>

        {/* Trust and methodology */}
        <section id="trust" className="fri-trust-section">
          <Reveal className="fri-container fri-centered-heading">
            <ShieldCheck size={32} />

            <h2>Confidence begins with transparency.</h2>

            <p>
              Trace indicators to supporting records, identify missing
              evidence, and understand the limits of each financial review.
              This preview uses fictional data.
            </p>
          </Reveal>
        </section>

        {/* Final CTA */}
        <section className="fri-final-section">
          <Reveal className="fri-container fri-centered-heading">
            <h2>Discover a clearer way to understand finance.</h2>

            <Link
              to="/signup"
              className="fri-primary-button"
            >
              Create your workspace
              <ArrowRight size={18} />
            </Link>
          </Reveal>
        </section>
      </main>

      <footer className="fri-experience-footer">
        <div className="fri-container fri-footer-inner">
          <Brand />

          <span>
            © {new Date().getFullYear()} Financial Risk Intelligence
          </span>

          <Link to="/login">Sign in</Link>
        </div>
      </footer>
    </div>
  );
}