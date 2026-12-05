if (process.env.NODE_ENV === "production" && "serviceWorker" in navigator) {
   window.addEventListener("load", async () => {
      await navigator.serviceWorker.register("/service-worker.js");
   });
}
