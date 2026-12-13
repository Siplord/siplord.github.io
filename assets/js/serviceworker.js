if ("serviceWorker" in navigator) {
  window.addEventListener("load", async function () {
    try {
      const registration = await navigator.serviceWorker.register("/sw.js");
      console.log("SW registered:", registration);

      // Try to update registration immediately to pick up new SW
      try {
        registration.update();
      } catch (e) {
        /* best-effort */
      }

      // If a worker is already waiting, activate it immediately (no prompt)
      if (registration.waiting) {
        try {
          registration.waiting.postMessage({ type: "SKIP_WAITING" });
        } catch (e) {
          console.error("Failed to message waiting SW", e);
        }
      }

      // Listen for updates found (installing worker)
      registration.addEventListener("updatefound", () => {
        const newWorker = registration.installing;
        if (!newWorker) return;
        newWorker.addEventListener("statechange", () => {
          if (
            newWorker.state === "installed" &&
            navigator.serviceWorker.controller
          ) {
            // New update available - activate it immediately
            try {
              registration.waiting &&
                registration.waiting.postMessage({ type: "SKIP_WAITING" });
            } catch (e) {
              console.error("Failed to message installing SW", e);
            }
          }
        });
      });

      // When the active service worker changes, reload so the new one takes control.
      // Prevent infinite reload loops by checking a session flag.
      navigator.serviceWorker.addEventListener("controllerchange", () => {
        if (sessionStorage.getItem("sw-reloading")) return;
        sessionStorage.setItem("sw-reloading", "1");
        console.log("SW controller changed - reloading");
        try {
          window.location.reload();
        } catch (e) {
          console.error("Reload after SW controller change failed", e);
        }
      });
    } catch (err) {
      console.log("SW registration failed:", err);
    }
  });
}