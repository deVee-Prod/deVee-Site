import React, { useRef, useEffect, useState } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { motion } from 'framer-motion';
import { useNoTabStop } from '../utils/useNoTabStop';

const utilities = [
  { name: "File Converter", link: "https://file-converter.devee-music.com", img: "/fileconverterlogo.webp", color: "rgba(239, 68, 68, 0.85)", desc: "Convert files easily: PNG to PDF, WAV to MP3, and much more." },
  { name: "Key Finder", link: "https://key-finder.devee-music.com", img: "/keyfinderlogo.webp", color: "rgba(147, 51, 234, 0.85)", desc: "Detect the exact musical key, Auto-Tune scale & Camelot code for any song." },
  { name: "BPM Calculator", link: "https://bpm-calculator.devee-music.com", img: "/bpmcalculatorlogo-v3.webp", color: "rgba(236, 72, 153, 0.85)", desc: "Calculate the exact BPM for any song you input." },
  { name: "Flash Juice", link: "https://flash-juice.devee-music.com", img: "/flashjuicelogo.webp", color: "rgba(249, 115, 22, 0.85)", desc: "Create a fast-paced (sped up) version of any chosen song." },
  { name: "Release Ready", link: "https://release-ready.devee-music.com", img: "/Release%20ready%20icon.webp", color: "rgba(234, 179, 8, 0.85)", desc: "Crop your artwork exactly to 3000x3000 to fit distribution platforms perfectly." },
  { name: "PDF Killer", link: "https://pdf-killer.devee-music.com", img: "/pdfkillerlogo.webp", color: "rgba(34, 197, 94, 0.85)", desc: "A fast editing tool for filling out PDF forms." },
  { name: "Instant Font", link: "https://instant-font.devee-music.com", img: "/instant-font-logo.webp", color: "rgba(59, 130, 246, 0.85)", desc: "Instantly generate unique, aesthetic fonts for Instagram, TikTok, and more." },
  { name: "LUFS Meter", link: "https://lufs-meter.devee-music.com", img: "/lufsmeterlogo-v2.webp", color: "rgba(20, 184, 166, 0.85)", desc: "Measure Integrated LUFS, True Peak & Spotify/Apple Music loudness penalty." },
];

type ToolItem = typeof utilities[number];

// Balanced 8-tool Solar System alternating 4 inner / 4 outer every 45°
const desktopOrbitTools: Array<{
  tool: ToolItem;
  radiusFactor: number;
  startAngle: number;
  driftPhase: number;
}> = [
  { tool: utilities[0], radiusFactor: 0.72, startAngle: 0, driftPhase: 0.0 },   // File Converter (Red) — inner
  { tool: utilities[1], radiusFactor: 1.09, startAngle: 45, driftPhase: 0.8 },  // Key Finder (Purple) — outer
  { tool: utilities[3], radiusFactor: 0.68, startAngle: 90, driftPhase: 1.6 },  // Flash Juice (Orange) — inner
  { tool: utilities[5], radiusFactor: 1.12, startAngle: 135, driftPhase: 2.4 }, // PDF Killer (Green) — outer
  { tool: utilities[2], radiusFactor: 0.74, startAngle: 180, driftPhase: 3.2 }, // BPM Calculator (Pink) — inner
  { tool: utilities[4], radiusFactor: 1.08, startAngle: 225, driftPhase: 4.0 }, // Release Ready (Yellow) — outer
  { tool: utilities[6], radiusFactor: 0.72, startAngle: 270, driftPhase: 4.8 }, // Instant Font (Blue) — inner
  { tool: utilities[7], radiusFactor: 1.10, startAngle: 315, driftPhase: 5.6 }, // LUFS Meter (Turquoise) — outer
];

