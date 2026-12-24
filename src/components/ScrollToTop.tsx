import { useEffect } from "react";
import { useLocation } from "react-router-dom";

/**
 * Resets scroll to the top on route change (SPA navigations keep scroll otherwise).
 * With a #hash (e.g. /#contact from a sub-page footer) it scrolls to that section
 * instead, retrying briefly because lazy pages render after the route changes.
 */
const ScrollToTop = () => {
  const { pathname, hash } = useLocation();
  useEffect(() => {
    if (!hash) {
      window.scrollTo({ top: 0, behavior: "auto" });
      return;
    }
    let tries = 0;
    let timer: number | undefined;
    const go = () => {
      const el = document.getElementById(decodeURIComponent(hash.slice(1)));
      if (el) el.scrollIntoView({ behavior: "auto" });
      else if (tries++ < 20) timer = window.setTimeout(go, 100);
    };
    go();
    return () => window.clearTimeout(timer);
  }, [pathname, hash]);
  return null;
};

export default ScrollToTop;
