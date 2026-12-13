import { Link, NavLink } from "react-router-dom";
import { useEffect, useRef, useState } from "react";
import { Logo } from "./shared";
import { useTheme } from "../context/ThemeContext";
import { routes } from "../config/routes";
const links = [
  ["Home", routes.home.href],
  ["How It Works", routes.how.href],
  ["Examples", routes.examples.href],
  ["Download", routes.download.href],
  ["Help", routes.help.href],
];
export function PublicHeader() {
  const { appearance, setAppearance } = useTheme();
  const [open, setOpen] = useState(false);
  const menuButton = useRef<HTMLButtonElement>(null);
  const nav = useRef<HTMLElement>(null);
  useEffect(() => {
    if (open) nav.current?.querySelector("a")?.focus();
    const close = (event: KeyboardEvent) => {
      if (event.key === "Escape" && open) {
        setOpen(false);
        menuButton.current?.focus();
      }
    };
    const resize = () => {
      if (window.innerWidth > 1000) setOpen(false);
    };
    document.addEventListener("keydown", close);
    window.addEventListener("resize", resize);
    return () => {
      document.removeEventListener("keydown", close);
      window.removeEventListener("resize", resize);
    };
  }, [open]);
  return (
    <header className="site-header">
      <div className="header-inner">
        <Logo />
        <nav
          ref={nav}
          className={open ? "public-nav open" : "public-nav"}
          id="public-navigation"
          aria-label="Main navigation"
          onBlur={(e) => {
            if (
              open &&
              !e.currentTarget.contains(e.relatedTarget) &&
              e.relatedTarget !== menuButton.current
            )
              setOpen(false);
          }}
        >
          {links.map(([label, href]) => (
            <NavLink to={href} key={href} end onClick={() => setOpen(false)}>
              {label}
            </NavLink>
          ))}
        </nav>
        <div className="header-controls">
          <label className="appearance">
            <span className="appearance-icon" aria-hidden="true">
              &#9680;
            </span>
            <span className="sr-only">Appearance</span>
            <select
              aria-label="Appearance"
              value={appearance}
              onChange={(event) =>
                setAppearance(event.target.value as "light" | "dark" | "system")
              }
            >
              <option value="system">System</option>
              <option value="light">Light</option>
              <option value="dark">Dark</option>
            </select>
          </label>
          <Link className="button primary header-start" to={routes.start.href}>
            Get Started
          </Link>
          <button
            className="menu-toggle"
            ref={menuButton}
            aria-expanded={open}
            aria-controls="public-navigation"
            onClick={() => setOpen(!open)}
          >
            {open ? "Close" : "Menu"}
          </button>
        </div>
      </div>
    </header>
  );
}
