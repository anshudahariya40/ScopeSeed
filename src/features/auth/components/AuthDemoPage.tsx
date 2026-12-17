import { useEffect, useRef } from "react";
import { useLocation } from "react-router-dom";
import { Auth } from "../pages/Auth";
import { DemoAccess } from "./DemoAccess";

// Frontend-owned composition: Auth and its password handlers remain untouched.
export function AuthDemoPage({ mode }: { mode: "login" | "register" }) {
  const location = useLocation();
  const wrapper = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (location.hash === "#demo-access") {
      const section =
        wrapper.current?.querySelector<HTMLElement>("#demo-access");
      section?.scrollIntoView({ block: "center" });
      section?.focus({ preventScroll: true });
    }
  }, [location.hash]);
  return (
    <div className="auth-demo-page" ref={wrapper}>
      <Auth mode={mode} />
      <div className="auth-demo-extension">
        <DemoAccess key={location.search} />
      </div>
    </div>
  );
}
