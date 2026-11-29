import { useRef, useCallback, useMemo } from 'react';
import { HeroParticles } from './HeroParticles';

function detectInAppBrowser(): boolean {
  if (typeof navigator === 'undefined') return false;
  return /Instagram|FBAN|FBAV|FB_IAB|TikTok|BytedanceWebview|Musical_ly/i.test(navigator.userAgent);
}

export function HeroSection() {
  const heroRef = useRef<HTMLElement>(null);
  const isInAppBrowser = useMemo(() => detectInAppBrowser(), []);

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
    /*
     * Mobile uses static `h-[100lvh]` so the hero always covers the full screen even when Safari /
     * Instagram collapse their toolbars (never letting Latest Releases peek in, and never resizing
     * or zooming mid-scroll). Controls anchor to static `top-[calc(100svh-...)]` so they land in
     * the exact same visual sweet spot on Safari, Chrome, and Instagram on first paint.
     */
    <section
      ref={heroRef}
      onMouseEnter={handleMouseEnter}
      onMouseLeave={handleMouseLeave}
      className="relative -mt-[64px] sm:-mt-[80px] flex flex-col items-center justify-center h-[100lvh] md:h-[96vh] overflow-hidden"
    >
      {/* MOBILE (< md): Full-bleed high-res 9:16 portrait flush to y=0 behind Header */}
      <div className="md:hidden absolute inset-0 pointer-events-none select-none overflow-hidden">
        <img
          src="/deVee-hero-mobile-v12.jpg"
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
            src="/deVee-hero-desktop-v13.jpg"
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

      {/* Floating minimal release whisper above scroll mouse — static 100svh anchor on mobile, bottom-80px on desktop */}
      <div
        className={`absolute ${
          isInAppBrowser ? 'top-[calc(100svh-144px)]' : 'top-[calc(100svh-120px)]'
        } md:top-auto md:bottom-[80px] left-1/2 -translate-x-1/2 z-20`}
      >
        <button
          type="button"
          dir="ltr"
          onClick={() => {
            const target = document.getElementById('discography') ?? document.getElementById('releases');
            target?.scrollIntoView({ behavior: 'smooth', block: 'center' });
          }}
          className="hero-release-float group inline-flex items-center gap-2 md:gap-3 px-2 py-1 md:py-1.5 cursor-pointer whitespace-nowrap antialiased"
          aria-label="Listen to Love's On Fire by ZOHAR feat. deVee"
        >
          <img
            src="/covers/loves-on-fire.jpg"
            alt="Love's On Fire"
            width="24"
            height="24"
            loading="eager"
            className="hero-whisper-cover w-[18px] h-[18px] md:w-6 md:h-6 rounded-[4px] md:rounded-[6px] object-cover ring-1 ring-white/25 group-hover:scale-105 transition-transform duration-300 shrink-0"
          />
          <span className="text-[10.5px] md:text-[12.5px] font-normal tracking-[0.04em] md:tracking-[0.06em] text-white/90 group-hover:text-white transition-colors">
            Love&apos;s On Fire
          </span>
          <span className="w-[1px] h-2.5 md:h-3 bg-white/25 shrink-0" aria-hidden="true" />
          <span className="hero-silver-grad hero-silver-shimmer text-[10.5px] md:text-[12.5px] font-normal tracking-[0.04em] md:tracking-[0.06em]">
            Out Now
          </span>
          <svg
            viewBox="0 0 16 16"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.35"
            strokeLinecap="round"
            strokeLinejoin="round"
            className="hero-whisper-arrow w-3 h-3 md:w-3.5 md:h-3.5 text-white/55 group-hover:text-white group-hover:translate-x-1 transition-all duration-300 shrink-0"
            aria-hidden="true"
          >
            <path d="M3.5 8h9M9 4.5L12.5 8 9 11.5" />
          </svg>
        </button>
      </div>

      {/* Scroll indicator anchored to static 100svh on mobile, bottom-4 on desktop */}
      <div
        className={`absolute ${
          isInAppBrowser ? 'top-[calc(100svh-96px)]' : 'top-[calc(100svh-72px)]'
        } md:top-auto md:bottom-4 left-1/2 -translate-x-1/2 z-20 flex flex-col items-center pointer-events-none`}
      >
        <div className="hero-mouse-float w-5 h-8 sm:w-6 sm:h-10 border-2 border-white/30 rounded-full flex items-start justify-center p-1.5 sm:p-2 opacity-70">
          <div className="w-1 h-2 sm:w-1.5 sm:h-3 bg-orange-500 rounded-full" />
        </div>
      </div>
    </section>
  );
}
