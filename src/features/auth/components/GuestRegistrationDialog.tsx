import type { RefObject } from "react";
import { Link } from "react-router-dom";
import { routes } from "../../../app/routes";

export function GuestRegistrationDialog({
  dialogRef,
  onClose,
}: {
  dialogRef: RefObject<HTMLDialogElement | null>;
  onClose: () => void;
}) {
  return (
    <dialog
      ref={dialogRef}
      className="guest-registration-dialog"
      aria-labelledby="guest-registration-title"
      aria-describedby="guest-registration-description"
      onCancel={(event) => {
        event.preventDefault();
        onClose();
      }}
    >
      <h2 id="guest-registration-title">Keep building clarity.</h2>
      <p id="guest-registration-description">
        You have used your free analysis. Sign in or create an account to
        analyze another request. Your entered request is kept in this tab.
      </p>
      <div className="actions">
        <Link className="button primary" to={routes.register.href}>
          Create Account
        </Link>
        <Link className="button secondary" to={routes.login.href}>
          Sign In
        </Link>
        <Link className="button secondary" to="/demo">
          Try Demo
        </Link>
        <button
          className="button secondary"
          type="button"
          onClick={onClose}
          autoFocus
        >
          Cancel
        </button>
      </div>
    </dialog>
  );
}
