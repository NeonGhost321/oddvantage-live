/**
 * Ember & Bun — Smash Burger Scroll Story
 * React implementation of the detailed build prompt.
 *
 * A dark, full-screen, three-section scroll story where a single pre-rendered
 * film is drawn on a canvas and scrubbed by scroll position.
 */

import { useEffect, useRef, useState, useCallback } from "react";
import { Link } from "@tanstack/react-router";
import { asset } from "@/lib/asset";

/* ── Asset URLs (exact per spec) ───────────────────────────────────────── */
const CLIP_A =
  "https://d8j0ntlcm91z4.cloudfront.net/user_38xzZboKViGWJOttwIXH07lWA1P/hf_20261212_185835_f1253cbc-996a-490c-905d-677c6da14425.mp4";
const CLIP_B =
  "https://d8j0ntlcm91z4.cloudfront.net/user_38xzZboKViGWJOttwIXH07lWA1P/hf_20261212_185836_305ff7ff-0eaa-40a9-8ebd-80013923a8f3.mp4";
const CLIP_C =
  "https://d8j0ntlcm91z4.cloudfront.net/user_38xzZboKViGWJOttwIXH07lWA1P/hf_20261212_185838_789c527a-dfa7-4c0e-b4c7-0dfcd9f9d5cc.mp4";
const START_STILL =
  "https://images.higgs.ai/?default=1&output=webp&url=https%3A%2F%2Fd8j0ntlcm91z4.cloudfront.net%2Fuser_38xzBoKViGWJOttwIXH07lWA1P%2Fhf_20261212_185633_233ef90f-8e7e-4053-b048-5912caa9ab42.png&w=1920&q=85";
const PLATE_IMG =
  "https://images.higgs.ai/?default=1&output=webp&url=https%3A%2F%2Fd8j0ntlcm91z4.cloudfront.net%2Fuser_38xzBoKViGWJOttwIXH07lWA1P%2Fhf_20261212_185641_f515eecd-aa12-4321-bd19-745355e006db.png&w=1920&q=85";

const LENIS_URL = "https://unpkg.com/lenis@1.1.13/dist/lenis.min.js";

/* ── Colour tokens ─────────────────────────────────────────────────────── */
export const EMBER_BG = "#110E09";
export const EMBER_INK = "#F6EEDC";
export const EMBER_MUS = "#E3B23C";
export const EMBER_DARK_ON_MUS = "#17130F";
export const EMBER_BODY_COPY = "rgba(246,238,220,.86)";

const FPS = 25;

const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const clamp = (v: number, a: number, b: number) => Math.min(Math.max(v, a), b);
const segF = (v: number, a: number, b: number) => clamp((v - a) / (b - a), 0, 1);
const smoothstep = (t: number) => t * t * (3 - 2 * t);
const easeInOutCubic = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2);
const easeOutCubic = (t: number) => 1 - (1 - t) ** 3;

