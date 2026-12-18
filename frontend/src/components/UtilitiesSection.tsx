import React, { useRef, useState } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { motion } from 'framer-motion';
import { useNoTabStop } from '../utils/useNoTabStop';

const utilities = [
  { name: "File Converter", link: "https://file-converter.devee-music.com", img: "/fileconverterlogo.webp", color: "rgba(239, 68, 68, 0.85)", desc: "Convert files easily: PNG to PDF, WAV to MP3, and much more." },
  { name: "BPM Calculator", link: "https://bpm-calculator.devee-music.com", img: "/bpmcalculatorlogo.webp", color: "rgba(236, 72, 153, 0.85)", desc: "Calculate the exact BPM for any song you input." },
  { name: "Flash Juice", link: "https://flash-juice.devee-music.com", img: "/flashjuicelogo.webp", color: "rgba(249, 115, 22, 0.85)", desc: "Create a fast-paced (sped up) version of any chosen song." },
  { name: "Release Ready", link: "https://release-ready.devee-music.com", img: "/Release%20ready%20icon.webp", color: "rgba(234, 179, 8, 0.85)", desc: "Crop your artwork exactly to 3000x3000 to fit distribution platforms perfectly." },
  { name: "PDF Killer", link: "https://pdf-killer.devee-music.com", img: "/pdfkillerlogo.webp", color: "rgba(34, 197, 94, 0.85)", desc: "A fast editing tool for filling out PDF forms." },
  { name: "Instant Font", link: "https://instant-font.devee-music.com", img: "/instant-font-logo.webp", color: "rgba(59, 130, 246, 0.85)", desc: "Instantly generate unique, aesthetic fonts for Instagram, TikTok, and more." },
];

type ToolItem = typeof utilities[number];

// Dispersed color order along the sweeping 3D crescent arc (left -> right)
const desktopArcTools: Array<{
  tool: ToolItem;
  x: number;     // percentage across stage
  y: number;     // percentage down stage
  size: number;  // base diameter in px (outer smaller -> center larger for 3D depth)
  opacity: number;
  floatDur: number;
  floatDelay: number;
}> = [
  { tool: utilities[0], x: 10, y: 34, size: 70, opacity: 0.84, floatDur: 4.4, floatDelay: 0.0 }, // File Converter (Red)
  { tool: utilities[5], x: 25, y: 56, size: 80, opacity: 0.93, floatDur: 4.9, floatDelay: 0.7 }, // Instant Font (Blue)
  { tool: utilities[2], x: 41.5, y: 69, size: 90, opacity: 1.0, floatDur: 4.5, floatDelay: 1.3 }, // Flash Juice (Orange)
  { tool: utilities[4], x: 58.5, y: 69, size: 90, opacity: 1.0, floatDur: 4.7, floatDelay: 0.4 }, // PDF Killer (Green)
  { tool: utilities[1], x: 75, y: 56, size: 80, opacity: 0.93, floatDur: 5.1, floatDelay: 1.1 }, // BPM Calculator (Pink)
  { tool: utilities[3], x: 90, y: 34, size: 70, opacity: 0.84, floatDur: 4.6, floatDelay: 1.8 }, // Release Ready (Yellow)
];

