// GoatCounter custom-event helper.
// The script in index.html loads async and may be blocked or absent
// (e.g. localhost, ad blockers) — always guard.
export const track = (path) => {
  if (window.goatcounter?.count) {
    window.goatcounter.count({ path, title: path, event: true });
  }
};

// For things that happen as the page opens, before the counter has loaded
export const trackOnLoad = (path) => {
  const send = () => track(path);
  if (document.readyState === 'complete') { send(); return () => {}; }
  window.addEventListener('load', send, { once: true });
  return () => window.removeEventListener('load', send);
};