export function EmberBun() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const storyRef = useRef<HTMLDivElement>(null);
  const plateRef = useRef<HTMLImageElement>(null);
  const videoRefs = useRef<{ A?: HTMLVideoElement; B?: HTMLVideoElement; C?: HTMLVideoElement }>({});
  const startStillRef = useRef<HTMLImageElement>(null);

  const [s, setS] = useState(0);
  const [isPhone, setIsPhone] = useState(false);
  const [videosReady, setVideosReady] = useState<{ A: boolean; B: boolean; C: boolean }>({ A: false, B: false, C: false });
  const [startStillLoaded, setStartStillLoaded] = useState(false);
  const [introStart, setIntroStart] = useState<number | null>(null);

  const rafRef = useRef<number>(0);
  const lenisRef = useRef<any>(null);
  const H = useRef<number>(810);
  const W = useRef<number>(1440);

  /* ── Setup: phone detection ── */
  useEffect(() => {
    const checkPhone = () => setIsPhone(window.innerWidth <= 820);
    checkPhone();
    window.addEventListener("resize", checkPhone);
    return () => window.removeEventListener("resize", checkPhone);
  }, []);

  /* ── Setup: Lenis smooth scroll ── */
  useEffect(() => {
    const script = document.createElement("script");
    script.src = LENIS_URL;
    script.onload = () => {
      const { Lenis } = (window as any);
      if (Lenis) {
        const lenis = new Lenis({
          duration: 1.35,
          easing: (t: number) => Math.min(1, 1.001 - 2 ** (-10 * t)),
          smoothWheel: true,
        });
        lenisRef.current = lenis;
        const tick = (time: number) => {
          lenis.raf(time);
          requestAnimationFrame(tick);
        };
        requestAnimationFrame(tick);
      }
    };
    document.head.appendChild(script);
    return () => {
      document.head.removeChild(script);
    };
  }, []);

  /* ── Setup: start still image ── */
  useEffect(() => {
    const img = new Image();
    img.crossOrigin = "anonymous";
    img.src = START_STILL;
    img.onload = () => {
      startStillRef.current = img;
      setStartStillLoaded(true);
    };
  }, []);

  /* ── Setup: hidden video elements for frame sourcing ── */
  useEffect(() => {
    const createVideo = (src: string) => {
      const v = document.createElement("video");
      v.src = src;
      v.crossOrigin = "anonymous";
      v.muted = true;
      v.preload = "auto";
      v.playsInline = true;
      v.style.display = "none";
      document.body.appendChild(v);
      return v;
    };

    videoRefs.current.A = createVideo(CLIP_A);
    videoRefs.current.B = createVideo(CLIP_B);
    videoRefs.current.C = createVideo(CLIP_C);

    const makeHandler = (key: "A" | "B" | "C") => () => {
      setVideosReady((prev) => ({ ...prev, [key]: true }));
      if (key === "A" && introStart === null) {
        setIntroStart(Date.now());
      }
    };

    videoRefs.current.A.addEventListener("loadeddata", makeHandler("A"));
    videoRefs.current.B.addEventListener("loadeddata", makeHandler("B"));
    videoRefs.current.C.addEventListener("loadeddata", makeHandler("C"));

    return () => {
      [videoRefs.current.A, videoRefs.current.B, videoRefs.current.C].forEach((v) => {
        if (v) {
          document.body.removeChild(v);
        }
      });
    };
  }, [introStart]);

  /* ── Scroll handler ── */
  useEffect(() => {
    if (!lenisRef.current) return;

    const onScroll = () => {
      const story = storyRef.current;
      const stage = stageRef.current;
      if (!story || !stage) return;

      const stageH = stage.clientHeight || window.innerHeight;
      H.current = stageH;
      W.current = window.innerWidth;

      const scrollY = window.scrollY || lenisRef.current.scroll || 0;
      const scrollLength = isPhone ? 5.2 * stageH : 6 * stageH;
      const progress = clamp(scrollY / scrollLength, 0, 1);
      setS(progress);

      if (introStart === null && videosReady.A) {
        setIntroStart(Date.now());
      }
    };

    lenisRef.current.on("scroll", onScroll);
    window.addEventListener("scroll", onScroll, { passive: true });
    onScroll();

    return () => {
      lenisRef.current?.off("scroll", onScroll);
      window.removeEventListener("scroll", onScroll);
    };
  }, [videosReady.A, introStart, isPhone]);

  /* ── Canvas draw loop ── */
  const drawFrame = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d", { alpha: false });
    if (!ctx) return;

    const width = canvas.width;
    const height = canvas.height;
    ctx.fillStyle = EMBER_BG;
    ctx.fillRect(0, 0, width, height);

    const stage = stageRef.current;
    if (!stage) return;

    const progress = s;
    const phone = isPhone;
    const stageH = H.current;
    const stageW = W.current;

    /* Determine which clip and time to show */
    let clipKey: "A" | "B" | "C" = "A";
    let clipTime = 0;
    let blendFrom: "A" | "B" | null = null;
    let blendAlpha = 0;

    if (introStart !== null && progress === 0) {
      const t = (Date.now() - introStart) / 1000;
      clipKey = "A";
      clipTime = Math.min(t, 4.24);
    } else if (progress > 0) {
      if (progress < 0.30) {
        clipKey = "B";
        clipTime = lerp(0, 2.0, progress / 0.30);
        blendFrom = "A";
        blendAlpha = 1 - smoothstep(clipTime / 0.5);
      } else if (progress < 0.40) {
        clipKey = "B";
        clipTime = lerp(2.0, 4.2, easeOutCubic(segF(progress, 0.30, 0.40)));
        blendFrom = "A";
        blendAlpha = 1 - smoothstep(clipTime / 0.5);
      } else if (progress < 0.55) {
        clipKey = "B";
        clipTime = 4.2;
      } else if (progress < 0.75) {
        clipKey = "C";
        clipTime = lerp(0, 3.3, segF(progress, 0.55, 0.75));
        blendFrom = "B";
        blendAlpha = 1 - smoothstep(clipTime / 0.5);
      } else {
        clipKey = "C";
        clipTime = 3.3;
      }
    }

    /* Placement: blend from section-1 framing to section-2 framing */
    let k2 = 0;
    if (progress > 0.02 && progress < 0.14) {
      k2 = easeInOutCubic(segF(progress, 0.02, 0.14));
    } else if (progress >= 0.14) {
      k2 = 1;
    }

    const u = phone ? 1 : Math.min(stageW / 1440, stageH / 810);
    const fw = lerp(1394, 1477, k2) * u;
    const fh = (fw / 1600) * 900;
    const fy = stageH / 2 + lerp(-431, -374, k2) * u;
    const fx = stageW / 2 + lerp(4, -16, k2) * u - lerp(0.492, 0.48, k2) * fw;

    const getVideo = (k: "A" | "B" | "C") => videoRefs.current[k];
    const vid = getVideo(clipKey);

    /* Top stretch: stretch top 2 source rows up into the gap above the page */
    const stretchHeight = Math.max(0, 0 - fy);
    const drawStretched = (v: HTMLVideoElement | undefined, alpha: number, dy: number) => {
      if (!v || v.readyState < 2) return;
      ctx.save();
      ctx.globalAlpha = alpha;
      ctx.drawImage(v, 0, 0, 1600, 2, fx, dy, fw, stretchHeight);
      ctx.restore();
    };

    /* Draw main frame */
    if (vid && vid.readyState >= 2) {
      const targetTime = clipTime;
      if (Math.abs(vid.currentTime - targetTime) > 0.05) {
        vid.currentTime = targetTime;
      }

      ctx.drawImage(vid, fx, fy, fw, fh);

      /* Seam dissolve overlay */
      if (blendFrom) {
        const bvid = getVideo(blendFrom);
        const blendTime = blendFrom === "A" ? 4.24 : 4.2;
        if (bvid && bvid.readyState >= 2) {
          bvid.currentTime = blendTime;
          ctx.save();
          ctx.globalAlpha = blendAlpha;
          ctx.drawImage(bvid, fx, fy, fw, fh);
          ctx.restore();
        }
      }

      drawStretched(vid, 1, 0);
      if (blendFrom) {
        const bvid = getVideo(blendFrom);
        drawStretched(bvid, blendAlpha, 0);
      }
    } else if (startStillLoaded && startStillRef.current) {
      ctx.drawImage(startStillRef.current, fx, fy, fw, fh);
    }

    /* Landing mode: s .75 → .85, burger flies to truffle plinth with elliptical mask */
    if (progress >= 0.75 && progress <= 0.85 && plateRef.current && vid && vid.readyState >= 2) {
      const land = easeInOutCubic(segF(progress, 0.75, 0.85));
      const plate = plateRef.current;
      const plateW = plate.width || stageW;
      const plateH = plate.height || stageH;
      const plateTop = stageH / 2 - 405 * u;
      const plateLeft = stageW / 2 - 720 * u;

      const k = (0.151 * plateW) / (0.346 * fw);
      const targetX = plateLeft + 0.4155 * plateW;
      const targetY = plateTop + 0.808 * plateH - (0.833 - 0.53) * fw * k;

      const cx = lerp(fx + fw * 0.493, targetX, land);
      const cy = lerp(fy + fh * 0.53, targetY, land);
      const scale = lerp(1, k, land);

      ctx.save();
      ctx.globalCompositeOperation = "destination-in";
      const maskRadius = clamp(land * 3, 0, 1);
      const grad = ctx.createRadialGradient(cx, cy, 0, cx, cy, maskRadius * 0.2 * fw);
      grad.addColorStop(0.8, "rgba(255,255,255,1)");
      grad.addColorStop(1, "rgba(255,255,255,0)");
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.ellipse(cx, cy, 0.2 * fw * maskRadius, 0.36 * fh * maskRadius, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    /* Side and bottom feather (not in landing mode) */
    if (!(progress >= 0.75 && progress <= 0.85)) {
      const feather = Math.max(40, 0.04 * fw);
      const bottomY = fy + fh;

      ctx.fillStyle = EMBER_BG;
      ctx.fillRect(0, 0, fx, height);
      ctx.fillRect(fx + fw, 0, width - fx - fw, height);
      ctx.fillRect(fx, bottomY, fw, height - bottomY);

      const leftGrad = ctx.createLinearGradient(fx, fy, fx + feather, fy);
      leftGrad.addColorStop(0, EMBER_BG);
      leftGrad.addColorStop(1, "rgba(0,0,0,0)");
      ctx.fillStyle = leftGrad;
      ctx.fillRect(fx, fy, feather, fh);

      const rightGrad = ctx.createLinearGradient(fx + fw - feather, fy, fx + fw, fy);
      rightGrad.addColorStop(0, "rgba(0,0,0,0)");
      rightGrad.addColorStop(1, EMBER_BG);
      ctx.fillStyle = rightGrad;
      ctx.fillRect(fx + fw - feather, fy, feather, fh);

      const bottomGrad = ctx.createLinearGradient(fx, bottomY - feather, fx, bottomY);
      bottomGrad.addColorStop(0, "rgba(0,0,0,0)");
      bottomGrad.addColorStop(1, EMBER_BG);
      ctx.fillStyle = bottomGrad;
      ctx.fillRect(fx, bottomY - feather, fw, feather);
    }

    rafRef.current = requestAnimationFrame(drawFrame);
  }, [s, videosReady, introStart, isPhone, startStillLoaded]);

  useEffect(() => {
    rafRef.current = requestAnimationFrame(drawFrame);
    return () => cancelAnimationFrame(rafRef.current);
  }, [drawFrame]);

  /* ── Render ── */
  return (
    <div className="ember-root" style={{ backgroundColor: EMBER_BG, color: EMBER_INK, minHeight: "100svh", overflowX: "hidden" }}>
      {/* Fixed Nav ── */}
      <nav className="ember-nav" style={{ zIndex: 20, position: "fixed", top: 0, left: 0, right: 0, padding: 0, display: "flex", alignItems: "center", height: "64px" }}>
        <button className="ember-menu-icon" aria-label="Menu" style={{ width: "30px", height: "20px", display: "flex", flexDirection: "column", justifyContent: "space-between", background: "none", border: "none", cursor: "pointer", padding: 0, marginRight: "auto" }}>
          <span style={{ display: "block", height: "2px", backgroundColor: EMBER_INK, borderRadius: "1px" }} />
          <span style={{ display: "block", height: "2px", backgroundColor: EMBER_INK, borderRadius: "1px" }} />
          <span style={{ display: "block", height: "2px", backgroundColor: EMBER_INK, borderRadius: "1px" }} />
        </button>
        <span className="ember-wordmark" style={{ fontFamily: '"Castoro", serif', fontSize: "25px", letterSpacing: ".01em", color: EMBER_INK, marginLeft: "30px" }}>EMBER &amp; BUN</span>
        <div className="ember-logo-wrap" style={{ position: "absolute", left: "50%", top: "37px", transform: "translate(-50%, -50%)" }}>
          <span className="ember-logo" style={{ fontFamily: '"Castoro", serif', fontSize: "42.5px", letterSpacing: ".02em", color: EMBER_INK, WebkitTextStroke: ".2px currentColor", lineHeight: 1 }}>EMBER &amp; BUN</span>
        </div>
        <div className="ember-nav-links" style={{ marginLeft: "auto", display: "flex", gap: "35px", fontFamily: '"Jost", sans-serif', fontWeight: 600, fontSize: "13.5px", letterSpacing: ".14em", color: EMBER_INK, textTransform: "uppercase" }}>
          <Link to="/" onClick={(e) => { e.preventDefault(); }} className="ember-nav-link" style={{ color: EMBER_INK, textDecoration: "none" }}>BURGERS</Link>
          <Link to="/" onClick={(e) => { e.preventDefault(); }} className="ember-nav-link" style={{ color: EMBER_INK, textDecoration: "none" }}>SIDES</Link>
          <Link to="/" onClick={(e) => { e.preventDefault(); }} className="ember-nav-link" style={{ color: EMBER_INK, textDecoration: "none" }}>DRINKS</Link>
        </div>
        <button className="ember-order-pill" onClick={(e) => { e.preventDefault(); }} style={{ height: "40px", padding: "0 20px", border: "1.5px solid " + EMBER_MUS, color: EMBER_MUS, background: "transparent", borderRadius: "20px", fontFamily: '"Jost", sans-serif', fontWeight: 600, fontSize: "13px", letterSpacing: ".14em", textTransform: "uppercase", cursor: "pointer", marginRight: "24px" }}>ORDER NOW</button>
        <svg className="ember-search-icon" width="26" height="26" viewBox="0 0 26 26" style={{ stroke: EMBER_INK, strokeWidth: 1.8, marginLeft: "24px" }}>
          <circle cx="10.5" cy="10.5" r="7" stroke="currentColor" fill="none" />
          <line x1="16" y1="16" x2="22" y2="22" stroke="currentColor" fill="none" />
        </svg>
      </nav>

      {/* Parent-company credit (ApolloT3ch Inc.) */}
      <div className="ember-parent-credit" aria-label="An ApolloT3ch Inc. company">
        <img src={asset("apollot3ch-logo.png")} alt="" aria-hidden="true" />
        <span>An ApolloT3ch Inc. company</span>
      </div>

      {/* Chat button ── */}
      <button id="chat" className="ember-chat-btn" aria-label="Chat" style={{ position: "fixed", right: "26px", bottom: "calc(50vh - 392px)", width: "72px", height: "72px", borderRadius: "50%", backgroundColor: EMBER_MUS, border: "none", cursor: "pointer", zIndex: 21, display: "flex", alignItems: "center", justifyContent: "center" }}>
        <svg width="44%" height="44%" viewBox="0 0 20 20" fill="none" stroke={EMBER_DARK_ON_MUS} strokeWidth="1.9">
          <path d="M4 5.5h16v10.5H10l-4.5 3.5V16H4z" />
        </svg>
      </button>

      {/* Story ── */}
      <div ref={storyRef} id="story" className="ember-story" style={{ position: "relative", height: isPhone ? "calc(100svh + 5.2 * 100svh)" : "calc(100svh + 6 * 100svh)", overflow: "hidden" }}>
        <div ref={stageRef} id="stage" className="ember-stage" style={{ position: "sticky", top: 0, height: "100svh", overflow: "hidden", width: "100%" }}>
          {/* Plate (section 3) ── */}
          <img ref={plateRef} id="plate" src={PLATE_IMG} alt="Six burger line-up" className="ember-plate" crossOrigin="anonymous" style={{ position: "absolute", top: "50%", left: "50%", transform: "translate(-50%, -50%)", width: "1440px", opacity: 0, pointerEvents: "none" }} />

          {/* Canvas ── */}
          <canvas ref={canvasRef} id="cv" className="ember-canvas" width={2880} height={1620} style={{ position: "absolute", top: 0, left: 0, width: "100%", height: "100%" }} />

          {/* UI Layer 1: Section 1 copy ── */}
          <div id="u1" className="ember-ui ember-u1" style={{ position: "absolute", inset: 0, pointerEvents: "none", zIndex: 10 }}>
            <div id="s1a" className="ember-s1a" style={{ position: "absolute", top: "218px", left: "74px" }}>
              <p className="eb" style={{ fontFamily: '"Jost", sans-serif', fontWeight: 600, fontSize: "17.5px", letterSpacing: ".16em", color: EMBER_MUS, textTransform: "uppercase", margin: 0 }}>SECTION 1 — THE BURGER</p>
              <h1 className="h" style={{ fontFamily: '"Castoro", serif', fontSize: "52.5px", lineHeight: 1.067, letterSpacing: "-.008em", color: EMBER_INK, WebkitTextStroke: ".2px currentColor", margin: "26px 0 0 0", textTransform: "uppercase" }}>Burgers, stacked one layer at a time.</h1>
              <button className="ember-btn ember-btn-outline" onClick={(e) => { e.preventDefault(); }} style={{ marginTop: "22px", height: "54px", padding: "0 30px 0 29px", border: "1.5px solid " + EMBER_MUS, color: EMBER_MUS, background: "transparent", borderRadius: "27px", fontFamily: '"Jost", sans-serif', fontWeight: 600, fontSize: "15.5px", letterSpacing: ".14em", textTransform: "uppercase", cursor: "pointer", display: "inline-flex", alignItems: "center", gap: "22px" }}>ORDER NOW →</button>
            </div>
            <div id="s1b" className="ember-s1b" style={{ position: "absolute", top: "255px", left: "988px" }}>
              <h2 className="h" style={{ fontFamily: '"Castoro", serif', fontSize: "52.5px", lineHeight: 1.067, letterSpacing: ".088em", color: EMBER_INK, WebkitTextStroke: ".2px currentColor", margin: 0, textTransform: "uppercase" }}>Smashed to order.</h2>
              <p className="p" style={{ fontFamily: '"Castoro", serif', fontSize: "25.5px", lineHeight: 1.36, color: EMBER_BODY_COPY, margin: "20px 0 0 0", maxWidth: "380px", WebkitFontSmoothing: "antialiased" }}>Fresh beef, real ingredients, thoughtfully layered and smash-seared for maximum flavour in every bite.</p>
            </div>
          </div>

          {/* UI Layer 2: Section 2 ── */}
          <div id="u2" className="ember-ui ember-u2" style={{ position: "absolute", inset: 0, pointerEvents: "none", zIndex: 10 }}>
            <div id="s2t" className="ember-s2t" style={{ position: "absolute", left: "50%", transform: "translateX(-50%)", top: "58px", textAlign: "center" }}>
              <p className="eb" style={{ fontFamily: '"Jost", sans-serif', fontWeight: 600, fontSize: "17.5px", letterSpacing: ".16em", color: EMBER_MUS, textTransform: "uppercase", margin: 0 }}>SECTION 2 — THE BUILD</p>
              <h2 className="h" style={{ fontFamily: '"Castoro", serif', fontSize: "55px", lineHeight: 1, letterSpacing: ".04em", color: EMBER_INK, WebkitTextStroke: ".2px currentColor", margin: "29px 0 0 0", textTransform: "uppercase" }}>Flavour in every layer.</h2>
            </div>
            <div className="ember-labels" style={{ position: "absolute", right: "240px", top: "50%", transform: "translateY(-50%)", display: "flex", flexDirection: "column", gap: "40px" }}>
              {[
                { word: "BRIOCHE", y: 239, x: 874 },
                { word: "HOUSE SAUCE", y: 335, x: 866 },
                { word: "DOUBLE SMASH", y: 531, x: 898 },
                { word: "PICKLES", y: 623, x: 866 },
              ].map((l, i) => (
                <div key={l.word} className="ember-label-row" style={{ position: "absolute", top: l.y + "px", left: 0, right: 0, display: "flex", alignItems: "center" }}>
                  <div className="ember-leader" style={{ flex: 1, height: "1.5px", backgroundColor: EMBER_INK, marginRight: "12px" }} />
                  <span className="ember-label-word" style={{ fontFamily: '"Jost", sans-serif', fontWeight: 600, fontSize: "18.5px", letterSpacing: ".15em", color: EMBER_INK, whiteSpace: "nowrap" }}>{l.word}</span>
                </div>
              ))}
            </div>
            <div className="ember-arrows" style={{ position: "absolute", top: "50%", transform: "translateY(47px)", left: 0, right: 0, display: "flex", justifyContent: "space-between", padding: "0 28px" }}>
              <button className="ember-arrow" onClick={(e) => { e.preventDefault(); lenisRef.current?.scrollTo(0, { duration: 1.2 }); }} style={{ background: "none", border: "none", cursor: "pointer", padding: 0 }}>
                <svg width="20" height="40" viewBox="0 0 26 44" stroke={EMBER_INK} strokeWidth="2" fill="none">
                  <path d="M24 2L3 22l21 20" />
                </svg>
              </button>
              <button className="ember-arrow" onClick={(e) => { e.preventDefault(); lenisRef.current?.scrollTo(1, { duration: 1.2 }); }} style={{ background: "none", border: "none", cursor: "pointer", padding: 0 }}>
                <svg width="20" height="40" viewBox="0 0 26 44" stroke={EMBER_INK} strokeWidth="2" fill="none">
                  <path d="M2 2l21 20L2 42" />
                </svg>
              </button>
            </div>
            <div className="ember-dashes" style={{ position: "absolute", left: "50%", transform: "translateX(-50%)", top: "793px", display: "flex", gap: "16px" }}>
              <div className="ember-dash" style={{ width: "44px", height: "2.5px", backgroundColor: EMBER_MUS, borderRadius: "2px" }} />
              <div className="ember-dash" style={{ width: "44px", height: "2.5px", backgroundColor: "rgba(246,238,220,.85)", borderRadius: "2px" }} />
              <div className="ember-dash" style={{ width: "44px", height: "2.5px", backgroundColor: "rgba(246,238,220,.85)", borderRadius: "2px" }} />
            </div>
          </div>

          {/* UI Layer 3: Section 3 ── */}
          <div id="u3" className="ember-ui ember-u3" style={{ position: "absolute", inset: 0, pointerEvents: "none", zIndex: 10 }}>
            <div id="s3t" className="ember-s3t" style={{ position: "absolute", top: "84px", left: "76px" }}>
              <h2 className="h" style={{ fontFamily: '"Castoro", serif', fontSize: "55px", lineHeight: 1, letterSpacing: ".045em", color: EMBER_INK, WebkitTextStroke: ".2px currentColor", margin: 0, textTransform: "uppercase" }}>A burger for every craving.</h2>
              <p className="ember-italic" style={{ fontFamily: '"Castoro", serif', fontStyle: "italic", fontSize: "31px", lineHeight: 1.2, color: EMBER_INK, margin: "-4px 0 0 0" }}>The house menu.</p>
              <button className="ember-btn ember-btn-filled" onClick={(e) => { e.preventDefault(); }} style={{ marginTop: "24px", height: "55px", padding: "0 34px", backgroundColor: EMBER_MUS, color: EMBER_DARK_ON_MUS, border: "none", borderRadius: "27.5px", fontFamily: '"Jost", sans-serif', fontWeight: 600, fontSize: "15.5px", letterSpacing: ".14em", textTransform: "uppercase", cursor: "pointer" }}>SEE THE MENU →</button>
            </div>
            <div className="ember-tags" style={{ position: "absolute", left: "50%", top: "50%", transform: "translate(-50%, -50%)", display: "flex", gap: "60px" }}>
              {[
                { word: "CLASSIC", x: 0.0993, y: 0.479 },
                { word: "BACON", x: 0.268, y: 0.421 },
                { word: "TRUFFLE", x: 0.4174, y: 0.495 },
                { word: "CHICKEN", x: 0.568, y: 0.321 },
                { word: "FIRE", x: 0.720, y: 0.509 },
                { word: "GARDEN", x: 0.8917, y: 0.396 },
              ].map((t) => (
                <div key={t.word} className="ember-tag" style={{ position: "absolute", left: (t.x * 1440) + "px", top: (t.y * 810) + "px", transform: "translate(-50%, -50%)", textAlign: "center" }}>
                  <span style={{ fontFamily: '"Jost", sans-serif', fontWeight: 600, fontSize: "17px", letterSpacing: ".15em", color: EMBER_INK, display: "block", textIndent: "0.5ch" }}>{t.word}</span>
                  <div className="ember-tag-tick" style={{ width: "1.5px", height: "20px", backgroundColor: EMBER_INK, margin: "8px auto 0" }} />
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default EmberBun;