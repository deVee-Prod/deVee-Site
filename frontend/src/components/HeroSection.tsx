import { useRef, useState, useCallback } from 'react';
import { HeroParticles } from './HeroParticles';

export function HeroSection() {
  const heroRef = useRef<HTMLElement>(null);
  const [motion, setMotion] = useState({ rx: 0, ry: 0, tx: 0, ty: 0, active: false });

  const notifyParticles = useCallback((hovering: boolean) => {
    const canvas = heroRef.current?.querySelector('canvas') as any;
    if (canvas?.__setHover) canvas.__setHover(hovering);
  }, []);

  /* ---- Subtle desktop 3D tilt + parallax ---- */
  const handleMouseMove = useCallback((e: React.MouseEvent<HTMLElement>) => {
    const el = heroRef.current;
    if (!el || window.innerWidth < 768) return;
    const rect = el.getBoundingClientRect();
    const nx = (e.clientX - rect.left) / rect.width - 0.5;
    const ny = (e.clientY - rect.top) / rect.height - 0.5;
    setMotion({
      ry: nx * 10,
      rx: -ny * 7,
      tx: -nx * 14,
      ty: -ny * 8,
      active: true,
    });
  }, []);

  const handleMouseEnter = useCallback(() => {
    notifyParticles(true);
  }, [notifyParticles]);

  const handleMouseLeave = useCallback(() => {
    setMotion({ rx: 0, ry: 0, tx: 0, ty: 0, active: false });
    notifyParticles(false);
  }, [notifyParticles]);

  return (
    <section
      ref={heroRef}
      onMouseMove={handleMouseMove}
      onMouseEnter={handleMouseEnter}
      onMouseLeave={handleMouseLeave}
      className="relative -mt-[60px] sm:-mt-[80px] flex flex-col items-center justify-center min-h-[100svh] md:min-h-[92vh] overflow-hidden"
    >
      {/* Full-bleed Studio Portrait flowing seamlessly behind the Header */}
      <div
        className="absolute inset-0 flex items-center justify-center pointer-events-none select-none"
        style={{ perspective: '1100px' }}
      >
        <div className="relative w-full h-full md:max-w-[1000px] overflow-hidden">
          <div
            className="w-full h-full will-change-transform"
            style={{
              transform: motion.active
                ? `rotateX(${motion.rx.toFixed(2)}deg) rotateY(${motion.ry.toFixed(2)}deg) scale(1.045) translate3d(${motion.tx.toFixed(1)}px, ${motion.ty.toFixed(1)}px, 0)`
                : 'rotateX(0deg) rotateY(0deg) scale(1) translate3d(0, 0, 0)',
              transition: 'transform 0.22s ease-out',
            }}
          >
            <img
              src="/deVee-hero-v6.jpg"
              alt="deVee"
              width="1171"
              height="901"
              fetchPriority="high"
              loading="eager"
              className="hero-blinds-mask w-full h-full object-cover object-[52%_44%] md:object-[52%_36%]"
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