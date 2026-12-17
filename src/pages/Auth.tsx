import { useLayoutEffect, useState, type FormEvent } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  ArrowLeft,
  BriefcaseBusiness,
  Check,
  KeyRound,
  Phone,
  UserRound,
} from "lucide-react";
import { Logo } from "../components/shared";
import { useTheme } from "../context/ThemeContext";
import { BRAND } from "../config/brand";
import { routes } from "../config/routes";
import { normalizePhoneNumber, requestOtp, verifyOtp } from "../utils/auth";
import "../styles/auth.css";

type AuthMode = "login" | "register";
type AccountRole = "client" | "user";

export function Auth({ mode }: { mode: AuthMode }) {
  const navigate = useNavigate();
  const { appearance, setAppearance } = useTheme();
  const [role, setRole] = useState<AccountRole>("client");
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [otpRequested, setOtpRequested] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const isRegister = mode === "register";

  useLayoutEffect(() => {
    document.title = `${isRegister ? "Create account" : "Sign in"} | ${BRAND.name}`;
  }, [isRegister]);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (submitting) return;
    setError("");
    setMessage("");
    const data = new FormData(event.currentTarget);
    const phoneInput = otpRequested
      ? phone
      : String(data.get("phone") ?? "").trim();
    const nameInput = isRegister
      ? otpRequested
        ? name
        : String(data.get("name") ?? "").trim()
      : "";
    const code = String(data.get("code") ?? "").trim();
    const normalizedPhone = normalizePhoneNumber(phoneInput);

    if (!normalizedPhone) {
      setError("Enter a valid 10-digit Indian mobile number starting with 6-9. Do not include +91.");
      return;
    }

    setSubmitting(true);
    try {
      if (!otpRequested) {
        if (isRegister && !nameInput) {
          setError("Enter your name.");
          return;
        }
        await requestOtp(normalizedPhone);
        setPhone(normalizedPhone);
        setOtpRequested(true);
        setMessage("TextBee accepted the SMS request. Delivery may take a few minutes.");
        return;
      }
      if (!/^\d{6}$/.test(code)) {
        setError("Enter the 6-digit code.");
        return;
      }
      await verifyOtp({
        phone,
        code,
        mode,
        name: isRegister ? nameInput : undefined,
        role: role === "client" ? "client" : "freelancer",
      });
      setMessage(isRegister ? "Account created successfully." : "Signed in successfully.");
      window.setTimeout(() => navigate("/welcome"), 500);
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "The request could not be completed.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="auth-page">
      <header className="auth-header">
        <div className="auth-header-inner">
          <Logo />
          <div className="auth-header-actions">
            <Link className="auth-back" to={routes.home.href}>
              <ArrowLeft size={18} aria-hidden="true" />
              Back to website
            </Link>
            <label className="auth-appearance">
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
          </div>
        </div>
      </header>

      <main className="auth-main">
        <section className="auth-shell" aria-labelledby="auth-title">
          <aside className="auth-story">
            <span className="auth-eyebrow">Clarity before creation</span>
            <h1>A clearer start.<br /><em>Your way of working.</em></h1>
            <p>Keep requirements, evidence and open decisions together.</p>
            <div className="auth-benefits">
              {["Editable briefs", "Source evidence", "Clear deliverables", "Focused questions"].map((text) => (
                <span key={text}><Check size={16} aria-hidden="true" />{text}</span>
              ))}
            </div>
          </aside>

          <div className="auth-card">
            <div className="auth-card-heading">
              <span className="auth-mode-label">{isRegister ? "Get started" : "Welcome back"}</span>
              <h2 id="auth-title">{isRegister ? "Create your account" : "Sign in to ScopeSeed"}</h2>
              <p>{isRegister ? "Choose your account type and set up your workspace." : "Enter your details to continue."}</p>
            </div>

            <fieldset className="auth-role">
              <legend>Continue as</legend>
              <div className="auth-role-grid">
                <button
                  type="button"
                  className={role === "client" ? "selected" : ""}
                  aria-pressed={role === "client"}
                  onClick={() => setRole("client")}
                >
                  <BriefcaseBusiness size={20} />
                  <span><strong>I am hiring</strong><small>Manage a project</small></span>
                  {role === "client" && <Check className="auth-role-check" size={14} />}
                </button>
                <button
                  type="button"
                  className={role === "user" ? "selected" : ""}
                  aria-pressed={role === "user"}
                  onClick={() => setRole("user")}
                >
                  <UserRound size={20} />
                  <span><strong>I am freelancer</strong><small>Build and deliver</small></span>
                  {role === "user" && <Check className="auth-role-check" size={14} />}
                </button>
              </div>
            </fieldset>

            <form className="auth-form" onSubmit={submit}>
              {isRegister && (
                <label>
                  <span>Full name</span>
                  <div className="auth-input">
                    <UserRound size={18} aria-hidden="true" />
                    <input
                      name="name"
                      type="text"
                      autoComplete="name"
                      placeholder="Your name"
                      value={name}
                      onChange={(event) => setName(event.target.value)}
                      required
                      disabled={otpRequested}
                    />
                  </div>
                </label>
              )}
              <label>
                <span>Phone number</span>
                <div className="auth-input auth-phone-input">
                  <Phone size={18} aria-hidden="true" />
                  <span className="auth-country-code" aria-label="Country code +91">+91</span>
                  <input
                    name="phone"
                    type="tel"
                    inputMode="numeric"
                    autoComplete="tel-national"
                    pattern="[6-9][0-9]{9}"
                    placeholder="9876543210"
                    title="Enter 10 digits starting with 6-9. The +91 country code is added automatically."
                    value={otpRequested ? phone.slice(3) : phone}
                    onChange={(event) => {
                      const raw = event.target.value.trim().replace(/[\s().-]/g, "");
                      const digits = raw.replace(/\D/g, "");
                      const nationalNumber = raw.startsWith("+91")
                        ? digits.slice(2)
                        : digits.length === 12 && digits.startsWith("91")
                          ? digits.slice(2)
                          : digits;
                      setPhone(nationalNumber.slice(0, 10));
                    }}
                    required
                    disabled={otpRequested}
                  />
                </div>
              </label>
              {otpRequested && (
                <label>
                  <span>One-time code</span>
                  <div className="auth-input">
                    <KeyRound size={18} aria-hidden="true" />
                    <input name="code" type="text" inputMode="numeric" autoComplete="one-time-code" pattern="[0-9]{6}" maxLength={6} placeholder="6-digit code" required autoFocus />
                  </div>
                </label>
              )}
              {error && <p className="auth-message error" role="alert">{error}</p>}
              {message && <p className="auth-message success" role="status">{message}</p>}
              <button className="auth-submit" type="submit">
                {submitting ? "Please wait..." : otpRequested ? "Verify code" : isRegister ? "Send verification code" : "Send sign-in code"}
              </button>
            </form>

            <p className="auth-switch">
              {isRegister ? "Already have an account?" : "New to ScopeSeed?"}{" "}
              <Link to={isRegister ? routes.login.href : routes.register.href}>
                {isRegister ? "Sign in" : "Create an account"}
              </Link>
            </p>
          </div>
        </section>
      </main>
    </div>
  );
}