// ─────────────────────────────────────────────
// Desktop Solar System (Single Crisp Ring with Organic Radial Spread)
// ─────────────────────────────────────────────
function SolarSystem() {
  const [hoveredTool, setHoveredTool] = useState<string | null>(null);
  const [selectedTool, setSelectedTool] = useState<ToolItem | null>(null);
  const [stageWidth, setStageWidth] = useState(1360);
  const stageRef = useRef<HTMLDivElement>(null);
  const animRef = useRef<number>(0);
  const lastTimeRef = useRef<number>(0);
  const elapsedRef = useRef<number>(0);

  useEffect(() => {
    const updateWidth = () => {
      const vw = typeof window !== 'undefined' ? window.innerWidth : 1360;
      const measured = stageRef.current?.getBoundingClientRect().width || vw;
      setStageWidth(Math.min(1440, Math.max(740, Math.min(vw - 24, measured))));
    };
    updateWidth();
    window.addEventListener('resize', updateWidth);
    return () => window.removeEventListener('resize', updateWidth);
  }, []);

  const W = stageWidth;
  const H = 530;
  const CX = W / 2;
  const CY = 250;
  const ORBIT_RX = Math.min(535, Math.max(295, W * 0.385));
  const ORBIT_RY = 156;
  const INNER_RX = ORBIT_RX * 0.58;
  const INNER_RY = Math.round(ORBIT_RY * 0.58);
  const SPEED = 0.012;

  const [angles, setAngles] = useState(() => desktopOrbitTools.map(t => t.startAngle));
  const [elapsed, setElapsed] = useState(0);

  useEffect(() => {
    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) return;

    let paused = false;
    const onVisibility = () => {
      paused = document.hidden;
      if (!paused) lastTimeRef.current = 0;
    };
    document.addEventListener('visibilitychange', onVisibility);

    const tick = (time: number) => {
      if (!lastTimeRef.current) lastTimeRef.current = time;
      const delta = Math.min(40, time - lastTimeRef.current);
      lastTimeRef.current = time;

      if (!paused && !hoveredTool && !selectedTool) {
        const step = SPEED * delta;
        elapsedRef.current += delta * 0.001;
        setElapsed(elapsedRef.current);
        setAngles(prev => prev.map(a => (a + step) % 360));
      }
      animRef.current = requestAnimationFrame(tick);
    };

    animRef.current = requestAnimationFrame(tick);
    return () => {
      cancelAnimationFrame(animRef.current);
      document.removeEventListener('visibilitychange', onVisibility);
    };
  }, [hoveredTool, selectedTool, SPEED]);

  const toXY = (angleDeg: number, rx: number, ry: number) => {
    const rad = (angleDeg * Math.PI) / 180;
    return {
      x: CX + rx * Math.cos(rad),
      y: CY + ry * Math.sin(rad),
    };
  };

  const allItems = desktopOrbitTools
    .map((item, i) => {
      // Subtle organic radial breathing (+/- 2.5%) around each tool's offset
      const breathe = 1 + Math.sin(elapsed * 0.55 + item.driftPhase) * 0.025;
      const factor = item.radiusFactor * breathe;
      const pos = toXY(angles[i], ORBIT_RX * factor, ORBIT_RY * factor);
      return { tool: item.tool, pos, angle: angles[i], i };
    })
    .sort((a, b) => a.pos.y - b.pos.y);

  const iconSize = (depth: number) => 46 + depth * 30; // 46px far back -> 76px close front

  return (
    <div ref={stageRef} className="relative select-none w-full" style={{ height: H }}>
      <div
        style={{
          position: 'absolute',
          width: W,
          height: H,
          left: '50%',
          transform: 'translateX(-50%)',
        }}
      >
        {/* Layer 1: Outer + Inner 3D Orbit Rings */}
        <svg
          width={W}
          height={H}
          viewBox={`0 0 ${W} ${H}`}
          style={{ position: 'absolute', inset: 0, pointerEvents: 'none', zIndex: 1 }}
        >
          <defs>
            <linearGradient id="orbitDepthOuter" x1="0%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stopColor="rgba(234,179,8,0.08)" />
              <stop offset="50%" stopColor="rgba(234,179,8,0.18)" />
              <stop offset="100%" stopColor="rgba(249,115,22,0.34)" />
            </linearGradient>
            <linearGradient id="orbitDepthInner" x1="0%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stopColor="rgba(234,179,8,0.14)" />
              <stop offset="50%" stopColor="rgba(234,179,8,0.28)" />
              <stop offset="100%" stopColor="rgba(245,158,11,0.52)" />
            </linearGradient>
          </defs>
          <ellipse cx={CX} cy={CY} rx={ORBIT_RX} ry={ORBIT_RY} fill="none" stroke="url(#orbitDepthOuter)" strokeWidth="1" />
          <ellipse cx={CX} cy={CY} rx={INNER_RX} ry={INNER_RY} fill="none" stroke="url(#orbitDepthInner)" strokeWidth="1.2" />
          <ellipse cx={CX} cy={CY} rx={INNER_RX + 3} ry={INNER_RY + 1.5} fill="none" stroke="rgba(234,179,8,0.08)" strokeWidth="0.6" />
        </svg>

        {/* Layer 2: Central Sun at zIndex = CY */}
        <svg
          width={W}
          height={H}
          viewBox={`0 0 ${W} ${H}`}
          style={{ position: 'absolute', inset: 0, pointerEvents: 'none', zIndex: Math.round(CY) }}
        >
          <defs>
            <filter id="starGlow" x="-100%" y="-100%" width="300%" height="300%">
              <feGaussianBlur stdDeviation="14" result="blur" />
              <feComposite in="SourceGraphic" in2="blur" operator="over" />
            </filter>
            <radialGradient id="sunGradientOrange">
              <stop offset="0%" stopColor="#fff7ed" />
              <stop offset="30%" stopColor="#f97316" />
              <stop offset="100%" stopColor="rgba(249, 115, 22, 0)" />
            </radialGradient>
          </defs>
          <circle cx={CX} cy={CY} r={60} fill="rgba(234,179,8,0.06)" />
          <circle cx={CX} cy={CY} r={32} fill="rgba(249,115,22,0.14)" />
          <g filter="url(#starGlow)">
            <circle cx={CX} cy={CY} r={40} fill="rgba(249, 115, 22, 0.18)">
              <animate attributeName="r" values="35;43;35" dur="3.2s" repeatCount="indefinite" />
              <animate attributeName="opacity" values="0.34;0.64;0.34" dur="3.2s" repeatCount="indefinite" />
            </circle>
            <circle cx={CX} cy={CY} r={15} fill="url(#sunGradientOrange)" />
          </g>
        </svg>

        {/* Layer 3: All 6 Tools Orbiting Organically Around the Ring */}
        {allItems.map(({ tool, pos, angle, i }) => {
          const itemKey = `tool-${i}`;
          const isHovered = hoveredTool === itemKey;
          const sinVal = Math.sin((angle * Math.PI) / 180);
          const depth = (sinVal + 1) / 2; // 0 = far back, 1 = close front
          const size = iconSize(depth);

          const backBlur = isHovered ? 0 : depth < 0.35 ? ((0.35 - depth) / 0.35) * 1.15 : 0;
          const depthOpacity = isHovered ? 1 : 0.54 + depth * 0.46;
          const depthBrightness = isHovered ? 1.06 : 0.78 + depth * 0.24;

          return (
            <div
              key={itemKey}
              onClick={() => setSelectedTool(tool)}
              onMouseEnter={() => setHoveredTool(itemKey)}
              onMouseLeave={() => setHoveredTool(null)}
              style={{
                position: 'absolute',
                left: 0,
                top: 0,
                transform: `translate3d(${pos.x}px, ${pos.y}px, 0) translate(-50%, -50%)`,
                zIndex: isHovered ? 900 : Math.round(pos.y),
                opacity: depthOpacity,
                transition: 'opacity 0.22s ease',
                willChange: 'transform',
                cursor: 'pointer',
              }}
              className="group"
            >
              <div
                className="relative transition-transform duration-200 ease-out"
                style={{
                  width: size,
                  height: size,
                  transform: isHovered ? 'scale(1.14)' : 'scale(1)',
                  filter: `blur(${backBlur.toFixed(2)}px) brightness(${depthBrightness.toFixed(2)})`,
                  transition: 'transform 0.22s ease-out, filter 0.22s ease-out',
                }}
              >
                <div
                  style={{
                    width: size,
                    height: size,
                    borderRadius: '50%',
                    overflow: 'hidden',
                    border: `1.5px solid ${
                      isHovered
                        ? tool.color
                        : `rgba(255,255,255,${(0.14 + depth * 0.18).toFixed(2)})`
                    }`,
                    boxShadow: isHovered
                      ? `0 0 24px ${tool.color}, 0 0 48px ${tool.color.replace('0.85', '0.35')}`
                      : `0 ${Math.round(4 + depth * 8)}px ${Math.round(12 + depth * 12)}px rgba(0,0,0,${(0.35 + depth * 0.3).toFixed(2)})`,
                    transition: 'box-shadow 0.25s ease, border-color 0.25s ease',
                  }}
                >
                  <img
                    src={tool.img}
                    alt={tool.name}
                    loading="lazy"
                    style={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block' }}
                  />
                </div>

                {/* Discreet Hover-Only Name Pill */}
                {isHovered && (
                  <div
                    className="pointer-events-none absolute left-1/2 -translate-x-1/2 top-full mt-2.5 px-3 py-1 rounded-full bg-black/85 backdrop-blur-md border border-white/15 text-white text-[10px] font-bold uppercase tracking-[0.18em] whitespace-nowrap shadow-xl"
                  >
                    {tool.name}
                  </div>
                )}
              </div>
            </div>
          );
        })}

        {/* Symmetrically Spaced Caption Below Orbit */}
        <div
          style={{
            position: 'absolute',
            top: CY + Math.round(ORBIT_RY * 1.16) + 52,
            left: '50%',
            transform: 'translateX(-50%)',
            fontSize: 9,
            letterSpacing: '0.35em',
            color: 'rgba(255,255,255,0.5)',
            fontWeight: 700,
            textTransform: 'uppercase',
            whiteSpace: 'nowrap',
            pointerEvents: 'none',
          }}
        >
          Free Tools
        </div>
      </div>

      {/* Modal */}
      {selectedTool && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-5 bg-black/70 backdrop-blur-md" style={{ pointerEvents: 'auto' }} onClick={() => setSelectedTool(null)}>
          <div className="bg-[#0a0a0a] border border-white/10 rounded-3xl p-8 max-w-[320px] md:max-w-[380px] w-full shadow-2xl relative flex flex-col items-center text-center animate-in fade-in zoom-in duration-200" onClick={e => e.stopPropagation()}>
            <button onClick={() => setSelectedTool(null)} className="absolute top-5 right-5 text-white/40 hover:text-white transition-colors">
              <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M18 6L6 18M6 6l12 12"/></svg>
            </button>
            <div className="w-24 h-24 md:w-28 md:h-28 rounded-full overflow-hidden border border-white/10 mb-6 shadow-lg" style={{ boxShadow: `0 0 35px ${selectedTool.color.replace('0.85', '0.4')}` }}>
              <img src={selectedTool.img} alt={selectedTool.name} className="w-full h-full object-cover" />
            </div>
            <h3 className="text-2xl md:text-3xl font-black text-white tracking-widest uppercase mb-3 drop-shadow-md">{selectedTool.name}</h3>
            <p className="text-white/50 text-sm md:text-base font-medium mb-8 leading-relaxed px-2">
              {selectedTool.desc}
            </p>
            <a href={selectedTool.link} target="_blank" rel="noopener noreferrer" onClick={() => setSelectedTool(null)} className="block w-full py-4 rounded-2xl font-bold uppercase tracking-[0.25em] text-[12px] md:text-[13px] text-black bg-white hover:bg-gray-200 hover:scale-[1.02] active:scale-[0.98] transition-all shadow-[0_0_20px_rgba(255,255,255,0.2)]">
              Get in!
            </a>
          </div>
        </div>
      )}
    </div>
  );
}


