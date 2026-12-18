import React, { useRef, useEffect, useState } from 'react';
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
type PlanetKind = 'saturn-amber' | 'neptune-ice' | 'obsidian-ember';

type OrbitBody =
  | { kind: 'tool'; tool: ToolItem }
  | { kind: 'planet'; planet: PlanetKind; id: string };

// 2-ring desktop layout:
// Inner ring: 2 clickable tools + 1 decorative ringed planet
const desktopInnerBodies: OrbitBody[] = [
  { kind: 'tool', tool: utilities[0] }, // File Converter (Red)
  { kind: 'planet', planet: 'saturn-amber', id: 'planet-saturn' },
  { kind: 'tool', tool: utilities[5] }, // Instant Font (Blue)
];

// Outer ring: 4 clickable tools + 2 decorative ringed planets
const desktopOuterBodies: OrbitBody[] = [
  { kind: 'tool', tool: utilities[2] }, // Flash Juice (Orange)
  { kind: 'planet', planet: 'neptune-ice', id: 'planet-neptune' },
  { kind: 'tool', tool: utilities[4] }, // PDF Killer (Green)
  { kind: 'tool', tool: utilities[1] }, // BPM Calculator (Pink)
  { kind: 'planet', planet: 'obsidian-ember', id: 'planet-ember' },
  { kind: 'tool', tool: utilities[3] }, // Release Ready (Yellow)
];

