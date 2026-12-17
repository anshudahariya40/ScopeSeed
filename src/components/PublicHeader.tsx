import { Menu, X, SunMoon } from "lucide-react";
import { Link, NavLink } from "react-router-dom";
import { useEffect, useRef, useState } from "react";
import { Logo } from "./shared";
import { useTheme } from "../context/ThemeContext";
import { routes } from "../config/routes";
const links = [
  ["Home", routes.home.href],
  ["How It Works", routes.how.href],
  ["Examples", routes.examples.href],
  ["Help", routes.help.href],
  ["Download", routes.download.href],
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
    const outside = (event: PointerEvent) => {
      if (open && event.target instanceof Node && !nav.current?.contains(event.target) && !menuButton.current?.contains(event.target)) setOpen(false);
    };
    const resize = () => {
      if (window.innerWidth > 1180) setOpen(false);
    };
    document.addEventListener("keydown", close);
    document.addEventListener("pointerdown", outside);
    window.addEventListener("resize", resize);
    return () => {
      document.removeEventListener("keydown", close);
      document.removeEventListener("pointerdown", outside);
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
          <div className="nav-account-actions">
            <NavLink className="button secondary" to={routes.login.href} onClick={() => setOpen(false)}>Sign In</NavLink>
            <Link className="button primary" to={routes.start.href} onClick={() => setOpen(false)}>Get Started</Link>
          </div>
        </nav>
        <div className="header-controls">
          <label className="appearance">
            <span className="appearance-icon" aria-hidden="true">
              <SunMoon size={19} />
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
          <button
            className="menu-toggle"
            ref={menuButton}
            aria-expanded={open}
            aria-controls="public-navigation"
            onClick={() => setOpen(!open)}
          >
            {open ? <X size={21} aria-hidden="true" /> : <Menu size={21} aria-hidden="true" />}
            <span className="sr-only">{open ? "Close menu" : "Open menu"}</span>
          </button>
        </div>
      </div>
    </header>
  );
}
