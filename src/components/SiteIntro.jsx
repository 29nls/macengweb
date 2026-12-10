import { useCallback, useEffect, useRef, useState } from "react";
import useSiteSettings from "../site/settingsStore";

const ENTERED_KEY = "maceng_entered";

function alreadyEntered() {
  try {
    return window.sessionStorage.getItem(ENTERED_KEY) === "1";
  } catch {
    return false;
  }
}

function prefersReducedMotion() {
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

// ponytail: progress is a capped estimate tied to window load (max 2.2s), not per-asset tracking; upgrade to real asset counting only if loader needs precision.
export default function SiteIntro() {
  const siteName = useSiteSettings().brand.siteName;
  const masukRef = useRef(null);
  const kembaliRef = useRef(null);
  const gateRef = useRef(null);
  const [phase, setPhase] = useState(() => {
    if (alreadyEntered()) return "done";
    return prefersReducedMotion() ? "gate" : "loader";
  });
  const [progress, setProgress] = useState(0);

  const finishLoading = useCallback(() => {
    setProgress(100);
    window.setTimeout(() => {
      setPhase((current) => (current === "loader" ? "gate" : current));
    }, 180);
  }, []);

  useEffect(() => {
    if (phase !== "loader") return undefined;
    let raf;
    const started = performance.now();
    const tick = (now) => {
      const elapsed = now - started;
      setProgress(Math.min(90, Math.round((elapsed / 900) * 90)));
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    const onLoad = () => finishLoading();
    if (document.readyState === "complete") {
      window.setTimeout(onLoad, 450);
    } else {
      window.addEventListener("load", onLoad, { once: true });
    }
    const safety = window.setTimeout(onLoad, 2200);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("load", onLoad);
      window.clearTimeout(safety);
    };
  }, [phase, finishLoading]);

  useEffect(() => {
    if (phase === "done") {
      document.body.style.overflow = "";
      return undefined;
    }
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = "";
    };
  }, [phase]);

  useEffect(() => {
    if (phase === "gate") masukRef.current?.focus();
    if (phase === "denied") kembaliRef.current?.focus();
  }, [phase]);

  const enter = useCallback(() => {
    try {
      window.sessionStorage.setItem(ENTERED_KEY, "1");
    } catch {
      // storage unavailable: gate simply reappears next tab
    }
    setPhase("done");
    requestAnimationFrame(() => {
      document.getElementById("Home")?.focus({ preventScroll: true });
    });
  }, []);

  const decline = useCallback(() => setPhase("denied"), []);

  const onGateKeyDown = (event) => {
    if (event.key === "Escape") {
      event.preventDefault();
      decline();
      return;
    }
    if (event.key !== "Tab" || !gateRef.current) return;
    const focusable = gateRef.current.querySelectorAll(
      'button:not([disabled]), a[href], [tabindex]:not([tabindex="-1"])',
    );
    if (focusable.length === 0) return;
    const first = focusable[0];
    const last = focusable[focusable.length - 1];
    if (event.shiftKey && document.activeElement === first) {
      event.preventDefault();
      last.focus();
    } else if (!event.shiftKey && document.activeElement === last) {
      event.preventDefault();
      first.focus();
    }
  };

  if (phase === "done") return null;

  if (phase === "loader") {
    return (
      <div
        className="fixed inset-0 z-[100] flex flex-col items-center justify-between bg-[#1d1d1d] px-6 py-8 text-ink"
        role="status"
        aria-label="Memuat situs"
      >
        <p className="font-display text-sm font-black uppercase tracking-tight2">
          {siteName || "Maceng"}
        </p>
        <div className="flex flex-col items-center gap-6">
          <p className="font-display text-6xl font-black leading-none tabular-nums sm:text-7xl">
            {progress}
            <span className="text-accentbright">%</span>
          </p>
          <div
            className="h-[3px] w-[min(300px,70vw)] bg-line"
            role="progressbar"
            aria-valuemin={0}
            aria-valuemax={100}
            aria-valuenow={progress}
            aria-label="Kemajuan memuat"
          >
            <div
              className="h-full bg-accent transition-[width] duration-150 ease-craft"
              style={{ width: `${progress}%` }}
            />
          </div>
        </div>
        <div className="flex w-full max-w-md items-center justify-between gap-4">
          <p className="text-xs uppercase tracking-tight2 text-quiet">
            Memuat portofolio
          </p>
          <button
            type="button"
            onClick={finishLoading}
            className="inline-flex h-11 items-center border border-line px-4 text-xs uppercase tracking-tight2 text-muted transition-colors duration-200 ease-craft hover:border-accentbright hover:text-accentbright"
          >
            Lewati
          </button>
        </div>
      </div>
    );
  }

  return (
    <div
      ref={gateRef}
      onKeyDown={onGateKeyDown}
      className="fixed inset-0 z-[98] flex flex-col bg-[#1d1d1d] text-ink"
      role="dialog"
      aria-modal="true"
      aria-labelledby="site-gate-title"
    >
      {phase === "gate" ? (
        <>
          <div className="flex flex-1 flex-col items-center justify-end px-6">
            <h2
              id="site-gate-title"
              className="text-center font-display text-[clamp(2.9rem,11vw,9.5rem)] font-black uppercase leading-[0.95] tracking-tighter"
            >
              Siap
            </h2>
          </div>
          <div className="flex flex-1 flex-col items-center px-6">
            <p
              aria-hidden="true"
              className="text-center font-display text-[clamp(2.9rem,11vw,9.5rem)] font-black uppercase leading-[0.95] tracking-tighter text-accentbright"
            >
              Masuk?
            </p>
            <p className="mt-6 max-w-md text-center text-sm leading-relaxed text-muted">
              Portofolio {siteName || "Maceng"}, Front-End Web Developer.
              Semua proyek, sertifikat, dan kontak ada di balik tombol ini.
            </p>
          </div>
          <div className="absolute inset-x-0 bottom-24 flex items-center justify-center gap-6 px-6 sm:gap-16">
            <button
              ref={masukRef}
              type="button"
              onClick={enter}
              className="inline-flex h-12 min-w-28 items-center justify-center border-2 border-accent bg-accent px-6 font-display text-sm font-extrabold uppercase tracking-tight2 text-white transition-colors duration-200 ease-craft hover:border-accentbright hover:bg-accentbright hover:text-surface-deep"
            >
              Masuk
            </button>
            <button
              type="button"
              onClick={decline}
              className="inline-flex h-12 min-w-28 items-center justify-center border-2 border-ink/70 px-6 font-display text-sm font-extrabold uppercase tracking-tight2 text-ink transition-colors duration-200 ease-craft hover:border-accentbright hover:text-accentbright"
            >
              Nanti
            </button>
          </div>
        </>
      ) : (
        <div className="flex flex-1 flex-col items-center justify-center gap-6 px-6 text-center">
          <h2
            id="site-gate-title"
            className="font-display text-[clamp(2.2rem,8vw,5.5rem)] font-black uppercase leading-[0.95] tracking-tighter"
          >
            Belum sekarang
          </h2>
          <p className="max-w-md text-sm leading-relaxed text-muted">
            Tidak masalah. Kamu bisa melihat CV publik dulu, atau kembali
            kapan saja saat sudah siap.
          </p>
          <div className="mt-2 flex flex-wrap items-center justify-center gap-6">
            <button
              ref={kembaliRef}
              type="button"
              onClick={() => setPhase("gate")}
              className="inline-flex h-12 min-w-28 items-center justify-center border-2 border-accent bg-accent px-6 font-display text-sm font-extrabold uppercase tracking-tight2 text-white transition-colors duration-200 ease-craft hover:border-accentbright hover:bg-accentbright hover:text-surface-deep"
            >
              Kembali
            </button>
            <a
              href="/cv"
              className="inline-flex h-12 min-w-28 items-center justify-center border-2 border-ink/70 px-6 font-display text-sm font-extrabold uppercase tracking-tight2 text-ink transition-colors duration-200 ease-craft hover:border-accentbright hover:text-accentbright"
            >
              Lihat CV
            </a>
          </div>
        </div>
      )}
    </div>
  );
}