// ─────────────────────────────────────────────
// Decorative Non-Clickable Cosmic Planets (True 3D Ring Occlusion)
// ─────────────────────────────────────────────
function CosmicPlanet({ kind, size, depth }: { kind: PlanetKind; size: number; depth: number }) {
  const uid = `cp-${kind}`;
  // Canvas is 2.5x sphere diameter so tilted rings & moonlets never clip
  const box = Math.round(size * 2.5);
  const glowAlpha = (0.16 + depth * 0.2).toFixed(2);

  if (kind === 'saturn-amber') {
    return (
      <svg
        width={box}
        height={box}
        viewBox="-65 -65 130 130"
        style={{ overflow: 'visible', display: 'block', pointerEvents: 'none' }}
      >
        <defs>
          <radialGradient id={`${uid}-sphere`} cx="34%" cy="28%" r="72%">
            <stop offset="0%" stopColor="#fff4d4" />
            <stop offset="28%" stopColor="#f5b041" />
            <stop offset="64%" stopColor="#9c4215" />
            <stop offset="92%" stopColor="#2c1006" />
            <stop offset="100%" stopColor="#120603" />
          </radialGradient>
          <radialGradient id={`${uid}-halo`} cx="50%" cy="50%" r="50%">
            <stop offset="45%" stopColor={`rgba(245, 158, 11, ${glowAlpha})`} />
            <stop offset="100%" stopColor="rgba(245, 158, 11, 0)" />
          </radialGradient>
          <linearGradient id={`${uid}-ring`} x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="rgba(251, 191, 36, 0.08)" />
            <stop offset="22%" stopColor="rgba(253, 224, 71, 0.58)" />
            <stop offset="50%" stopColor="rgba(255, 247, 237, 0.72)" />
            <stop offset="78%" stopColor="rgba(245, 158, 11, 0.52)" />
            <stop offset="100%" stopColor="rgba(217, 119, 6, 0.08)" />
          </linearGradient>
          <clipPath id={`${uid}-clip`}>
            <circle cx="0" cy="0" r="26" />
          </clipPath>
        </defs>

        {/* Ambient atmospheric glow */}
        <circle cx="0" cy="0" r="42" fill={`url(#${uid}-halo)`} />

        {/* Back half of tilted rings (drawn behind sphere) */}
        <g transform="rotate(-22)">
          <path d="M -56 0 A 56 15.5 0 0 1 56 0" fill="none" stroke={`url(#${uid}-ring)`} strokeWidth="5.2" strokeLinecap="round" opacity="0.55" />
          <path d="M -45 0 A 45 12 0 0 1 45 0" fill="none" stroke="rgba(254, 240, 138, 0.42)" strokeWidth="2.4" opacity="0.5" />
          <path d="M -37 0 A 37 9.5 0 0 1 37 0" fill="none" stroke="rgba(251, 146, 60, 0.25)" strokeWidth="1.2" opacity="0.45" />
        </g>

        {/* Planet sphere + subtle gas bands */}
        <circle cx="0" cy="0" r="26" fill={`url(#${uid}-sphere)`} />
        <g clipPath={`url(#${uid}-clip)`} opacity="0.28">
          <ellipse cx="0" cy="-9" rx="30" ry="4.5" fill="#fef3c7" transform="rotate(-14)" />
          <ellipse cx="0" cy="1" rx="30" ry="3.2" fill="#7c2d12" transform="rotate(-14)" />
          <ellipse cx="0" cy="9" rx="30" ry="4" fill="#fbbf24" transform="rotate(-14)" />
        </g>
        {/* Subtle ring shadow cast on planet */}
        <g clipPath={`url(#${uid}-clip)`} transform="rotate(-22)">
          <path d="M -32 4 A 46 12.5 0 0 0 32 4" fill="none" stroke="rgba(10, 4, 2, 0.42)" strokeWidth="3.2" />
        </g>
        {/* Specular atmospheric rim */}
        <circle cx="0" cy="0" r="25.5" fill="none" stroke="rgba(255, 244, 214, 0.22)" strokeWidth="0.9" />

        {/* Front half of tilted rings (drawn over sphere) */}
        <g transform="rotate(-22)">
          <path d="M -56 0 A 56 15.5 0 0 0 56 0" fill="none" stroke={`url(#${uid}-ring)`} strokeWidth="5.2" strokeLinecap="round" opacity="0.92" />
          <path d="M -45 0 A 45 12 0 0 0 45 0" fill="none" stroke="rgba(255, 251, 235, 0.65)" strokeWidth="2.2" opacity="0.88" />
          <path d="M -37 0 A 37 9.5 0 0 0 37 0" fill="none" stroke="rgba(251, 146, 60, 0.35)" strokeWidth="1.1" opacity="0.8" />
        </g>
      </svg>
    );
  }

  if (kind === 'neptune-ice') {
    return (
      <svg
        width={box}
        height={box}
        viewBox="-65 -65 130 130"
        style={{ overflow: 'visible', display: 'block', pointerEvents: 'none' }}
      >
        <defs>
          <radialGradient id={`${uid}-sphere`} cx="32%" cy="26%" r="74%">
            <stop offset="0%" stopColor="#cffafe" />
            <stop offset="24%" stopColor="#38bdf8" />
            <stop offset="58%" stopColor="#1d4ed8" />
            <stop offset="86%" stopColor="#171547" />
            <stop offset="100%" stopColor="#07081c" />
          </radialGradient>
          <radialGradient id={`${uid}-halo`} cx="50%" cy="50%" r="50%">
            <stop offset="42%" stopColor={`rgba(56, 189, 248, ${glowAlpha})`} />
            <stop offset="100%" stopColor="rgba(56, 189, 248, 0)" />
          </radialGradient>
          <linearGradient id={`${uid}-ring`} x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="rgba(125, 211, 252, 0.06)" />
            <stop offset="28%" stopColor="rgba(165, 243, 252, 0.65)" />
            <stop offset="52%" stopColor="rgba(224, 242, 254, 0.85)" />
            <stop offset="76%" stopColor="rgba(56, 189, 248, 0.55)" />
            <stop offset="100%" stopColor="rgba(37, 99, 235, 0.06)" />
          </linearGradient>
          <clipPath id={`${uid}-clip`}>
            <circle cx="0" cy="0" r="25" />
          </clipPath>
        </defs>

        {/* Cold cyan atmospheric aura */}
        <circle cx="0" cy="0" r="42" fill={`url(#${uid}-halo)`} />

        {/* Back arcs of delicate Neptune ice rings */}
        <g transform="rotate(19)">
          <path d="M -58 0 A 58 14 0 0 1 58 0" fill="none" stroke={`url(#${uid}-ring)`} strokeWidth="2.4" opacity="0.48" />
          <path d="M -48 0 A 48 11 0 0 1 48 0" fill="none" stroke="rgba(186, 230, 253, 0.52)" strokeWidth="1.2" strokeDasharray="16 5 9 4" opacity="0.48" />
          <path d="M -39 0 A 39 8.5 0 0 1 39 0" fill="none" stroke="rgba(96, 165, 250, 0.35)" strokeWidth="3.2" opacity="0.32" />
        </g>

        {/* Ice giant sphere + atmospheric storm bands */}
        <circle cx="0" cy="0" r="25" fill={`url(#${uid}-sphere)`} />
        <g clipPath={`url(#${uid}-clip)`} opacity="0.32">
          <path d="M -28 -8 Q 0 -13 28 -5" fill="none" stroke="#bae6fd" strokeWidth="3.2" />
          <path d="M -28 2 Q -4 -2 28 5" fill="none" stroke="#60a5fa" strokeWidth="2.5" />
          <ellipse cx="6" cy="4" rx="5.5" ry="2.8" fill="#0f172a" opacity="0.55" transform="rotate(10 6 4)" />
          <path d="M -28 11 Q 2 8 28 14" fill="none" stroke="#93c5fd" strokeWidth="1.8" />
        </g>
        <circle cx="0" cy="0" r="24.5" fill="none" stroke="rgba(186, 230, 253, 0.28)" strokeWidth="0.9" />

        {/* Front arcs of Neptune ice rings */}
        <g transform="rotate(19)">
          <path d="M -58 0 A 58 14 0 0 0 58 0" fill="none" stroke={`url(#${uid}-ring)`} strokeWidth="2.5" opacity="0.92" />
          <path d="M -48 0 A 48 11 0 0 0 48 0" fill="none" stroke="rgba(224, 242, 254, 0.72)" strokeWidth="1.2" strokeDasharray="16 5 9 4" opacity="0.86" />
          <path d="M -39 0 A 39 8.5 0 0 0 39 0" fill="none" stroke="rgba(56, 189, 248, 0.42)" strokeWidth="3.2" opacity="0.62" />
        </g>
      </svg>
    );
  }

  // obsidian-ember: dark luxury volcanic planet with glowing copper ring & orbiting moonlet
  return (
    <svg
      width={box}
      height={box}
      viewBox="-65 -65 130 130"
      style={{ overflow: 'visible', display: 'block', pointerEvents: 'none' }}
    >
      <defs>
        <radialGradient id={`${uid}-sphere`} cx="30%" cy="28%" r="74%">
          <stop offset="0%" stopColor="#ffedd5" />
          <stop offset="24%" stopColor="#f97316" />
          <stop offset="56%" stopColor="#7c2d12" />
          <stop offset="84%" stopColor="#261116" />
          <stop offset="100%" stopColor="#0e070a" />
        </radialGradient>
        <radialGradient id={`${uid}-halo`} cx="50%" cy="50%" r="50%">
          <stop offset="44%" stopColor={`rgba(249, 115, 22, ${glowAlpha})`} />
          <stop offset="100%" stopColor="rgba(249, 115, 22, 0)" />
        </radialGradient>
        <linearGradient id={`${uid}-ring`} x1="0%" y1="0%" x2="100%" y2="0%">
          <stop offset="0%" stopColor="rgba(249, 115, 22, 0.08)" />
          <stop offset="24%" stopColor="rgba(251, 146, 60, 0.72)" />
          <stop offset="52%" stopColor="rgba(255, 247, 237, 0.86)" />
          <stop offset="78%" stopColor="rgba(234, 88, 12, 0.60)" />
          <stop offset="100%" stopColor="rgba(154, 52, 18, 0.08)" />
        </linearGradient>
        <radialGradient id={`${uid}-moon`} cx="35%" cy="30%" r="70%">
          <stop offset="0%" stopColor="#fff7ed" />
          <stop offset="55%" stopColor="#fdba74" />
          <stop offset="100%" stopColor="#431407" />
        </radialGradient>
        <clipPath id={`${uid}-clip`}>
          <circle cx="0" cy="0" r="24" />
        </clipPath>
      </defs>

      {/* Warm ember aura */}
      <circle cx="0" cy="0" r="40" fill={`url(#${uid}-halo)`} />

      {/* Back copper-dust ring */}
      <g transform="rotate(-14)">
        <path d="M -52 0 A 52 13 0 0 1 52 0" fill="none" stroke={`url(#${uid}-ring)`} strokeWidth="3.4" opacity="0.46" />
        <path d="M -41 0 A 41 10 0 0 1 41 0" fill="none" stroke="rgba(254, 215, 170, 0.36)" strokeWidth="1.1" opacity="0.42" />
      </g>

      {/* Volcanic obsidian-copper sphere */}
      <circle cx="0" cy="0" r="24" fill={`url(#${uid}-sphere)`} />
      <g clipPath={`url(#${uid}-clip)`} opacity="0.34">
        <path d="M -26 -5 Q -2 -11 26 -3" fill="none" stroke="#fdba74" strokeWidth="2.2" />
        <path d="M -26 6 Q 4 1 26 9" fill="none" stroke="#fb923c" strokeWidth="1.6" />
        <circle cx="-7" cy="6" r="4.2" fill="#0c0709" opacity="0.45" />
        <circle cx="8" cy="-8" r="2.8" fill="#ffedd5" opacity="0.25" />
      </g>
      <circle cx="0" cy="0" r="23.5" fill="none" stroke="rgba(254, 215, 170, 0.22)" strokeWidth="0.9" />

      {/* Front copper-dust ring */}
      <g transform="rotate(-14)">
        <path d="M -52 0 A 52 13 0 0 0 52 0" fill="none" stroke={`url(#${uid}-ring)`} strokeWidth="3.5" opacity="0.9" />
        <path d="M -41 0 A 41 10 0 0 0 41 0" fill="none" stroke="rgba(255, 247, 237, 0.6)" strokeWidth="1.1" opacity="0.82" />
      </g>

      {/* Tiny luminous moonlet orbiting above right */}
      <circle cx="38" cy="-21" r="4.2" fill={`url(#${uid}-moon)`} />
      <circle cx="38" cy="-21" r="7.5" fill="rgba(253, 186, 116, 0.16)" />
    </svg>
  );
}

