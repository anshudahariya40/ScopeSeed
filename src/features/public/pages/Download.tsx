import { useState } from "react";
import { Link } from "react-router-dom";
import {
  Download as DownloadIcon,
  Globe2,
  Monitor,
  Tablet,
  Smartphone,
} from "lucide-react";
import { DevicePreview } from "../components/HomeDemos";
import { routes } from "../../../app/routes";
import { usePWA } from "../../../shared/context/PWAContext";
import "../styles/download.css";

const devices = [
  {
    name: "Desktop",
    Icon: Monitor,
    heading: "Room to see the whole picture.",
    description:
      "Read the original request alongside its findings. A larger screen gives the example documents room to breathe.",
    note: "Use a current browser with JavaScript enabled. Keyboard navigation is available throughout the public pages.",
  },
  {
    name: "Tablet",
    Icon: Tablet,
    heading: "A comfortable view for your next conversation.",
    description:
      "Move between the request, evidence and outputs with touch-friendly controls. The layout adjusts to your available space.",
    note: "Rotate your tablet or adjust text size to suit your reading. The public pages reflow without requiring a separate app.",
  },
  {
    name: "Mobile",
    Icon: Smartphone,
    heading: "A clearer starting point, close at hand.",
    description:
      "Explore one finding at a time, switch output tabs and read the guidance in a sequential layout made for smaller screens.",
    note: "Use the Menu button for page navigation. The appearance selector remains available in the header.",
  },
];
const platforms = [
  {
    name: "Windows",
    text: "Open ScopeSeed in a current browser such as Edge, Chrome or Firefox. Bookmark the page for easy return. There is no EXE installer to download.",
  },
  {
    name: "macOS",
    text: "Open ScopeSeed in a current browser such as Safari, Chrome or Firefox. Bookmark the page for later. There is no dedicated macOS installer.",
  },
  {
    name: "Android",
    text: "Open the hosted ScopeSeed address in your mobile browser. If the browser exposes Install App or Add to Home Screen, use that control. No APK is available.",
  },
  {
    name: "iPhone and iPad",
    text: "Open ScopeSeed in Safari. If installation is supported, use Share, then Add to Home Screen. There is no App Store app.",
  },
];
export function Download() {
  const { installAvailable, isInstalled, install } = usePWA();
  const [installStatus, setInstallStatus] = useState("");
  const [selected, setSelected] = useState(0);
  const device = devices[selected];
  const Icon = device.Icon;
  async function installScopeSeed() {
    const result = await install();
    setInstallStatus(
      result === "accepted"
        ? "The browser accepted the installation request."
        : result === "dismissed"
          ? "Installation was dismissed."
          : "Installation is not available through this browser.",
    );
  }
  return (
    <div className="download-page">
      <section className="container page-intro">
        <span className="eyebrow">A browser. A little more clarity.</span>
        <h1>
          Your workspace. <br />
          <em>Wherever you work.</em>
        </h1>
        <p>
          Access ScopeSeed through a responsive experience designed for your
          devices.
        </p>
        <Link className="button primary" to={routes.examples.href}>
          <Globe2 size={19} aria-hidden="true" />
          Continue in Browser
        </Link>
        <span className="page-note">
          Opens the interactive examples. Independent workspace tools are
          available separately.
        </span>
      </section>
      <section className="device-showcase">
        <div className="container device-showcase-inner">
          <div className="device-description" aria-live="polite">
            <Icon size={36} strokeWidth={1.4} aria-hidden="true" />
            <span className="eyebrow">{device.name} experience</span>
            <h2>{device.heading}</h2>
            <p>{device.description}</p>
            <p className="device-usage-note">{device.note}</p>
          </div>
          <DevicePreview selected={selected} onSelect={setSelected} />
        </div>
      </section>
      <section className="container platform-section">
        <div className="platform-intro">
          <span className="eyebrow">Open in your browser today</span>
          <h2>
            Your device. <br />
            Your familiar way in.
          </h2>
          <p>
            The public website requires a browser with JavaScript and a
            connection to its host. No installation or account is required to
            explore the examples.
          </p>
          <p>
            Browser features differ across operating systems. If a control does
            not work, try an updated browser and check that JavaScript is
            enabled.
          </p>
        </div>
        <div className="platform-guides">
          {platforms.map((platform) => (
            <details key={platform.name}>
              <summary>{platform.name}</summary>
              <p>{platform.text}</p>
            </details>
          ))}
        </div>
      </section>
      <section className="container installation-status">
        <div>
          <span className="eyebrow">Installation status</span>
          <h2>
            Browser access now. <br />
            <em>
              {isInstalled
                ? "Running as an installed app."
                : installAvailable
                  ? "Installation is available."
                  : "Use browser installation guidance."}
            </em>
          </h2>
        </div>
        <div>
          <p>
            A Progressive Web App (PWA) is a website that can offer app-like
            installation when the site and browser support it. ScopeSeed now
            includes manifest, icon and production service worker support.
          </p>
          <ul className="plain-checklist">
            <li>
              {installAvailable
                ? "A browser installation action is available."
                : "A programmatic install button may be unavailable in this browser."}
            </li>
            <li>Cross-device project synchronization is not implemented.</li>
            <li>
              No application has been published to Google Play or the App Store.
            </li>
          </ul>
          {!isInstalled && installAvailable ? (
            <button
              className="button primary"
              type="button"
              onClick={installScopeSeed}
            >
              <DownloadIcon size={19} aria-hidden="true" />
              Install ScopeSeed
            </button>
          ) : null}
          {installStatus ? <p role="status">{installStatus}</p> : null}
          <Link className="text-link" to="/help#installation">
            Read installation help
          </Link>
        </div>
      </section>
    </div>
  );
}
