import { useState } from "react";
import { Link } from "react-router-dom";
import { Actions, Heading } from "../components/shared";
import {
  DevicePreview,
  EvidenceDemo,
  OutputsPreview,
  RequestTransformation,
} from "../components/HomeDemos";
import { audiences } from "../data/homepageExamples";
import { routes } from "../config/routes";

export function Home() {
  const [role, setRole] = useState(0);
  const audience = audiences[role];
  return (
    <>
      <section
        className="hero"
        id="home"
        tabIndex={-1}
        aria-labelledby="hero-title"
      >
        <svg
          className="hero-ocean-motif"
          viewBox="0 0 560 220"
          fill="none"
          aria-hidden="true"
        >
          <path d="M8 168C94 112 180 208 266 150C350 94 436 168 552 66" />
          <path d="M18 194C112 142 198 226 292 172C378 122 454 178 548 108" />
          <circle cx="266" cy="150" r="7" />
          <circle cx="552" cy="66" r="7" />
        </svg>
        <div className="container">
          <div className="hero-top">
            <div>
              <div className="eyebrow hero-eyebrow">
                <span className="small-line" />A clearer start to every project
              </div>
              <h1 id="hero-title">
                Clarity before
                <br />
                <em>creation.</em>
              </h1>
            </div>
            <div className="hero-intro">
              <p className="hero-description">
                Turn unclear client requests into clear, actionable project
                briefs.
              </p>
              <p>
                Understand what is confirmed, what needs clarification and what
                is missing before you start building.
              </p>
              <Actions />
              <span className="hero-note">
                Less guesswork. More shared understanding.
              </span>
            </div>
          </div>
          <RequestTransformation id="examples-preview" />
          <RequestTransformation
            title="Quality Analysis:"
            description="Check Quality & Consistency Of Your prompt"
            variant="quality"
            sampleNote="Text sent to Google Gemini · links aren't fetched"
          />
          <div className="hero-bottom">
            <span>Made for the work before the work.</span>
            <span>
              Freelancers <i /> Developers <i /> Agencies <i /> Clients
            </span>
          </div>
        </div>
      </section>

      <section
        className="section problem container"
        aria-labelledby="problem-title"
      >
        <div className="section-heading">
          <span className="eyebrow">The cost of assumptions</span>
          <h2 id="problem-title">
            One request.
            <br />
            <em>Different interpretations.</em>
          </h2>
          <p>
            Incomplete expectations can lead to unclear scope, repeated
            communication and avoidable rework.
          </p>
        </div>
        <div className="role-composition">
          <div
            className="role-switch"
            aria-label="View project concerns by role"
          >
            {audiences.map((item, index) => (
              <button
                key={item.name}
                aria-pressed={role === index}
                onClick={() => setRole(index)}
              >
                {item.name}
              </button>
            ))}
          </div>
          <div className={`role-story ${audience.accent}`}>
            <div className="shared-message">
              <span className="eyebrow">One client message</span>
              <blockquote>
                “Make it premium
                <br />
                and deliver it ASAP.”
              </blockquote>
              <span>Same words. Questions worth asking.</span>
            </div>
            <div className="role-insight" aria-live="polite">
              <span className="eyebrow">
                Through a {audience.name.toLowerCase()}’s lens
              </span>
              <h3>{audience.title}</h3>
              <p>{audience.description}</p>
              <div className="concerns">
                {audience.concerns.map((item) => (
                  <span key={item}>{item}</span>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="how-section" id="how-it-works" tabIndex={-1}>
        <div className="container section">
          <Heading
            eyebrow="How it works"
            title="From a message to a clear plan."
          />
          <ol className="steps">
            <li>
              <span className="step-symbol" aria-hidden="true">
                ≋
              </span>
              <h3>Paste a client request.</h3>
              <p>
                Start with the message you already have. Everyday language is
                enough.
              </p>
            </li>
            <li>
              <span className="step-symbol" aria-hidden="true">
                ⌕
              </span>
              <h3>Review the open decisions.</h3>
              <p>
                Check confirmed requirements, unclear expectations and missing
                information against the original words.
              </p>
            </li>
            <li>
              <span className="step-symbol" aria-hidden="true">
                ▤
              </span>
              <h3>Create your project outputs.</h3>
              <p>
                Review your brief, checklist and client questions, then copy
                them into your project workflow.
              </p>
            </li>
          </ol>
          <p className="section-footnote">
            Explore the process in the{" "}
            <Link to={routes.how.href}>How It Works guide</Link>, then explore a
            sample project. You can also open the independent workspace.
          </p>
        </div>
      </section>

      <section
        className="section evidence-section container"
      >
        <Heading
          eyebrow="Clarity, with context"
          title="Understand the request. Not just the words."
        >
          See which information comes directly from the client and which
          decisions still need clarification.
        </Heading>
        <EvidenceDemo />
      </section>

      <section className="outputs-section" id="outputs" tabIndex={-1}>
        <div className="section container output-layout">
          <div>
            <Heading
              eyebrow="Useful from the first conversation"
              title="Everything you need to move forward."
            >
              A shared starting point for scope, delivery and the decisions
              still ahead.
            </Heading>
            <p className="output-aside">
              Your brief should make uncertainty visible, so a missing decision
              never quietly becomes a promise.
            </p>
            <Link className="button primary" to={routes.start.href}>
              Start a real project
            </Link>
            <p className="small-note">The workspace currently uses session-only frontend state.</p>
          </div>
          <OutputsPreview />
        </div>
      </section>

      <section className="section audience-section container">
        <Heading
          eyebrow="Designed for your work"
          title="Different work. One clearer starting point."
        />
        <div className="audience-strip">
          {audiences.map((item, i) => (
            <article className={`audience-item ${item.accent}`} key={item.name}>
              <span className="audience-symbol" aria-hidden="true">
                {["✦", "⌘", "◈", "◎"][i]}
              </span>
              <h3>{item.name === "Agency" ? "Agencies" : `${item.name}s`}</h3>
              <p>{item.short}</p>
            </article>
          ))}
        </div>
      </section>

      <section className="device-section" id="download" tabIndex={-1}>
        <div className="section container device-layout">
          <div>
            <Heading
              eyebrow="A little more flexibility"
              title="Your workspace. Wherever you work."
            >
              ScopeSeed is designed as a responsive browser-based application,
              for desktop, tablet and mobile.
            </Heading>
            <details className="installation">
              <summary>
                Installation guidance{" "}
                <span className="planned">Browser support</span>
              </summary>
              <p>
                ScopeSeed includes PWA manifest and service worker resources.
                When installation is available, supported browsers may offer an
                install action or an “Add to Home Screen” option.
              </p>
              <p>
                Installation availability varies by browser and hosting context.
                No App Store or Google Play app is available.{" "}
                <Link to={routes.download.href}>
                  Explore device and browser guidance.
                </Link>
              </p>
            </details>
          </div>
          <DevicePreview />
        </div>
      </section>

      <section
        className="section trust-section container"
        id="privacy"
        tabIndex={-1}
      >
        <div>
          <span className="trust-symbol" aria-hidden="true">
            ◇
          </span>
          <Heading
            eyebrow="Clear about what we do"
            title="Your project. Your information."
          />
        </div>
        <div className="trust-copy">
          <p className="lead">
            Good decisions start with information you can inspect.
          </p>
          <ul className="trust-list">
            <li>
              <strong>Exact source evidence.</strong> These examples connect
              findings to the client’s actual words.
            </li>
            <li>
              <strong>Transparent uncertainty.</strong> Missing decisions stay
              visible. Review every output with a person before using it.
            </li>
            <li>
              <strong>No account for this homepage.</strong> The examples are
              predefined; they do not accept or store client requests.
            </li>
          </ul>
          <p className="small-note">
            The independent workspace supports personalization, evidence review,
            editable briefs, deliverables, questions and final copying. Live
            analysis is not connected yet.
          </p>
          <Link to={routes.help.href} className="text-link">
            Help & common questions
          </Link>
        </div>
      </section>

      <section className="help-section container" id="help" tabIndex={-1}>
        <h2>A few useful answers.</h2>
        <div className="faq-list">
          <details>
            <summary>Is the example analyzing my request?</summary>
            <p>
              No. Every demonstration on this page uses predefined sample
              content. Live request analysis is not connected to the workspace.
            </p>
          </details>
          <details>
            <summary>What should I do with unclear requirements?</summary>
            <p>
              Ask the client a specific question, agree on the answer and update
              the brief before committing to scope or a deadline.
            </p>
          </details>
          <details>
            <summary>Can I start a project or install ScopeSeed yet?</summary>
            <p>
              The public website and independent project workspace are
              available without an account. Install support depends on the
              browser and hosting environment.
            </p>
          </details>
        </div>
      </section>

      <section className="final-cta" id="get-started" tabIndex={-1}>
        <div className="container final-inner">
          <span className="eyebrow">A better beginning</span>
          <h2>
            Bring your next project
            <br />
            <em>into focus.</em>
          </h2>
          <p>
            Start with a client message. Leave with a clearer understanding of
            what needs to be done.
          </p>
          <Actions />
          <div className="availability" role="note">
            <strong>Your project workspace is available.</strong>
            <span>
              For now, explore the example above to see how ScopeSeed will
              work.
            </span>
          </div>
        </div>
      </section>
    </>
  );
}