// ─────────────────────────────────────────────
// Mobile 3D Tools Carousel
// ─────────────────────────────────────────────
function MobileTools3D() {
  const [activeFree, setActiveFree] = useState(0);

  const getFreeVariant = (index: number) => {
    const diff = index - activeFree;
    let wrappedDiff = diff;
    if (Math.abs(diff) > utilities.length / 2) {
      if (diff > 0) wrappedDiff = diff - utilities.length;
      else wrappedDiff = diff + utilities.length;
    }

    if (wrappedDiff === 0) return 'center';
    if (wrappedDiff === 1) return 'right';
    if (wrappedDiff === -1) return 'left';
    return 'back';
  };

  const freeVariants = {
    center: { x: '0%', scale: 1.12, zIndex: 10, opacity: 1, rotateY: 0, filter: 'brightness(100%)' },
    left: { x: '-58%', scale: 0.72, zIndex: 5, opacity: 0.52, rotateY: 45, filter: 'brightness(40%)' },
    right: { x: '58%', scale: 0.72, zIndex: 5, opacity: 0.52, rotateY: -45, filter: 'brightness(40%)' },
    back: { x: '0%', scale: 0.4, zIndex: 1, opacity: 0, rotateY: 0, filter: 'brightness(10%)' }
  };

  const handleFreeNext = () => setActiveFree((prev) => (prev + 1) % utilities.length);
  const handleFreePrev = () => setActiveFree((prev) => (prev - 1 + utilities.length) % utilities.length);

  const touchStartX = useRef<number | null>(null);
  const handleTouchStart = (e: React.TouchEvent) => { touchStartX.current = e.touches[0].clientX; };
  const handleTouchEnd = (e: React.TouchEvent) => {
    if (touchStartX.current === null) return;
    const diff = touchStartX.current - e.changedTouches[0].clientX;
    if (diff > 50) handleFreeNext();
    else if (diff < -50) handleFreePrev();
    touchStartX.current = null;
  };

  return (
    <div className="flex flex-col w-full mt-2 mb-6 overflow-hidden">
      <div className="flex flex-col items-center">
        <h3 className="text-white/45 text-[10px] tracking-[0.25em] font-bold uppercase mb-8">
          Free Tools
        </h3>

        <div
          className="relative w-full max-w-[400px] h-[135px] flex justify-center items-center perspective-[1000px] transform-gpu"
          onTouchStart={handleTouchStart}
          onTouchEnd={handleTouchEnd}
        >
          {utilities.map((tool, index) => {
            const variant = getFreeVariant(index);
            const isActive = variant === 'center';
            return (
              <motion.div
                key={tool.name}
                variants={freeVariants}
                initial={false}
                animate={variant}
                transition={{ duration: 0.5, ease: [0.2, 0.8, 0.2, 1] }}
                onClick={() => isActive ? window.open(tool.link, '_blank') : setActiveFree(index)}
                className="absolute w-[104px] h-[104px] rounded-full cursor-pointer flex items-center justify-center"
                style={{ transformStyle: 'preserve-3d' }}
              >
                <div
                  className="w-full h-full rounded-full overflow-hidden border transition-colors duration-300 relative"
                  style={{
                    borderColor: isActive ? tool.color : 'rgba(255, 255, 255, 0.1)',
                    boxShadow: isActive ? `0 0 30px ${tool.color.replace('0.85', '0.45')}` : '0 10px 20px rgba(0,0,0,0.5)'
                  }}
                >
                  <img src={tool.img} alt={tool.name} className="w-full h-full object-cover" />
                </div>
              </motion.div>
            );
          })}

          {/* Navigation Arrows */}
          <motion.button
            onClick={handleFreePrev}
            animate={{ x: [-3, 0, -3] }}
            transition={{ repeat: Infinity, duration: 2, ease: "easeInOut" }}
            className="absolute left-10 sm:left-12 z-20 p-2 text-white/50 hover:text-white"
          >
            <ChevronLeft size={28} />
          </motion.button>
          <motion.button
            onClick={handleFreeNext}
            animate={{ x: [3, 0, 3] }}
            transition={{ repeat: Infinity, duration: 2, ease: "easeInOut" }}
            className="absolute right-10 sm:right-12 z-20 p-2 text-white/50 hover:text-white"
          >
            <ChevronRight size={28} />
          </motion.button>
        </div>
        <div className="mt-5 min-h-[64px] flex flex-col items-center justify-start text-center px-4">
          <h4 className="text-white text-lg font-black tracking-widest uppercase drop-shadow-md">
            {utilities[activeFree].name}
          </h4>
          <p className="text-white/50 text-[11px] leading-snug mt-1 max-w-[260px]">
            {utilities[activeFree].desc}
          </p>
        </div>
      </div>
    </div>
  );
}

