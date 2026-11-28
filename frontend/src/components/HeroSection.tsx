import { useRef, useState, useCallback } from 'react';
import { HeroParticles } from './HeroParticles';

export function HeroSection() {
  const imgWrapRef = useRef<HTMLDivElement>(null);
  const heroRef = useRef<HTMLElement>(null);
  const [tilt, setTilt] = useState({ rotateX: 0, rotateY: 0, scale: 1 });

  const notifyParticles = useCallback((hovering: boolean) => {
    const canvas = heroRef.current?.querySelector('canvas') as any;
    if (canvas?.__setHover) canvas.__setHover(hovering);
  }, []);

  /* ---- Desktop Mouse move → original 3D tilt ---- */
  const handleMouseMove = useCallback((e: React.MouseEvent) => {
    const el = imgWrapRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const x = (e.clientX - rect.left) / rect.width;
    const y = (e.clientY - rect.top) / rect.height;
    const rotateY = (x - 0.5) * 22;   // ±11°
    const rotateX = (0.5 - y) * 16;   // ±8°
    setTilt({ rotateX, rotateY, scale: 1.08 });
  }, []);

  const handleMouseEnter = useCallback(() => {
    notifyParticles(true);
  }, [notifyParticles]);

  const handleMouseLeave = useCallback(() => {
    setTilt({ rotateX: 0, rotateY: 0, scale: 1 });
    notifyParticles(false);
  }, [notifyParticles]);

  return (
    <section
      ref={heroRef}
      className="relative -mt-[72px] sm:-mt-[88px] md:mt-0 flex flex-col items-center justify-center min-h-[100svh] md:min-h-[85vh] md:pt-14 pb-0 md:px-6 overflow-hidden"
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

      {/* MOBILE (< md): New Single release glass card sitting cleanly between Header and Venetian blinds */}
      <button
        type="button"
        dir="ltr"
        onClick={() => {
          const target = document.getElementById('discography') ?? document.getElementById('releases');
          target?.scrollIntoView({ behavior: 'smooth', block: 'center' });
        }}
        className="md:hidden absolute top-[88px] sm:top-[108px] left-1/2 -translate-x-1/2 z-20 inline-flex items-center gap-3 pl-2 pr-3.5 py-2 rounded-2xl bg-black/45 backdrop-blur-md border border-white/15 shadow-[0_14px_34px_rgba(0,0,0,0.55),inset_0_1px_0_rgba(255,255,255,0.14)] active:scale-[0.98] transition-all duration-200 max-w-[calc(100vw-2rem)] cursor-pointer"
        aria-label="Listen to Love's On Fire by ZOHAR feat. deVee"
      >
        <img
          src="/covers/loves-on-fire.jpg"
          alt="Love's On Fire cover"
          width="44"
          height="44"
          loading="eager"
          className="w-11 h-11 rounded-[10px] object-cover ring-1 ring-white/15 flex-shrink-0"
        />
        <div className="flex flex-col text-left min-w-0">
          <span className="inline-flex items-center gap-1.5 text-[9px] uppercase tracking-[0.22em] font-semibold text-orange-400/95">
            <span className="w-1.5 h-1.5 rounded-full bg-orange-500 shadow-[0_0_8px_rgba(249,115,22,0.9)] animate-pulse" aria-hidden="true" />
            New Release
          </span>
          <span className="text-[13px] font-bold text-white leading-tight mt-0.5 whitespace-nowrap">
            Love&apos;s On Fire <span className="font-normal text-white/75">is Out!</span>
          </span>
          <span className="text-[10.5px] text-white/55 leading-tight mt-0.5 whitespace-nowrap">
            ZOHAR (feat. deVee)
          </span>
        </div>
        <svg
          viewBox="0 0 20 20"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.8"
          strokeLinecap="round"
          strokeLinejoin="round"
          className="w-4 h-4 text-white/50 flex-shrink-0 ml-0.5"
          aria-hidden="true"
        >
          <path d="M7.5 5l5 5-5 5" />
        </svg>
      </button>

      {/* 3D Dust Particles */}
      <HeroParticles />

      {/* MOBILE (< md): Scroll indicator anchored over bottom fade */}
      <div className="md:hidden absolute bottom-7 left-1/2 -translate-x-1/2 z-20 flex flex-col items-center pointer-events-none">
        <div className="w-5 h-8 border-2 border-white/30 rounded-full flex items-start justify-center p-1.5 animate-bounce opacity-70">
          <div className="w-1 h-2 bg-orange-500 rounded-full" />
        </div>
      </div>

      {/* DESKTOP (md+): Exact original iconic circular Hero with 3D tilt & side hover glow */}
      <div className="hidden md:flex relative z-10 flex-col items-center text-center w-full mt-auto mb-auto">
        <div
          ref={imgWrapRef}
          className="relative cursor-default"
          style={{ perspective: '800px' }}
          onMouseMove={handleMouseMove}
          onMouseEnter={handleMouseEnter}
          onMouseLeave={handleMouseLeave}
        >
          <div
            className="relative max-w-[25rem] lg:max-w-[29rem]"
            style={{
              transform: `rotateX(${tilt.rotateX}deg) rotateY(${tilt.rotateY}deg) scale(${tilt.scale})`,
              transition: 'transform 0.18s ease-out',
              transformStyle: 'preserve-3d',
            }}
          >
            <img
              src="/deVee-hero-v4.jpg"
              alt="deVee"
              width="725"
              height="697"
              fetchPriority="high"
              loading="eager"
              className="relative z-10 w-full h-auto mix-blend-screen"
              style={{
                maskImage: 'radial-gradient(circle, black 45%, transparent 72%)',
                WebkitMaskImage: 'radial-gradient(circle, black 45%, transparent 72%)',
              }}
            />
            {/* Orange glow on LEFT side */}
            <div
              className="absolute -z-10 pointer-events-none top-[-10%] bottom-[-10%] transition-opacity duration-500 ease-out"
              style={{
                left: '-40%',
                width: '50%',
                background: 'radial-gradient(ellipse at 70% 50%, rgba(240,62,21,0.12) 0%, rgba(240,62,21,0.05) 40%, transparent 70%)',
                opacity: tilt.scale > 1 ? 1 : 0,
                filter: 'blur(14px)',
              }}
            />
            {/* Orange glow on RIGHT side */}
            <div
              className="absolute -z-10 pointer-events-none top-[-10%] bottom-[-10%] transition-opacity duration-500 ease-out"
              style={{
                right: '-40%',
                width: '50%',
                background: 'radial-gradient(ellipse at 30% 50%, rgba(240,62,21,0.12) 0%, rgba(240,62,21,0.05) 40%, transparent 70%)',
                opacity: tilt.scale > 1 ? 1 : 0,
                filter: 'blur(14px)',
              }}
            />
          </div>
        </div>

        {/* Desktop Scroll indicator */}
        <div className="mt-8 mb-12 pb-0 flex flex-col items-center gap-2">
          <div className="w-6 h-10 border-2 border-white/30 rounded-full flex items-start justify-center p-2 animate-bounce opacity-70">
            <div className="w-1.5 h-3 bg-orange-500 rounded-full" />
          </div>
        </div>
      </div>
    </section>
  );
}