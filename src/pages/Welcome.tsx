import { useLayoutEffect, useRef, useState, type CSSProperties } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  ArrowLeft,
  ArrowRight,
  Check,
  Monitor,
  Moon,
  Sun,
} from "lucide-react";
import { Logo } from "../components/shared";
import { useTheme } from "../context/ThemeContext";
import { useWorkspacePreferences } from "../context/PreferencesContext";
import {
  generalIdentity,
  workingIdentityByRole,
  workingIdentityOptions,
} from "../data/workingIdentities";
import type { WorkingIdentity } from "../types/preferences";
import { routes } from "../config/routes";
import { BRAND } from "../config/brand";
import "../styles/onboarding.css";

const appearanceOptions = [
  { value: "light", label: "Light", icon: Sun },
  { value: "dark", label: "Dark", icon: Moon },
  { value: "system", label: "System", icon: Monitor },
] as const;

export function Welcome() {
  const headingRef = useRef<HTMLHeadingElement>(null);
  const navigate = useNavigate();
  const [handoffMessage, setHandoffMessage] = useState("");
  const { appearance, setAppearance } = useTheme();
  const {
    preferences,
    setRole,
    setDisplayName,
    completeOnboarding,
    resetPreferences,
  } = useWorkspacePreferences();

  useLayoutEffect(() => {
    document.title = `Personalize your workspace | ${BRAND.name}`;
    headingRef.current?.focus({ preventScroll: true });
  }, []);

  const roleConfig =
    preferences.role === "general"
      ? generalIdentity
      : workingIdentityByRole.get(preferences.role) ?? generalIdentity;
  const RoleIcon = roleConfig.icon;

  const greetingName = preferences.displayName.trim();
  const previewStyle = {
    "--role-accent": roleConfig.accent,
    "--role-accent-strong": roleConfig.accentStrong,
  } as CSSProperties;

  function chooseRole(role: WorkingIdentity) {
    setRole(role);
    setHandoffMessage("");
  }

  function enterWorkspace() {
    completeOnboarding();
    navigate(routes.workspace?.href ?? "/workspace");
  }

  function skipPersonalization() {
    resetPreferences();
    navigate(routes.workspace?.href ?? "/workspace");
  }

  return (
    <div className="onboarding-page">
      <a className="skip-link" href="#welcome-main">
        Skip to content
      </a>
      <header className="onboarding-header">
        <div className="onboarding-header-inner">
          <Logo />
          <div className="onboarding-header-actions">
            <Link
              className="back-link"
              to={routes.home.href}
              aria-label="Back to Website"
            >
              <ArrowLeft size={18} aria-hidden="true" />
              <span>Back to Website</span>
            </Link>
            <label className="onboarding-appearance">
              <span className="sr-only">Appearance</span>
              <select
                aria-label="Appearance"
                value={appearance}
                onChange={(event) =>
                  setAppearance(
                    event.target.value as "light" | "dark" | "system",
                  )
                }
              >
                {appearanceOptions.map((option) => (
                  <option key={option.value} value={option.value}>
                    {option.label}
                  </option>
                ))}
              </select>
            </label>
          </div>
        </div>
      </header>

      <main id="welcome-main" className="onboarding-main">
        <section className="onboarding-shell" aria-labelledby="welcome-title">
          <div className="personalization-panel">
            <span className="welcome-eyebrow">Personal workspace</span>
            <h1 id="welcome-title" ref={headingRef} tabIndex={-1}>
              Made for the way <em>you work.</em>
            </h1>
            <p className="welcome-description">
              Personalize your workspace to focus on what matters most to you.
            </p>

            <form
              className="personalization-form"
              onSubmit={(event) => {
                event.preventDefault();
                enterWorkspace();
              }}
            >
              <fieldset className="role-fieldset">
                <legend>
                  <span>How do you work?</span>
                  <small>Choose one working identity</small>
                </legend>
                <div className="role-grid">
                  {workingIdentityOptions.map((option) => {
                    const role = option.displayName.toLowerCase() as Exclude<
                      WorkingIdentity,
                      "general"
                    >;
                    const Icon = option.icon;
                    const selected = preferences.role === role;
                    return (
                      <label
                        className={`role-option${selected ? " selected" : ""}`}
                        key={role}
                        style={
                          {
                            "--role-accent": option.accent,
                            "--role-accent-strong": option.accentStrong,
                          } as CSSProperties
                        }
                      >
                        <input
                          type="radio"
                          name="working-identity"
                          value={role}
                          checked={selected}
                          onChange={() => chooseRole(role)}
                        />
                        <span className="role-icon" aria-hidden="true">
                          <Icon size={21} strokeWidth={1.8} />
                        </span>
                        <span className="role-copy">
                          <strong>{option.displayName}</strong>
                          <span>{option.description}</span>
                        </span>
                        <span className="role-check" aria-hidden="true">
                          {selected ? <Check size={15} /> : null}
                        </span>
                      </label>
                    );
                  })}
                </div>
              </fieldset>

              <div className="display-name-field">
                <label htmlFor="display-name">
                  What should we call you?
                  <span>Optional</span>
                </label>
                <p id="display-name-help">
                  Used to personalize your workspace greeting.
                </p>
                <input
                  id="display-name"
                  name="displayName"
                  type="text"
                  value={preferences.displayName}
                  maxLength={40}
                  autoComplete="nickname"
                  aria-describedby="display-name-help"
                  placeholder="Your preferred name"
                  onChange={(event) => {
                    setDisplayName(event.target.value);
                    setHandoffMessage("");
                  }}
                />
              </div>

              <fieldset className="appearance-fieldset">
                <legend>Appearance</legend>
                <div className="appearance-options">
                  {appearanceOptions.map((option) => {
                    const Icon = option.icon;
                    return (
                      <label
                        className={
                          appearance === option.value
                            ? "appearance-option selected"
                            : "appearance-option"
                        }
                        key={option.value}
                      >
                        <input
                          type="radio"
                          name="appearance"
                          value={option.value}
                          checked={appearance === option.value}
                          onChange={() => setAppearance(option.value)}
                        />
                        <Icon size={17} aria-hidden="true" />
                        <span>{option.label}</span>
                      </label>
                    );
                  })}
                </div>
              </fieldset>

              <div className="onboarding-actions">
                <button className="button onboarding-primary" type="submit">
                  Enter My Workspace
                  <ArrowRight size={18} aria-hidden="true" />
                </button>
                <button
                  className="button onboarding-secondary"
                  type="button"
                  onClick={skipPersonalization}
                >
                  Skip for now
                </button>
              </div>

              {handoffMessage ? (
                <p className="handoff-message" role="status">
                  {handoffMessage}
                </p>
              ) : null}
            </form>
          </div>

          <aside
            className="workspace-preview"
            style={previewStyle}
            aria-label="Workspace preview"
          >
            <div className="preview-topline">
              <span>Workspace preview</span>
              <span className="appearance-dot" aria-label={`${appearance} appearance`}>
                {appearance}
              </span>
            </div>
            <div className="preview-greeting">
              <span className="preview-role-icon" aria-hidden="true">
                <RoleIcon size={21} strokeWidth={1.8} />
              </span>
              <div>
                <span>{roleConfig.displayName} workspace</span>
                <h2>
                  {greetingName ? `Welcome, ${greetingName}` : roleConfig.greeting}
                </h2>
              </div>
            </div>
            <p className="preview-guidance">{roleConfig.guidance}</p>
            <div className="preview-priorities">
              <h3>Workspace priorities</h3>
              <ul>
                {roleConfig.priorities.map((priority) => (
                  <li key={priority}>
                    <Check size={15} aria-hidden="true" />
                    <span>{priority}</span>
                  </li>
                ))}
              </ul>
            </div>
            <div className="preview-shortcuts">
              <h3>Recommended shortcuts</h3>
              {roleConfig.recommendedShortcuts.map((shortcut) => (
                <button type="button" key={shortcut} disabled>
                  <span>{shortcut}</span>
                  <ArrowRight size={16} aria-hidden="true" />
                </button>
              ))}
            </div>
          </aside>
        </section>
      </main>
    </div>
  );
}