export function UtilitiesSection() {
  const decorativeRef = useNoTabStop<HTMLDivElement>();
  return (
    <section className="pt-0 pb-12" id="utilities">
      <div className="container mx-auto px-4">

        {/* Title */}
        <div className="flex flex-col items-center relative z-10 -mt-2 sm:-mt-6 mb-0">
          <img src="/tools for artists.webp" alt="Tools for Artists" className="w-[85%] max-w-[250px] md:max-w-[600px] h-auto object-contain mx-auto" />
        </div>

        {/* Screen Reader Only List of Tools */}
        <div className="sr-only">
          <h2>deVee Tools for Artists</h2>
          <ul>
            {utilities.map(tool => (
              <li key={tool.name}>
                <a href={tool.link} target="_blank" rel="noopener noreferrer">
                  {tool.name} - {tool.desc}
                </a>
              </li>
            ))}
          </ul>
        </div>

        {/* Desktop Solar System & Mobile 3D Carousel (Hidden from screen readers) */}
        <div ref={decorativeRef} className="flex flex-col items-center justify-center overflow-hidden sm:overflow-visible -mx-4 sm:mx-0 -mt-10 md:-mt-8" aria-hidden="true">
          <div className="hidden md:block w-full">
            <SolarSystem />
          </div>
          <div className="block md:hidden w-full mt-4">
            <MobileTools3D />
          </div>
        </div>

      </div>

      <style dangerouslySetInnerHTML={{ __html: `
        .hide-scrollbar::-webkit-scrollbar { display: none; }
        .hide-scrollbar { -ms-overflow-style: none; scrollbar-width: none; }
      `}} />
    </section>
  );
}