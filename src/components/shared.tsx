import { ArrowRight, Play } from "lucide-react";
import { Link } from "react-router-dom";
import { useRef, type ReactNode } from "react";
import {
  statusIcons,
  statusLabels,
  type Status,
} from "../data/homepageExamples";
import { routes } from "../config/routes";
import { BRAND } from "../config/brand";
export function Logo() {
  return (
    <Link className="brand" to={routes.home.href} aria-label={`${BRAND.name} home`}>
      <svg
        width="31"
        height="35"
        viewBox="0 0 31 35"
        fill="none"
        aria-hidden="true"
      >
        <path d="M4 4h14l9 9v18H4z" stroke="currentColor" strokeWidth="2" />
        <path
          d="M18 4v9h9M10 19l4 4 8-8M10 28h12"
          stroke="currentColor"
          strokeWidth="2"
        />
      </svg>
      <span>
        Scope<span className="brand-light">Seed</span>
        <span className="brand-dot">.</span>
      </span>
    </Link>
  );
}
export function StatusLabel({ status }: { status: Status }) {
  return (
    <span className={`status ${status}`}>
      <span aria-hidden="true">{statusIcons[status]}</span>{" "}
      {statusLabels[status]}
    </span>
  );
}
export function Actions() {
  return (
    <div className="actions">
      <Link className="button primary" to={routes.start.href}>
        Get Started <ArrowRight size={17} aria-hidden="true" />
      </Link>
      <Link className="button secondary" to="/demo">
        <Play size={16} aria-hidden="true" /> Try Interactive Demo
      </Link>
    </div>
  );
}
export function Heading({
  eyebrow,
  title,
  children,
}: {
  eyebrow: string;
  title: string;
  children?: ReactNode;
}) {
  return (
    <div className="section-heading">
      <span className="eyebrow">{eyebrow}</span>
      <h2>{title}</h2>
      {children && <p>{children}</p>}
    </div>
  );
}
export function Tabs({
  id,
  labels,
  selected,
  onSelect,
  children,
}: {
  id: string;
  labels: string[];
  selected: number;
  onSelect: (index: number) => void;
  children: ReactNode;
}) {
  const refs = useRef<(HTMLButtonElement | null)[]>([]);
  return (
    <>
      <div className="tabs" role="tablist" aria-label={id.replaceAll("-", " ")}>
        {labels.map((label, i) => (
          <button
            key={label}
            ref={(el) => {
              refs.current[i] = el;
            }}
            type="button"
            role="tab"
            id={`${id}-tab-${i}`}
            aria-selected={selected === i}
            aria-controls={`${id}-panel`}
            tabIndex={selected === i ? 0 : -1}
            onClick={() => onSelect(i)}
            onKeyDown={(event) => {
              let next = i;
              if (event.key === "ArrowRight") next = (i + 1) % labels.length;
              else if (event.key === "ArrowLeft")
                next = (i - 1 + labels.length) % labels.length;
              else if (event.key === "Home") next = 0;
              else if (event.key === "End") next = labels.length - 1;
              else return;
              event.preventDefault();
              onSelect(next);
              refs.current[next]?.focus();
            }}
          >
            {label}
          </button>
        ))}
      </div>
      <div
        role="tabpanel"
        id={`${id}-panel`}
        aria-labelledby={`${id}-tab-${selected}`}
        tabIndex={0}
      >
        {children}
      </div>
    </>
  );
}
