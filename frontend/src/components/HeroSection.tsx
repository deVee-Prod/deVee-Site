import { useRef, useState, useCallback } from 'react';
import { HeroParticles } from './HeroParticles';

export function HeroSection() {
  const heroRef = useRef<HTMLElement>(null);
  const [parallax, setParallax] = useState({ x: 0, y: 0, active: false });

  const notifyParticles = useCallback((hovering: boolean) => {
    const canvas = heroRef.current?.querySelector('canvas') as any;
    if (canvas?.__setHover) canvas.__setHover(hovering);
  }, []);

  /* ---- Subtle desktop mouse parallax ---- */
  const handleMouseMove = useCallback((e: React.MouseEvent<HTMLElement>) => {
    const el = heroRef.current;
    if (!el || window.innerWidth < 768) return;
    const rect = el.getBoundingClientRect();
    const nx = (e.clientX - rect.left) / rect.width - 0.5;
    const ny = (e.clientY - rect.top) / rect.height - 0.5;
    setParallax({ x: -nx * 14, y: -ny * 8, active: true });
  }, []);

  const handleMouseEnter = useCallback(() => {
    notifyParticles(true);
  }, [notifyParticles]);

  const handleMouseLeave = useCallback(() => {
    setParallax({ x: 0, y: 0, active: false });
    notifyParticles(false);
  }, [notifyParticles]);

  return (
    <section
      ref={heroRef}
      onMouseMove={handleMouseMove}
      onMouseEnter={handleMouseEnter}
      onMouseLeave={handleMouseLeave}
      className="relative -mt-[72px] sm:-mt-[88px] flex flex-col items-center justify-center min-h-[100svh] md:min-h-[96vh] overflow-hidden"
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

      {/* DESKTOP (md+): Soft elliptical studio spotlight shifted gracefully lower with top/bottom/side dissolve */}
      <div className="hero-desktop-stage hidden md:block absolute inset-0 pointer-events-none select-none overflow-hidden">
        <div
          className="w-full h-full will-change-transform"
          style={{
            transform: parallax.active
              ? `scale(1.12) translate3d(${parallax.x.toFixed(1)}px, ${(30 + parallax.y).toFixed(1)}px, 0)`
              : 'scale(1.10) translate3d(0, 30px, 0)',
            transition: 'transform 0.25s ease-out',
          }}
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

      {/* Floating Spinning Vinyl on Side + Clean White Caption (Mobile & Desktop, above scroll mouse) */}
      <div
        className="absolute bottom-[78px] md:bottom-[90px] left-1/2 z-20 will-change-transform"
        style={{
          transform: parallax.active
            ? `translate3d(calc(-50% + ${(parallax.x * 0.25).toFixed(1)}px), ${(parallax.y * 0.25).toFixed(1)}px, 0)`
            : 'translate3d(-50%, 0, 0)',
          transition: 'transform 0.3s ease-out',
        }}
      >
        <button
          type="button"
          dir="ltr"
          onClick={() => {
            const target = document.getElementById('discography') ?? document.getElementById('releases');
            target?.scrollIntoView({ behavior: 'smooth', block: 'center' });
          }}
          className="hero-release-float group inline-flex items-center gap-2.5 md:gap-3 px-2 py-1 cursor-pointer whitespace-nowrap antialiased"
          aria-label="Listen to Love's On Fire by ZOHAR feat. deVee"
        >
          {/* Spinning collectible vinyl disc on the side */}
          <div className="hero-whisper-cover relative w-6 h-6 md:w-7 md:h-7 rounded-full ring-1 ring-white/30 group-hover:ring-white/60 group-hover:scale-105 transition-all duration-300 overflow-hidden shrink-0">
            <img
              src="/covers/loves-on-fire.jpg"
              alt="Love's On Fire"
              width="28"
              height="28"
              loading="eager"
              className="hero-vinyl-spin w-full h-full object-cover rounded-full"
            />
            {/* Stationary subtle vinyl gloss reflection */}
            <div
              className="absolute inset-0 rounded-full pointer-events-none"
              style={{
                background:
                  'linear-gradient(135deg, rgba(255,255,255,0.22) 0%, rgba(255,255,255,0) 42%, rgba(0,0,0,0.18) 100%)',
              }}
              aria-hidden="true"
            />
            {/* Center vinyl spindle hole */}
            <div
              className="absolute inset-0 m-auto w-1.5 h-1.5 md:w-[7px] md:h-[7px] rounded-full bg-[#09090b] ring-1 ring-white/45 pointer-events-none"
              aria-hidden="true"
            />
          </div>

          {/* Previous site font (Montserrat) in clean shimmering white */}
          <span className="hero-white-shimmer text-[11.5px] md:text-[13px] tracking-[0.04em] md:tracking-[0.05em] group-hover:text-white transition-colors">
            Love&apos;s On Fire Out Now!
          </span>
        </button>
      </div>

      {/* Scroll indicator anchored cleanly in the bottom fade (mobile & desktop) */}
      <div className="absolute bottom-7 md:bottom-4 left-1/2 -translate-x-1/2 z-20 flex flex-col items-center pointer-events-none">
        <div className="hero-mouse-float w-5 h-8 sm:w-6 sm:h-10 border-2 border-white/30 rounded-full flex items-start justify-center p-1.5 sm:p-2 opacity-70">
          <div className="w-1 h-2 sm:w-1.5 sm:h-3 bg-orange-500 rounded-full" />
        </div>
      </div>
    </section>
  );
}