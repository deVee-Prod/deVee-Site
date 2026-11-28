import { useRef, useState, useCallback } from 'react';
import { HeroParticles } from './HeroParticles';

export function HeroSection() {
  const heroRef = useRef<HTMLElement>(null);
  const [motion, setMotion] = useState({ nx: 0, ny: 0, active: false });

  const notifyParticles = useCallback((hovering: boolean) => {
    const canvas = heroRef.current?.querySelector('canvas') as any;
    if (canvas?.__setHover) canvas.__setHover(hovering);
  }, []);

  /* ---- Multi-plane 3D Parallax + Subtle Foreground Perspective Tilt ---- */
  const handleMouseMove = useCallback((e: React.MouseEvent<HTMLElement>) => {
    const el = heroRef.current;
    if (!el || window.innerWidth < 768) return;
    const rect = el.getBoundingClientRect();
    const nx = (e.clientX - rect.left) / rect.width - 0.5;
    const ny = (e.clientY - rect.top) / rect.height - 0.5;
    setMotion({ nx, ny, active: true });
  }, []);

  const handleMouseEnter = useCallback(() => {
    notifyParticles(true);
  }, [notifyParticles]);

  const handleMouseLeave = useCallback(() => {
    setMotion({ nx: 0, ny: 0, active: false });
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
      {/* MOBILE (< md): Dual-layer 9:16 3D depth (optical bokeh wall + rim glow + sharp foreground popping forward) */}
      <div className="hero-mobile-mask md:hidden absolute inset-0 pointer-events-none select-none overflow-hidden">
        <img
          src="/deVee-hero-mob-bg-v14.jpg"
          alt=""
          width="768"
          height="1376"
          fetchPriority="high"
          loading="eager"
          className="absolute inset-0 w-full h-full object-cover object-[50%_42%] scale-[1.06] origin-bottom"
        />
        <div className="hero-studio-rim absolute inset-0 pointer-events-none" aria-hidden="true" />
        <img
          src="/deVee-hero-mob-fg-v14.png"
          alt="deVee"
          width="768"
          height="1376"
          fetchPriority="high"
          loading="eager"
          className="hero-fg-depth absolute inset-0 w-full h-full object-cover object-[50%_42%] scale-[1.06] origin-bottom"
        />
      </div>

      {/* DESKTOP (md+): Multi-plane 3D studio stage — recessed wall + spotlight behind subject + crisp foreground floating forward */}
      <div
        className="hero-desktop-stage hidden md:block absolute inset-0 pointer-events-none select-none overflow-hidden"
        style={{ perspective: '1000px' }}
      >
        {/* Background Plane (recessed slightly backward, moves opposite cursor) */}
        <div
          className="absolute inset-0 will-change-transform"
          style={{
            transform: motion.active
              ? `scale(1.11) translate3d(${(-motion.nx * 14).toFixed(1)}px, ${(30 - motion.ny * 8).toFixed(1)}px, 0)`
              : 'scale(1.10) translate3d(0, 30px, 0)',
            transition: 'transform 0.28s ease-out',
          }}
        >
          <img
            src="/deVee-hero-desktop-bg-v14.jpg"
            alt=""
            width="1376"
            height="768"
            fetchPriority="high"
            loading="eager"
            className="w-full h-full object-cover object-[50%_42%]"
          />
        </div>

        {/* Studio Spotlight & Rim Glow positioned BEHIND foreground subject so center stays sculpted & bright */}
        <div className="hero-desktop-spotlight absolute inset-0 pointer-events-none" aria-hidden="true" />
        <div className="hero-studio-rim absolute inset-0 pointer-events-none" aria-hidden="true" />

        {/* Foreground Subject Plane (sharp focus + cast studio shadow + 3D forward pop & subtle tilt) */}
        <div
          className="absolute inset-0 will-change-transform"
          style={{
            transform: motion.active
              ? `scale(1.125) translate3d(${(motion.nx * 20).toFixed(1)}px, ${(30 + motion.ny * 10).toFixed(1)}px, 0) rotateY(${(motion.nx * 5.5).toFixed(2)}deg) rotateX(${(-motion.ny * 3.5).toFixed(2)}deg)`
              : 'scale(1.105) translate3d(0, 30px, 0) rotateY(0deg) rotateX(0deg)',
            transition: 'transform 0.22s ease-out',
            transformStyle: 'preserve-3d',
          }}
        >
          <img
            src="/deVee-hero-desktop-fg-v14.png"
            alt="deVee"
            width="1376"
            height="768"
            fetchPriority="high"
            loading="eager"
            className="hero-fg-depth w-full h-full object-cover object-[50%_42%]"
          />
        </div>
      </div>

      {/* 3D Dust Particles */}
      <HeroParticles />

      {/* Style A (Desktop only): Floating minimal release whisper aligned cleanly with Header */}
      <button
        type="button"
        dir="ltr"
        onClick={() => {
          const target = document.getElementById('discography') ?? document.getElementById('releases');
          target?.scrollIntoView({ behavior: 'smooth', block: 'center' });
        }}
        className="hero-whisper group hidden md:inline-flex absolute top-[30px] left-1/2 -translate-x-1/2 z-20 items-center gap-3 px-2 py-1.5 cursor-pointer whitespace-nowrap"
        aria-label="Listen to Love's On Fire by ZOHAR feat. deVee"
      >
        <img
          src="/covers/loves-on-fire.jpg"
          alt="Love's On Fire"
          width="24"
          height="24"
          loading="eager"
          className="hero-whisper-cover w-6 h-6 rounded-[6px] object-cover ring-1 ring-amber-200/45 group-hover:scale-105 transition-transform duration-300"
        />
        <span className="text-[12.5px] font-medium tracking-[0.06em] text-white/90 group-hover:text-white transition-colors">
          Love&apos;s On Fire
        </span>
        <span className="w-[1px] h-2.5 bg-white/20" aria-hidden="true" />
        <span className="hero-gold-grad hero-gold-shimmer text-[9.5px] font-semibold uppercase tracking-[0.26em]">
          Out Now
        </span>
        <svg
          viewBox="0 0 16 16"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.35"
          strokeLinecap="round"
          strokeLinejoin="round"
          className="hero-whisper-arrow w-3.5 h-3.5 text-amber-200/80 group-hover:translate-x-1 transition-transform duration-300"
          aria-hidden="true"
        >
          <path d="M3.5 8h9M9 4.5L12.5 8 9 11.5" />
        </svg>
      </button>

      {/* Scroll indicator anchored cleanly in the bottom fade (mobile & desktop) */}
      <div className="absolute bottom-7 md:bottom-4 left-1/2 -translate-x-1/2 z-20 flex flex-col items-center pointer-events-none">
        <div className="w-5 h-8 sm:w-6 sm:h-10 border-2 border-white/30 rounded-full flex items-start justify-center p-1.5 sm:p-2 animate-bounce opacity-70">
          <div className="w-1 h-2 sm:w-1.5 sm:h-3 bg-orange-500 rounded-full" />
        </div>
      </div>
    </section>
  );
}