import { useCallback, useEffect, useRef, useState } from "react";
import baseImage from "./assets/base.png";
import cleanImage from "./assets/clean-reference.png";

const DESKTOP_SPOTLIGHT_R = 220;
const MOBILE_SPOTLIGHT_R = 150;

type Point = {
  x: number;
  y: number;
};

export default function App() {
  const mouse = useRef<Point>({ x: -999, y: -999 });
  const smooth = useRef<Point>({ x: -999, y: -999 });
  const rafRef = useRef<number | null>(null);
  const lastManualAt = useRef(0);
  const [cursorPos, setCursorPos] = useState<Point>({ x: -999, y: -999 });
  const [isMobile, setIsMobile] = useState(false);

  useEffect(() => {
    const media = window.matchMedia("(max-width: 639px)");
    const update = () => setIsMobile(media.matches);

    update();
    media.addEventListener("change", update);
    return () => media.removeEventListener("change", update);
  }, []);

  const moveSpotlightNow = useCallback((x: number, y: number) => {
    const next = { x, y };
    mouse.current = next;
    smooth.current = next;
    lastManualAt.current = performance.now();
    setCursorPos(next);
  }, []);

  useEffect(() => {
    const finePointer = window.matchMedia("(pointer: fine)").matches;

    const onPointerMove = (event: PointerEvent) => {
      if (event.pointerType === "mouse" && !finePointer) return;
      if (isMobile || event.pointerType !== "mouse") {
        moveSpotlightNow(event.clientX, event.clientY);
        return;
      }

      mouse.current = { x: event.clientX, y: event.clientY };
      lastManualAt.current = performance.now();
    };

    const onTouchMove = (event: TouchEvent) => {
      const touch = event.touches[0];
      if (!touch) return;
      moveSpotlightNow(touch.clientX, touch.clientY);
      if (isMobile) event.preventDefault();
    };

    const tick = (time: number) => {
      const idleFor = time - lastManualAt.current;
      const shouldDrift =
        (!finePointer || idleFor > (isMobile ? 1800 : 3200)) &&
        !window.matchMedia("(prefers-reduced-motion: reduce)").matches;

      if (shouldDrift) {
        const cx = window.innerWidth * 0.52;
        const cy = window.innerHeight * (isMobile ? 0.48 : 0.6);
        const radius =
          Math.min(window.innerWidth, window.innerHeight) *
          (isMobile ? 0.24 : 0.2);
        const t = time * (isMobile ? 0.00055 : 0.00042);

        mouse.current = {
          x: cx + Math.cos(t) * radius,
          y: cy + Math.sin(t) * radius * 0.65,
        };
      }

      smooth.current = {
        x: smooth.current.x + (mouse.current.x - smooth.current.x) * 0.11,
        y: smooth.current.y + (mouse.current.y - smooth.current.y) * 0.11,
      };
      setCursorPos(smooth.current);
      rafRef.current = requestAnimationFrame(tick);
    };

    window.addEventListener("pointerdown", onPointerMove, { passive: true });
    window.addEventListener("pointermove", onPointerMove, { passive: true });
    document.addEventListener("touchstart", onTouchMove, {
      passive: false,
      capture: true,
    });
    document.addEventListener("touchmove", onTouchMove, {
      passive: false,
      capture: true,
    });

    rafRef.current = requestAnimationFrame(tick);

    return () => {
      window.removeEventListener("pointerdown", onPointerMove);
      window.removeEventListener("pointermove", onPointerMove);
      document.removeEventListener("touchstart", onTouchMove, {
        capture: true,
      });
      document.removeEventListener("touchmove", onTouchMove, {
        capture: true,
      });
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
    };
  }, [isMobile, moveSpotlightNow]);

  const spotlightRadius = isMobile ? MOBILE_SPOTLIGHT_R : DESKTOP_SPOTLIGHT_R;
  const revealMask = `radial-gradient(circle ${spotlightRadius}px at ${cursorPos.x}px ${cursorPos.y}px, rgba(255,255,255,1) 0%, rgba(255,255,255,1) 38%, rgba(255,255,255,.72) 58%, rgba(255,255,255,.28) 76%, rgba(255,255,255,0) 100%)`;

  const touchHandlers = {
    onPointerDown: (event: React.PointerEvent<HTMLElement>) => {
      if (event.pointerType !== "mouse") {
        moveSpotlightNow(event.clientX, event.clientY);
      }
    },
    onPointerMove: (event: React.PointerEvent<HTMLElement>) => {
      if (event.pointerType !== "mouse") {
        moveSpotlightNow(event.clientX, event.clientY);
      }
    },
    onTouchStartCapture: (event: React.TouchEvent<HTMLElement>) => {
      const touch = event.touches[0];
      if (!touch) return;
      moveSpotlightNow(touch.clientX, touch.clientY);
    },
    onTouchMoveCapture: (event: React.TouchEvent<HTMLElement>) => {
      const touch = event.touches[0];
      if (!touch) return;
      moveSpotlightNow(touch.clientX, touch.clientY);
    },
  };

  return (
    <main className="site-shell">
      <section className="hero" {...touchHandlers}>
        <div className="hero-media">
          <img
            src={baseImage}
            alt=""
            className="hero-image hero-image-base"
            draggable={false}
          />

          <div
            className="hero-reveal-layer"
            style={{
              WebkitMaskImage: revealMask,
              maskImage: revealMask,
            }}
          >
            <img
              src={cleanImage}
              alt=""
              className="hero-image hero-image-clean"
              draggable={false}
            />
          </div>

          <div className="hero-overlay" />
          <div className="hero-bottom-fade" />
        </div>

        <div
          className="spotlight-ring"
          style={{
            width: spotlightRadius * 1.65,
            height: spotlightRadius * 1.65,
            left: cursorPos.x,
            top: cursorPos.y,
            opacity: cursorPos.x > -100 ? 1 : 0,
          }}
        />

        <nav className="nav hero-anim hero-fade-down">
          <a href="/" className="logo">
            PureFlow
          </a>
          <a href="#contact" className="nav-cta">
            Book
          </a>
          <div className="nav-links">
            <a href="#services">Services</a>
            <a href="#process">Process</a>
            <a href="#contact">Contact</a>
          </div>
        </nav>

        <div className="hero-content">
          <div className="hero-copy">
            <p
              className="eyebrow hero-anim hero-fade"
              style={{ animationDelay: "0.2s" }}
            >
              Premium home cleaning
            </p>
            <h1
              className="hero-title hero-anim hero-reveal"
              style={{ animationDelay: "0.32s" }}
            >
              Reveal the room beneath the dust.
            </h1>
            <p
              className="hero-text hero-anim hero-fade"
              style={{ animationDelay: "0.58s" }}
            >
              {isMobile
                ? "Move your finger across the room and reveal the clean layer beneath the dust."
                : "Move the cursor across the room and watch the clean layer surface. A calm, premium first screen for a cleaning brand that feels polished before the first click."}
            </p>
            <div
              className="hero-actions hero-anim hero-fade"
              style={{ animationDelay: "0.75s" }}
            >
              <a href="#contact" className="button button-primary">
                Book a clean
              </a>
              <a href="#services" className="button button-secondary">
                View services
              </a>
            </div>
            <p
              className="mobile-hint hero-anim hero-fade"
              style={{ animationDelay: "0.9s" }}
            >
              Touch and drag to clean the room.
            </p>
          </div>
        </div>

        <p
          className="desktop-note hero-anim hero-fade"
          style={{ animationDelay: "0.9s" }}
        >
          Deep cleaning for homes, rentals and move-outs with a calm premium
          finish.
        </p>
      </section>

      <section id="services" className="placeholder-section">
        <p>Next step</p>
        <h2>Services, process, reviews and contact blocks can be added here.</h2>
      </section>
    </main>
  );
}
