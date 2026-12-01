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

      {/* Scroll indicator anchored cleanly in the bottom fade */}
      <div
        className={`absolute ${
          isInAppBrowser ? 'bottom-[82px]' : 'bottom-[56px]'
        } md:bottom-4 left-1/2 -translate-x-1/2 z-20 flex flex-col items-center pointer-events-none`}
      >
        <div className="hero-mouse-float w-5 h-8 sm:w-6 sm:h-10 border-2 border-white/30 rounded-full flex items-start justify-center p-1.5 sm:p-2 opacity-70">
          <div className="w-1 h-2 sm:w-1.5 sm:h-3 bg-orange-500 rounded-full" />
        </div>
      </div>
    </section>
  );
}
