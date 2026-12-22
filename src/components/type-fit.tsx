import { useLayoutEffect } from "react";

/** Root type size from the live frame, so copy fits the discovered aspect ratio. */
export function TypeFit() {
  useLayoutEffect(() => {
    const apply = () => {
      const view = window.visualViewport;
      const w = Math.max(view?.width ?? window.innerWidth, 1);
      const h = Math.max(view?.height ?? window.innerHeight, 1);
      const aspect = w / h;
      const content = Math.max(w - 48, 240);
      let px = content / 19;
      if (aspect < 0.56) px *= 1.06;
      else if (aspect < 0.75) px *= 1.02;
      else if (aspect > 1.7) px *= 0.86;
      else if (aspect > 1.25) px *= 0.92;
      if (h < 680) px *= 0.94;
      const cap = aspect < 0.7 ? 26 : aspect < 1.2 ? 20 : 18;
      px = Math.min(cap, Math.max(15, px)) * 0.75;
      document.documentElement.style.fontSize = `${px.toFixed(2)}px`;
    };
    apply();
    window.addEventListener("resize", apply);
    window.addEventListener("orientationchange", apply);
    window.visualViewport?.addEventListener("resize", apply);
    return () => {
      window.removeEventListener("resize", apply);
      window.removeEventListener("orientationchange", apply);
      window.visualViewport?.removeEventListener("resize", apply);
    };
  }, []);
  return null;
}
