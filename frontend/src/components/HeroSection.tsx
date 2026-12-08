import { useRef, useState, useEffect, useCallback, useMemo } from 'react';
import { HeroParticles } from './HeroParticles';

function detectInAppBrowser(): boolean {
  if (typeof navigator === 'undefined') return false;
  return /Instagram|FBAN|FBAV|FB_IAB|TikTok|BytedanceWebview|Musical_ly/i.test(navigator.userAgent);
}

export function HeroSection() {
  const heroRef = useRef<HTMLElement>(null);
  const isInAppBrowser = useMemo(() => detectInAppBrowser(), []);

  /*
   * Lock mobile hero height in px at initial mount (and only update on actual width / orientation
   * change) so collapsing mobile browser toolbars (Chrome / Safari / Instagram) NEVER resize the
   * hero mid-scroll and cause the portrait, mouse, or release link to zoom or jump.
   */
  const [lockedMobileHeight, setLockedMobileHeight] = useState<number | null>(() => {
    if (typeof window === 'undefined' || window.innerWidth >= 768) return null;
    return window.innerHeight;
  });

  useEffect(() => {
    let lastWidth = window.innerWidth;
    const onResize = () => {
      const w = window.innerWidth;
      if (w >= 768) {
        if (lastWidth < 768) setLockedMobileHeight(null);
        lastWidth = w;
        return;
      }
      if (Math.abs(w - lastWidth) > 20) {
        lastWidth = w;
        setLockedMobileHeight(window.innerHeight);
      }
    };
    window.addEventListener('resize', onResize, { passive: true });
    return () => window.removeEventListener('resize', onResize);
  }, []);

  const notifyParticles = useCallback((hovering: boolean) => {
    const canvas = heroRef.current?.querySelector('canvas') as any;
    if (canvas?.__setHover) canvas.__setHover(hovering);
  }, []);

  const handleMouseEnter = useCallback(() => {
    notifyParticles(true);
  }, [notifyParticles]);

  const handleMouseLeave = useCallback(() => {
    notifyParticles(false);
  }, [notifyParticles]);

  return (
    <section
      ref={heroRef}
      onMouseEnter={handleMouseEnter}
      onMouseLeave={handleMouseLeave}
      style={
        lockedMobileHeight
          ? {
              height: `${lockedMobileHeight}px`,
              minHeight: `${lockedMobileHeight}px`,
              maxHeight: `${lockedMobileHeight}px`,
            }
          : undefined
      }
      className="relative -mt-[72px] sm:-mt-[88px] flex flex-col items-center justify-center min-h-[100svh] md:min-h-[96vh] overflow-hidden"
    >
      {/* MOBILE (< md): Full-bleed high-res 9:16 portrait flush to y=0 behind Header */}
      <div className="md:hidden absolute inset-0 pointer-events-none select-none overflow-hidden">
        <img
          src="/deVee-hero-mobile-v12.webp"
          alt="deVee"
          width="768"
          height="1376"
          fetchPriority="high"
          loading="eager"
          className="hero-mobile-mask w-full h-full object-cover object-[50%_42%] scale-[1.06] origin-bottom"
        />
      </div>

      {/* DESKTOP (md+): Rock-solid soft elliptical studio spotlight with top/bottom/side dissolve */}
      <div className="hero-desktop-stage hidden md:block absolute inset-0 pointer-events-none select-none overflow-hidden">
        <div
          className="w-full h-full"
          style={{ transform: 'scale(1.10) translate3d(0, 30px, 0)' }}
        >
          <img
            src="/deVee-hero-desktop-v13.webp"
            alt="deVee"
            width="1376"
            height="768"
            fetchPriority="high"
            loading="eager"
            className="w-full h-full object-cover object-[50%_42%]"
          />
        </div>
        <div className="hero-desktop-spotlight absolute inset-0 pointer-events-none" aria-hidden="true" />
      </div>

      {/* 3D Dust Particles */}
      <HeroParticles />

      {/* Mobile Scroll Cue: Sleek animated finger-touch gesture + "Scroll down" (tappable) */}
      <button
        type="button"
        onClick={() => {
          document.getElementById('releases')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }}
        style={{
          fontFamily: "'Montserrat Nav', 'Montserrat', sans-serif",
          fontWeight: 520,
        }}
        className={`md:hidden absolute ${
          isInAppBrowser ? 'bottom-[74px]' : 'bottom-[46px]'
        } left-1/2 -translate-x-1/2 z-20 flex flex-col items-center gap-1.5 cursor-pointer antialiased group`}
        aria-label="Scroll down to releases"
      >
        <div className="relative flex items-center justify-center w-8 h-8">
          {/* Glowing orange fingertip touch ripple */}
          <span
            className="hero-touch-ripple absolute top-[3px] left-[9px] w-3 h-3 rounded-full border border-orange-400/80 bg-orange-500/25 pointer-events-none"
            aria-hidden="true"
          />
          {/* Minimal thin-stroke index finger hand icon */}
          <svg
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.55"
            strokeLinecap="round"
            strokeLinejoin="round"
            className="hero-hand-swipe w-[22px] h-[22px] text-white/85 drop-shadow-[0_2px_10px_rgba(0,0,0,0.85)]"
            aria-hidden="true"
          >
            <path d="M22 14a8 8 0 0 1-8 8" />
            <path d="M18 11v-1a2 2 0 0 0-2-2a2 2 0 0 0-2 2" />
            <path d="M14 10V9a2 2 0 0 0-2-2a2 2 0 0 0-2 2v1" />
            <path d="M10 9.5V4a2 2 0 0 0-2-2a2 2 0 0 0-2 2v10" />
            <path d="M18 11a2 2 0 1 1 4 0v3a8 8 0 0 1-8 8h-2c-2.8 0-4.5-.86-5.99-2.34l-3.6-3.6a2 2 0 0 1 2.83-2.82L7 15" />
          </svg>
        </div>
        <span className="text-[10.5px] tracking-[0.16em] text-white/60 group-active:text-white transition-colors">
          Scroll down
        </span>
      </button>

      {/* Desktop Scroll Cue: Sculpted dark-glass hardware mouse with glowing animated scroll wheel + cascading chevrons */}
      <button
        type="button"
        onClick={() => {
          document.getElementById('releases')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }}
        className="hidden md:flex absolute bottom-5 left-1/2 -translate-x-1/2 z-20 flex-col items-center gap-1.5 cursor-pointer group"
        aria-label="Scroll down to releases"
      >
        <div className="relative w-[26px] h-[42px] rounded-full border border-white/25 group-hover:border-orange-400/65 bg-gradient-to-b from-white/[0.11] via-white/[0.03] to-black/30 backdrop-blur-md shadow-[0_8px_24px_rgba(0,0,0,0.7),inset_0_1px_0_rgba(255,255,255,0.28)] group-hover:shadow-[0_8px_26px_rgba(249,115,22,0.28),inset_0_1px_0_rgba(255,255,255,0.45)] flex items-start justify-center pt-2 transition-all duration-300">
          {/* Subtle top button divider seam */}
          <span className="absolute top-0 left-1/2 -translate-x-1/2 w-[1px] h-2 bg-white/15" aria-hidden="true" />
          {/* Recessed dark wheel track + animated glowing orange scroll pill */}
          <span className="relative w-[5px] h-[18px] rounded-full bg-black/45 flex justify-center pt-[2px] overflow-hidden">
            <span className="hero-wheel-scroll w-[3px] h-[6px] rounded-full bg-gradient-to-b from-amber-300 to-orange-500 shadow-[0_0_8px_rgba(249,115,22,0.95)]" />
          </span>
        </div>

        {/* Cascading subtle downward chevrons */}
        <div className="flex flex-col items-center -space-y-1.5" aria-hidden="true">
          <svg
            viewBox="0 0 14 8"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.4"
            strokeLinecap="round"
            strokeLinejoin="round"
            className="hero-chev-1 w-3 h-2 text-white/65 group-hover:text-orange-300 transition-colors"
          >
            <path d="M2 1.5L7 6.2L12 1.5" />
          </svg>
          <svg
            viewBox="0 0 14 8"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.4"
            strokeLinecap="round"
            strokeLinejoin="round"
            className="hero-chev-2 w-3 h-2 text-orange-400/80 group-hover:text-orange-400 transition-colors"
          >
            <path d="M2 1.5L7 6.2L12 1.5" />
          </svg>
        </div>
      </button>
    </section>
  );
}