// ─────────────────────────────────────────────
// Desktop Floating 3D Arc
// ─────────────────────────────────────────────
function FloatingToolsArc() {
  const [hoveredIdx, setHoveredIdx] = useState<number | null>(null);
  const [selectedTool, setSelectedTool] = useState<ToolItem | null>(null);
  const activeTool = hoveredIdx !== null ? desktopArcTools[hoveredIdx].tool : null;

  return (
    <div className="relative select-none w-full max-w-[1160px] mx-auto" style={{ height: 420 }}>
      {/* Ambient horizon glow nestled inside the arc — subtly tints to hovered tool color */}
      <div
        className="pointer-events-none absolute left-1/2 top-[38%] -translate-x-1/2 -translate-y-1/2 w-[440px] h-[200px] rounded-full transition-all duration-500"
        style={{
          background: activeTool
            ? `radial-gradient(ellipse at center, ${activeTool.color.replace('0.85', '0.24')} 0%, rgba(249, 115, 22, 0.06) 45%, rgba(0, 0, 0, 0) 72%)`
            : 'radial-gradient(ellipse at center, rgba(249, 115, 22, 0.20) 0%, rgba(234, 179, 8, 0.06) 45%, rgba(0, 0, 0, 0) 72%)',
          filter: 'blur(22px)',
        }}
      />

      {/* Centered Dynamic Spotlight Readout */}
      <div className="pointer-events-none absolute left-1/2 top-[22%] -translate-x-1/2 text-center w-full max-w-[420px] px-4 z-10">
        <div
          key={activeTool ? activeTool.name : 'idle'}
          className="transition-all duration-300"
        >
          <h3 className="text-white text-xl lg:text-2xl font-black tracking-[0.22em] uppercase drop-shadow-[0_2px_18px_rgba(0,0,0,0.8)]">
            {activeTool ? activeTool.name : 'FREE TOOLS'}
          </h3>
          <p className="text-white/55 text-xs lg:text-[13px] font-medium mt-2 leading-relaxed min-h-[38px]">
            {activeTool
              ? activeTool.desc
              : 'Hover any tool to preview — click to launch for free.'}
          </p>
        </div>
      </div>

      {/* 6 Floating Tool Medallions Arranged in a Sweeping 3D Crescent Arc */}
      {desktopArcTools.map(({ tool, x, y, size, opacity, floatDur, floatDelay }, idx) => {
        const isHovered = hoveredIdx === idx;
        const isDimmed = hoveredIdx !== null && !isHovered;

        return (
          <div
            key={tool.name}
            onClick={() => setSelectedTool(tool)}
            onMouseEnter={() => setHoveredIdx(idx)}
            onMouseLeave={() => setHoveredIdx(null)}
            style={{
              position: 'absolute',
              left: `${x}%`,
              top: `${y}%`,
              transform: 'translate(-50%, -50%)',
              zIndex: isHovered ? 40 : Math.round(y),
              cursor: 'pointer',
            }}
          >
            <div
              className="arc-float-node"
              style={{
                animation: `arcFloat ${floatDur}s ease-in-out ${floatDelay}s infinite`,
                animationPlayState: isHovered ? 'paused' : 'running',
              }}
            >
              <div
                className="relative flex flex-col items-center transition-all duration-300 ease-out"
                style={{
                  transform: isHovered ? 'scale(1.18) translateY(-8px)' : 'scale(1)',
                  opacity: isDimmed ? opacity * 0.62 : opacity,
                  filter: isDimmed ? 'brightness(0.82)' : 'brightness(1)',
                }}
              >
                <div
                  style={{
                    width: size,
                    height: size,
                    borderRadius: '50%',
                    overflow: 'hidden',
                    border: `1.5px solid ${isHovered ? tool.color : 'rgba(255, 255, 255, 0.18)'}`,
                    boxShadow: isHovered
                      ? `0 0 28px ${tool.color}, 0 0 56px ${tool.color.replace('0.85', '0.38')}, 0 18px 34px rgba(0, 0, 0, 0.7)`
                      : '0 14px 30px rgba(0, 0, 0, 0.62), inset 0 1px 0 rgba(255, 255, 255, 0.12)',
                    transition: 'box-shadow 0.28s ease, border-color 0.28s ease',
                  }}
                >
                  <img
                    src={tool.img}
                    alt={tool.name}
                    loading="lazy"
                    style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                  />
                </div>
              </div>
            </div>
          </div>
        );
      })}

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

        {/* Desktop Floating 3D Arc & Mobile 3D Carousel (Hidden from screen readers) */}
        <div ref={decorativeRef} className="flex flex-col items-center justify-center overflow-hidden sm:overflow-visible -mx-4 sm:mx-0 -mt-10 md:-mt-6" aria-hidden="true">
          <div className="hidden md:block w-full">
            <FloatingToolsArc />
          </div>
          <div className="block md:hidden w-full mt-4">
            <MobileTools3D />
          </div>
        </div>

      </div>

      <style dangerouslySetInnerHTML={{ __html: `
        .hide-scrollbar::-webkit-scrollbar { display: none; }
        .hide-scrollbar { -ms-overflow-style: none; scrollbar-width: none; }
        @keyframes arcFloat {
          0%, 100% { transform: translateY(0px); }
          50% { transform: translateY(-9px); }
        }
        @media (prefers-reduced-motion: reduce) {
          .arc-float-node { animation: none !important; }
        }
      `}} />
    </section>
  );
}