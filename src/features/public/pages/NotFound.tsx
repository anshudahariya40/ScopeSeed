import { Link } from "react-router-dom";
import { routes } from "../../../app/routes";
export function NotFound() {
  return (
    <section className="container section page-not-found">
      <span className="eyebrow">Let’s get you back on track</span>
      <h1>This page isn’t available.</h1>
      <p>
        The requested public page is unavailable. Workspace routes remain
        available, and you can continue through the public guides or examples.
      </p>
      <div className="actions">
        <Link className="button primary" to={routes.home.href}>
          Return Home
        </Link>
        <Link className="button secondary" to={routes.help.href}>
          Visit Help
        </Link>
      </div>
    </section>
  );
}
