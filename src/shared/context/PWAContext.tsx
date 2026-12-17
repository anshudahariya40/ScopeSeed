import {
  createContext,
  useContext,
  useEffect,
  useState,
  useRef,
  type ReactNode,
} from "react";

interface InstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: "accepted" | "dismissed"; platform: string }>;
}

interface PWAContextValue {
  installAvailable: boolean;
  isInstalled: boolean;
  isOnline: boolean;
  updateAvailable: boolean;
  install: () => Promise<"accepted" | "dismissed" | "unavailable">;
  applyUpdate: () => void;
}

const PWAContext = createContext<PWAContextValue | null>(null);

export function PWAProvider({ children }: { children: ReactNode }) {
  const [installEvent, setInstallEvent] = useState<InstallPromptEvent | null>(
    null,
  );
  const installPending = useRef(false);
  const [isInstalled, setIsInstalled] = useState(
    matchMedia("(display-mode: standalone)").matches,
  );
  const [isOnline, setIsOnline] = useState(navigator.onLine);
  const [waitingWorker, setWaitingWorker] = useState<ServiceWorker | null>(
    null,
  );

  useEffect(() => {
    const onInstallPrompt = (event: Event) => {
      event.preventDefault();
      setInstallEvent(event as InstallPromptEvent);
    };
    const onInstalled = () => {
      setIsInstalled(true);
      setInstallEvent(null);
    };
    const onOnline = () => setIsOnline(true);
    const onOffline = () => setIsOnline(false);
    window.addEventListener("beforeinstallprompt", onInstallPrompt);
    window.addEventListener("appinstalled", onInstalled);
    window.addEventListener("online", onOnline);
    window.addEventListener("offline", onOffline);
    return () => {
      window.removeEventListener("beforeinstallprompt", onInstallPrompt);
      window.removeEventListener("appinstalled", onInstalled);
      window.removeEventListener("online", onOnline);
      window.removeEventListener("offline", onOffline);
    };
  }, []);

  useEffect(() => {
    if (!("serviceWorker" in navigator) || !import.meta.env.PROD) return;
    let registration: ServiceWorkerRegistration | undefined;
    navigator.serviceWorker
      .register("/sw.js")
      .then((nextRegistration) => {
        registration = nextRegistration;
        if (nextRegistration.waiting)
          setWaitingWorker(nextRegistration.waiting);
        nextRegistration.addEventListener("updatefound", () => {
          const worker = nextRegistration.installing;
          if (!worker) return;
          worker.addEventListener("statechange", () => {
            if (
              worker.state === "installed" &&
              navigator.serviceWorker.controller
            ) {
              setWaitingWorker(worker);
            }
          });
        });
      })
      .catch(() => {
        /* Registration failures are handled by the settings interface. */
      });
    return () => {
      void registration;
    };
  }, []);

  useEffect(() => {
    if (!("serviceWorker" in navigator)) return;
    const reload = () => {
      try {
        if (sessionStorage.getItem("briefready-pwa-update-reload") === "1") {
          sessionStorage.removeItem("briefready-pwa-update-reload");
          window.location.reload();
        }
      } catch {
        /* Storage may be unavailable in private browsing. */
      }
    };
    navigator.serviceWorker.addEventListener("controllerchange", reload);
    return () =>
      navigator.serviceWorker.removeEventListener("controllerchange", reload);
  }, []);

  const install = async () => {
    if (!installEvent || installPending.current) return "unavailable" as const;
    installPending.current = true;
    setInstallEvent(null); // Browser install prompts are single-use, including dismissal.
    try {
      await installEvent.prompt();
      const choice = await installEvent.userChoice;
      return choice.outcome;
    } catch {
      return "unavailable" as const;
    } finally {
      installPending.current = false;
    }
  };

  const applyUpdate = () => {
    if (!waitingWorker) return;
    if (
      !window.confirm(
        "Reload to apply the update? Copy unsaved work before continuing.",
      )
    )
      return;
    try {
      sessionStorage.setItem("briefready-pwa-update-reload", "1");
    } catch {
      /* Reload remains available without session storage. */
    }
    waitingWorker.postMessage({ type: "SKIP_WAITING" });
  };

  const value: PWAContextValue = {
    installAvailable: installEvent !== null,
    isInstalled,
    isOnline,
    updateAvailable: waitingWorker !== null,
    install,
    applyUpdate,
  };
  return <PWAContext.Provider value={value}>{children}</PWAContext.Provider>;
}

// eslint-disable-next-line react-refresh/only-export-components
export function usePWA() {
  const context = useContext(PWAContext);
  if (!context) throw new Error("PWAProvider is required");
  return context;
}
