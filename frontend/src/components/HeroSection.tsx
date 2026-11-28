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
    setParallax({ x: -nx * 16, y: -ny * 10, active: true });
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
      className="relative flex flex-col items-center justify-center min-h-[calc(100svh-60px)] md:min-h-[85vh] overflow-hidden"
    >
      {/* Full-bleed Widescreen Venetian-Blinds Portrait */}
      <div className="absolute inset-0 flex items-center justify-center pointer-events-none select-none">
        <div className="relative w-full h-full md:max-w-[1220px] overflow-hidden">
          <div
            className="w-full h-full will-change-transform"
            style={{
              transform: parallax.active
                ? `scale(1.035) translate3d(${parallax.x.toFixed(1)}px, ${parallax.y.toFixed(1)}px, 0)`
                : 'scale(1) translate3d(0, 0, 0)',
              transition: 'transform 0.25s ease-out',
            }}
          >
            <img
              src="/deVee-hero-v5.jpg"
              alt="deVee"
              width="1376"
              height="768"
              fetchPriority="high"
              loading="eager"
              className="hero-blinds-mask w-full h-full object-cover object-[50%_42%] scale-[1.04] md:scale-100"
            />
          </div>
          <div className="hero-blinds-vignette absolute inset-0 pointer-events-none" aria-hidden="true" />
        </div>
      </div>

      {/* 3D Dust Particles layered cleanly over the atmospheric studio backdrop */}
      <HeroParticles />

      {/* Scroll indicator anchored gently in the bottom fade */}
      <div className="absolute bottom-7 sm:bottom-9 left-1/2 -translate-x-1/2 z-20 flex flex-col items-center pointer-events-none">
        <div className="w-5 h-8 sm:w-6 sm:h-10 border-2 border-white/30 rounded-full flex items-start justify-center p-1.5 sm:p-2 animate-bounce opacity-70">
          <div className="w-1 h-2 sm:w-1.5 sm:h-3 bg-orange-500 rounded-full" />
        </div>
      </div>
    </section>
  );
}