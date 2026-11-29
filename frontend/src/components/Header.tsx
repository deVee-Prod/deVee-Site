import { useState, useEffect, useRef } from 'react';
import { HamburgerMenu } from './HamburgerMenu';
import { SiWhatsapp } from 'react-icons/si';
import { getSupabase } from '../supabaseLazy';
import { navigateTo } from '../router';

const HEADER_PRO_TOOLS = [
  { name: 'Reels Dubber', href: 'https://reels-dubber.devee-music.com/', desc: 'Auto subtitles for Reels & Shorts' },
  { name: 'Reels Cutter', href: 'https://reels-cutter.devee-music.com/', desc: 'Fast Reels & Shorts editor' },
  { name: 'Reels Motion', href: 'https://reels-motion.devee-music.com/', desc: 'Dynamic zoom motion effects' },
];

const HEADER_FREE_TOOLS = [
  { name: 'BPM Calculator', href: 'https://bpm-calculator.devee-music.com' },
  { name: 'File Converter', href: 'https://file-converter.devee-music.com' },
  { name: 'Flash Juice', href: 'https://flash-juice.devee-music.com' },
  { name: 'Release Ready', href: 'https://release-ready.devee-music.com' },
  { name: 'PDF Killer', href: 'https://pdf-killer.devee-music.com' },
  { name: 'Instant Font', href: 'https://instant-font.devee-music.com' },
  { name: 'Storm Form', href: 'https://storm-form.devee-music.com' },
];

const HEADER_PLUGINS = [
  { name: 'deVee 360°', path: '/plugins/360', desc: '3D Spatial Motion & Depth' },
  { name: 'deVee Slap01', path: '/plugins/slap', desc: 'Punchy Transient & Drum Shaper' },
  { name: 'deVee Pitcher', path: '/plugins/pitch', desc: 'Creative Vocal & Pitch FX' },
];

type OpenMenu = 'tools' | 'plugins' | null;

