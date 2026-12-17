import { useLayoutEffect } from "react";
import { Outlet, useLocation } from "react-router-dom";
import { PublicHeader } from "./PublicHeader";
import { PublicFooter } from "./PublicFooter";
import { routes } from "../config/routes";
import { BRAND } from "../config/brand";

export function PublicLayout() {
  const location = useLocation();
  useLayoutEffect(() => {
    const page = [
      routes.home,
      routes.how,
      routes.examples,
      routes.download,
      routes.help,
      routes.report,
    ].find((route) => route.href === location.pathname);
    document.title = `${page?.title ?? "Page not found"} | ${BRAND.name}`;
    const target = location.hash
      ? document.getElementById(decodeURIComponent(location.hash.slice(1)))
      : document.querySelector<HTMLElement>("main h1");
    if (target) {
      target.setAttribute("tabindex", "-1");
      target.focus({ preventScroll: true });
    }
    if (location.hash && target)
      target.scrollIntoView({ behavior: "instant", block: "start" });
    else window.scrollTo({ top: 0, left: 0, behavior: "instant" });
  }, [location.pathname, location.hash, location.key]);

  return (
    <>
      <a className="skip-link" href="#main">
        Skip to content
      </a>
      <PublicHeader key={location.pathname} />
      <main id="main" tabIndex={-1}>
        <Outlet />
      </main>
      <PublicFooter />
    </>
  );
}
