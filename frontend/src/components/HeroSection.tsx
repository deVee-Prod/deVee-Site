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
              ? `scale(1.055) translate3d(${parallax.x.toFixed(1)}px, ${(28 + parallax.y).toFixed(1)}px, 0)`
              : 'scale(1.03) translate3d(0, 28px, 0)',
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
            className="hero-desktop-img-fade w-full h-full object-cover object-[50%_42%]"
          />
        </div>
        <div className="hero-desktop-spotlight absolute inset-0 pointer-events-none" aria-hidden="true" />
      </div>

      {/* 3D Dust Particles */}
      <HeroParticles />

      {/* Scroll indicator anchored cleanly in the bottom fade (mobile & desktop) */}
      <div className="absolute bottom-7 md:bottom-4 left-1/2 -translate-x-1/2 z-20 flex flex-col items-center pointer-events-none">
        <div className="w-5 h-8 sm:w-6 sm:h-10 border-2 border-white/30 rounded-full flex items-start justify-center p-1.5 sm:p-2 animate-bounce opacity-70">
          <div className="w-1 h-2 sm:w-1.5 sm:h-3 bg-orange-500 rounded-full" />
        </div>
      </div>
    </section>
  );
}