export function Header() {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [avatarUrl, setAvatarUrl] = useState<string | null>(null);
  const [openDropdown, setOpenDropdown] = useState<OpenMenu>(null);
  const closeTimerRef = useRef<number | null>(null);

  const openMenu = (menu: OpenMenu) => {
    if (closeTimerRef.current) {
      window.clearTimeout(closeTimerRef.current);
      closeTimerRef.current = null;
    }
    setOpenDropdown(menu);
  };

  const scheduleClose = () => {
    if (closeTimerRef.current) window.clearTimeout(closeTimerRef.current);
    closeTimerRef.current = window.setTimeout(() => setOpenDropdown(null), 130);
  };

  const scrollToSection = (id: string) => {
    setOpenDropdown(null);
    const el = document.getElementById(id);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    } else {
      navigateTo('/');
      window.setTimeout(() => {
        document.getElementById(id)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }, 150);
    }
  };

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpenDropdown(null);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  useEffect(() => {
    let unsubscribe = () => {};
    let cancelled = false;
    getSupabase().then((supabase) => {
      if (cancelled) return;
      supabase.auth.getSession().then(({ data: { session } }) => {
        setAvatarUrl(session?.user?.user_metadata?.avatar_url ?? null);
      });
      const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
        setAvatarUrl(session?.user?.user_metadata?.avatar_url ?? null);
      });
      unsubscribe = () => subscription.unsubscribe();
    });
    return () => { cancelled = true; unsubscribe(); };
  }, []);

  return (
    <header className="relative z-30 pointer-events-none">
      {/* sm: ומטה (מובייל) — container mx-auto כמו קודם */}
      {/* md: ומעלה (דסקטופ) — w-full כדי להתפרס לקצוות */}
      <div className="relative container mx-auto md:max-w-none px-4 sm:px-6 pt-4 sm:pt-6 pb-1 sm:pb-2 flex justify-between items-center">
        {/* Left Side - Avatar (when signed in) or Logo (when signed out) */}
        {avatarUrl ? (
          <div
            className="p-[2.5px] rounded-full flex-shrink-0 pointer-events-auto"
            style={{
              background: 'linear-gradient(135deg, #ea580c 0%, #f97316 48%, #fbbf24 100%)',
              boxShadow: '0 0 14px rgba(249, 115, 22, 0.55), 0 0 26px rgba(234, 88, 12, 0.28)',
            }}
          >
            <div className="p-[2px] rounded-full bg-[#070709]">
              <img
                src={avatarUrl}
                alt="Profile"
                className="w-8 h-8 sm:h-10 sm:w-10 rounded-full object-cover block"
              />
            </div>
          </div>
        ) : (
          <img
            src="/deVee-logo.webp"
            alt="deVee Logo"
            width="48"
            height="48"
            className="h-10 sm:h-12 w-auto object-contain pointer-events-auto -translate-y-[3px] sm:-translate-y-[4px]"
          />
        )}

        {/* Center Desktop Navigation Bar (clean Inter 400 — avoids Montserrat 800-only fallback) */}
        <nav
          dir="ltr"
          aria-label="Primary navigation"
          style={{ fontFamily: "'Inter', -apple-system, BlinkMacSystemFont, 'SF Pro Text', 'Segoe UI', sans-serif" }}
          className="hidden md:flex items-center gap-9 lg:gap-11 absolute left-1/2 -translate-x-1/2 pointer-events-auto antialiased"
        >
          <button
            type="button"
            onClick={() => scrollToSection('releases')}
            className="text-[14px] font-normal tracking-[0.005em] text-white/85 hover:text-white transition-colors duration-200 cursor-pointer"
          >
            Releases
          </button>

          {/* Tools Dropdown */}
          <div
            className="relative"
            onMouseEnter={() => openMenu('tools')}
            onMouseLeave={scheduleClose}
          >
            <button
              type="button"
              onClick={() => setOpenDropdown(openDropdown === 'tools' ? null : 'tools')}
              aria-expanded={openDropdown === 'tools'}
              className="inline-flex items-center gap-1.5 text-[14px] font-normal tracking-[0.005em] text-white/85 hover:text-white transition-colors duration-200 cursor-pointer"
            >
              <span>Tools</span>
              <svg
                viewBox="0 0 16 16"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.45"
                strokeLinecap="round"
                strokeLinejoin="round"
                className={`w-3.5 h-3.5 mt-[1px] text-white/65 transition-transform duration-200 ${openDropdown === 'tools' ? 'rotate-180 text-white' : ''}`}
                aria-hidden="true"
              >
                <path d="M4.25 6.25L8 10L11.75 6.25" />
              </svg>
            </button>

            {openDropdown === 'tools' && (
              <div className="absolute left-1/2 -translate-x-1/2 top-full pt-3 z-50">
                <div className="w-[330px] rounded-2xl bg-[#0a0a0c]/92 backdrop-blur-xl border border-white/10 shadow-[0_24px_60px_rgba(0,0,0,0.85)] p-3.5 text-left">
                  <p className="px-2.5 pb-1.5 text-[10px] uppercase tracking-[0.22em] font-semibold text-amber-300/80">
                    Reels Pro
                  </p>
                  <div className="space-y-0.5 mb-3">
                    {HEADER_PRO_TOOLS.map((tool) => (
                      <a
                        key={tool.name}
                        href={tool.href}
                        target="_blank"
                        rel="noopener noreferrer"
                        onClick={() => setOpenDropdown(null)}
                        className="block px-2.5 py-1.5 rounded-lg hover:bg-white/[0.06] transition-colors"
                      >
                        <div className="text-[12.5px] font-medium text-white/90">{tool.name}</div>
                        <div className="text-[11px] text-white/45">{tool.desc}</div>
                      </a>
                    ))}
                  </div>

                  <div className="border-t border-white/10 pt-2.5">
                    <p className="px-2.5 pb-1.5 text-[10px] uppercase tracking-[0.22em] font-semibold text-white/45">
                      Free Artist Tools
                    </p>
                    <div className="grid grid-cols-2 gap-0.5">
                      {HEADER_FREE_TOOLS.map((tool) => (
                        <a
                          key={tool.name}
                          href={tool.href}
                          target="_blank"
                          rel="noopener noreferrer"
                          onClick={() => setOpenDropdown(null)}
                          className="px-2.5 py-1.5 rounded-lg text-[12px] text-white/75 hover:text-white hover:bg-white/[0.06] transition-colors"
                        >
                          {tool.name}
                        </a>
                      ))}
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={() => scrollToSection('utilities')}
                    className="mt-2.5 w-full pt-2 border-t border-white/10 text-center text-[11px] font-medium text-orange-400/90 hover:text-orange-300 transition-colors cursor-pointer"
                  >
                    Explore all tools ↓
                  </button>
                </div>
              </div>
            )}
          </div>

          {/* Plugins Dropdown */}
          <div
            className="relative"
            onMouseEnter={() => openMenu('plugins')}
            onMouseLeave={scheduleClose}
          >
            <button
              type="button"
              onClick={() => setOpenDropdown(openDropdown === 'plugins' ? null : 'plugins')}
              aria-expanded={openDropdown === 'plugins'}
              className="inline-flex items-center gap-1.5 text-[14px] font-normal tracking-[0.005em] text-white/85 hover:text-white transition-colors duration-200 cursor-pointer"
            >
              <span>Plugins</span>
              <svg
                viewBox="0 0 16 16"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.45"
                strokeLinecap="round"
                strokeLinejoin="round"
                className={`w-3.5 h-3.5 mt-[1px] text-white/65 transition-transform duration-200 ${openDropdown === 'plugins' ? 'rotate-180 text-white' : ''}`}
                aria-hidden="true"
              >
                <path d="M4.25 6.25L8 10L11.75 6.25" />
              </svg>
            </button>

            {openDropdown === 'plugins' && (
              <div className="absolute left-1/2 -translate-x-1/2 top-full pt-3 z-50">
                <div className="w-[260px] rounded-2xl bg-[#0a0a0c]/92 backdrop-blur-xl border border-white/10 shadow-[0_24px_60px_rgba(0,0,0,0.85)] p-3 text-left">
                  <p className="px-2.5 pb-1.5 text-[10px] uppercase tracking-[0.22em] font-semibold text-orange-400/85">
                    Flagship Plugins
                  </p>
                  <div className="space-y-0.5">
                    {HEADER_PLUGINS.map((plugin) => (
                      <button
                        key={plugin.name}
                        type="button"
                        onClick={() => {
                          setOpenDropdown(null);
                          navigateTo(plugin.path);
                        }}
                        className="w-full text-left px-2.5 py-1.5 rounded-lg hover:bg-white/[0.06] transition-colors cursor-pointer"
                      >
                        <div className="text-[12.5px] font-medium text-white/90">{plugin.name}</div>
                        <div className="text-[11px] text-white/45">{plugin.desc}</div>
                      </button>
                    ))}
                  </div>
                  <button
                    type="button"
                    onClick={() => scrollToSection('plugins')}
                    className="mt-2.5 w-full pt-2 border-t border-white/10 text-center text-[11px] font-medium text-white/65 hover:text-white transition-colors cursor-pointer"
                  >
                    Free classic plugins ↓
                  </button>
                </div>
              </div>
            )}
          </div>

          <a
            href="https://tube.devee-music.com/"
            target="_blank"
            rel="noopener noreferrer"
            className="text-[14px] font-normal tracking-[0.005em] text-white/85 hover:text-white transition-colors duration-200"
          >
            deVee Tube
          </a>
        </nav>

        {/* Right Side Actions - WhatsApp and Menu pinned together */}
        <div className="flex items-center gap-2 sm:gap-3 pointer-events-auto">
          {/* WhatsApp Icon Button - Small & Clean */}
          <a
            href="https://wa.me/972542021618"
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center justify-center bg-[#25D366] text-white w-9 h-9 sm:w-10 sm:h-10 rounded-full transition-all duration-300 hover:scale-110 active:scale-95 shadow-[0_0_15px_rgba(37,211,102,0.3)]"
            aria-label="Contact on WhatsApp"
          >
            {/* Reduced icon size: w-4 h-4 on mobile, w-5 h-5 on larger screens */}
            <SiWhatsapp className="w-4 h-4 sm:w-5 sm:h-5" aria-hidden="true" />
          </a>

          {/* Hamburger Menu */}
          <HamburgerMenu
            isOpen={isMenuOpen}
            onClose={() => setIsMenuOpen(false)}
            onToggle={() => setIsMenuOpen(!isMenuOpen)}
          />
        </div>
      </div>
    </header>
  );
}