// ─────────────────────────────────────────────
// Desktop Solar System (True 3D 2-Ring Perspective)
// ─────────────────────────────────────────────
function SolarSystem() {
  const [hoveredTool, setHoveredTool] = useState<string | null>(null);
  const [selectedTool, setSelectedTool] = useState<ToolItem | null>(null);
  const [stageWidth, setStageWidth] = useState(1360);
  const stageRef = useRef<HTMLDivElement>(null);
  const animRef = useRef<number>(0);
  const lastTimeRef = useRef<number>(0);

  useEffect(() => {
    const updateWidth = () => {
      const vw = typeof window !== 'undefined' ? window.innerWidth : 1360;
      const measured = stageRef.current?.getBoundingClientRect().width || vw;
      // Wide cinematic feel while safely staying inside the viewport & scrollbar
      setStageWidth(Math.min(1440, Math.max(740, Math.min(vw - 24, measured))));
    };
    updateWidth();
    window.addEventListener('resize', updateWidth);
    return () => window.removeEventListener('resize', updateWidth);
  }, []);

  const W = stageWidth;
  const H = 550;
  const CX = W / 2;
  const CY = 260;
  const OUTER_RX = Math.min(610, Math.max(320, W * 0.435));
  const OUTER_RY = 188;
  const INNER_RX = OUTER_RX * 0.56;
  const INNER_RY = 108;
  const SPEED = 0.015;

  // Organic non-symmetric starting phases: 6 bodies on outer ring (4 tools + 2 planets), 3 on inner ring (2 tools + 1 planet)
  const [outerAngles, setOuterAngles] = useState(() => {
    const organicOuter = [12, 74, 136, 198, 258, 318];
    return desktopOuterBodies.map((_, i) => organicOuter[i] ?? (i * 360) / desktopOuterBodies.length);
  });
  const [innerAngles, setInnerAngles] = useState(() => {
    const organicInner = [52, 172, 292];
    return desktopInnerBodies.map((_, i) => organicInner[i] ?? (30 + (i * 360) / desktopInnerBodies.length) % 360);
  });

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
        // Outer ring glides clockwise, inner ring orbits counter-clockwise
        setOuterAngles(prev => prev.map(a => (a + step * 0.72) % 360));
        setInnerAngles(prev => prev.map(a => (a - step * 0.94 + 360) % 360));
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

  const outerItems = desktopOuterBodies.map((body, i) => {
    const pos = toXY(outerAngles[i], OUTER_RX, OUTER_RY);
    return { body, pos, angle: outerAngles[i], orbit: 'outer' as const, i };
  });
  const innerItems = desktopInnerBodies.map((body, i) => {
    const pos = toXY(innerAngles[i], INNER_RX, INNER_RY);
    return { body, pos, angle: innerAngles[i], orbit: 'inner' as const, i };
  });
  const allItems = [...outerItems, ...innerItems].sort((a, b) => a.pos.y - b.pos.y);

  const toolSize = (orbit: 'inner' | 'outer', depth: number) => {
    if (orbit === 'inner') return 42 + depth * 28; // 42px back -> 70px front
    return 38 + depth * 26; // 38px back -> 64px front
  };

  const planetSize = (orbit: 'inner' | 'outer', depth: number) => {
    if (orbit === 'inner') return 36 + depth * 24; // sphere diameter; rings span 2.5x
    return 34 + depth * 22;
  };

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
        {/* Layer 1: Continuous 3D Dual Orbit Rings */}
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
              <stop offset="100%" stopColor="rgba(245,158,11,0.50)" />
            </linearGradient>
          </defs>
          <ellipse cx={CX} cy={CY} rx={OUTER_RX} ry={OUTER_RY} fill="none" stroke="url(#orbitDepthOuter)" strokeWidth="1" />
          <ellipse cx={CX} cy={CY} rx={INNER_RX} ry={INNER_RY} fill="none" stroke="url(#orbitDepthInner)" strokeWidth="1.2" />
          <ellipse cx={CX} cy={CY} rx={INNER_RX + 3} ry={INNER_RY + 1.5} fill="none" stroke="rgba(234,179,8,0.08)" strokeWidth="0.6" />
        </svg>

        {/* Layer 2: Central Sun at zIndex = CY so back bodies pass BEHIND it and front bodies pass IN FRONT of it */}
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
          <circle cx={CX} cy={CY} r={54} fill="rgba(234,179,8,0.055)" />
          <circle cx={CX} cy={CY} r={28} fill="rgba(249,115,22,0.13)" />
          <g filter="url(#starGlow)">
            <circle cx={CX} cy={CY} r={36} fill="rgba(249, 115, 22, 0.16)">
              <animate attributeName="r" values="32;39;32" dur="3.2s" repeatCount="indefinite" />
              <animate attributeName="opacity" values="0.32;0.62;0.32" dur="3.2s" repeatCount="indefinite" />
            </circle>
            <circle cx={CX} cy={CY} r={13} fill="url(#sunGradientOrange)" />
          </g>
        </svg>

        {/* Layer 3: Orbiting Tools + Decorative Ringed Planets with Real 3D Depth */}
        {allItems.map(({ body, pos, orbit, angle, i }) => {
          const itemKey = `${orbit}-${i}`;
          const sinVal = Math.sin((angle * Math.PI) / 180);
          const depth = (sinVal + 1) / 2; // 0 = far back, 1 = close front

          if (body.kind === 'planet') {
            const pSize = planetSize(orbit, depth);
            const backBlur = depth < 0.35 ? ((0.35 - depth) / 0.35) * 1.2 : 0;
            const depthOpacity = 0.48 + depth * 0.46;
            const depthBrightness = 0.78 + depth * 0.24;

            return (
              <div
                key={body.id}
                aria-hidden="true"
                style={{
                  position: 'absolute',
                  left: 0,
                  top: 0,
                  transform: `translate3d(${pos.x}px, ${pos.y}px, 0) translate(-50%, -50%)`,
                  zIndex: Math.round(pos.y),
                  opacity: depthOpacity,
                  filter: `blur(${backBlur.toFixed(2)}px) brightness(${depthBrightness.toFixed(2)})`,
                  willChange: 'transform',
                  pointerEvents: 'none',
                }}
              >
                <CosmicPlanet kind={body.planet} size={pSize} depth={depth} />
              </div>
            );
          }

          const { tool } = body;
          const isHovered = hoveredTool === itemKey;
          const size = toolSize(orbit, depth);
          const backBlur = isHovered ? 0 : depth < 0.35 ? ((0.35 - depth) / 0.35) * 1.15 : 0;
          const depthOpacity = isHovered ? 1 : 0.52 + depth * 0.48;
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
              className="group flex flex-col items-center"
            >
              <div
                className="relative transition-transform duration-200 ease-out"
                style={{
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
                        : `rgba(255,255,255,${(0.12 + depth * 0.18).toFixed(2)})`
                    }`,
                    boxShadow: isHovered
                      ? `0 0 24px ${tool.color}, 0 0 48px ${tool.color.replace('0.85', '0.35')}`
                      : `0 ${Math.round(4 + depth * 8)}px ${Math.round(12 + depth * 12)}px rgba(0,0,0,${(0.35 + depth * 0.3).toFixed(2)})`,
                    transition: 'box-shadow 0.25s ease, border-color 0.25s ease',
                    flexShrink: 0,
                  }}
                >
                  <img
                    src={tool.img}
                    alt={tool.name}
                    loading="lazy"
                    style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                  />
                </div>

                {/* Discreet Hover-Only Name Pill (invisible when idle) */}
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

        {/* Symmetrically Spaced Caption Below Outer Orbit */}
        <div
          style={{
            position: 'absolute',
            top: CY + OUTER_RY + 52,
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

      {/* Modal moved outside the transform div so fixed positioning works relative to the viewport */}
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

        {/* Unified Solar System for Desktop and Mobile (Hidden from screen readers) */}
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