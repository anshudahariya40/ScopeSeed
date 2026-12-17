import { Link } from "react-router-dom";
import { Logo } from "./shared";
import { routes } from "../config/routes";
import { BRAND } from "../config/brand";
export function PublicFooter() {
  return (
    <footer className="site-footer">
      <div className="container footer-top">
        <div>
          <Logo />
          <p>{BRAND.tagline}</p>
          <span className="small-note">From client request to shared understanding.</span>
        </div>
        <nav aria-label="Footer product navigation">
          <strong>Explore</strong>
          <Link to={routes.home.href}>Home</Link>
          <Link to={routes.how.href}>How It Works</Link>
          <Link to={routes.examples.href}>Interactive Examples</Link>
          <Link to={routes.start.href}>Get Started</Link>
        </nav>
        <nav aria-label="Footer support navigation">
          <strong>Good to know</strong>
          <Link to={routes.download.href}>Installation guidance</Link>
          <Link to={routes.help.href}>Help</Link>
          <Link to={routes.login.href}>Sign In</Link>
          <Link to={routes.privacy.href}>Privacy</Link>
        </nav>
        <div className="footer-signoff">
          Less ambiguity.
          <br />
          <em>More possibility.</em>
        </div>
      </div>
      <div className="container footer-bottom">
        <span>© {new Date().getFullYear()} {BRAND.name}</span>
        <span>Built for clearer conversations.</span>
      </div>
    </footer>
  );
}
