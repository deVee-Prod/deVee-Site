import { useState, useEffect, useRef } from 'react';
import { HamburgerMenu } from './HamburgerMenu';
import { ProfilePopover, type ProfileUser } from './ProfilePopover';
import { SiWhatsapp } from 'react-icons/si';
import { getSupabase } from '../supabaseLazy';
import { navigateTo } from '../router';

type NavKey = 'home' | 'releases' | 'tools' | 'plugins';

function getActiveNavFromPath(): NavKey {
  if (typeof window === 'undefined') return 'home';
  const p = window.location.pathname;
  if (p.startsWith('/plugins')) return 'plugins';
  if (p.startsWith('/releases')) return 'releases';
  return 'home';
}

export function Header() {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [user, setUser] = useState<ProfileUser | null>(null);
  const [isProfileOpen, setIsProfileOpen] = useState(false);
  const avatarButtonRef = useRef<HTMLButtonElement | null>(null);
  const [activeNav, setActiveNav] = useState<NavKey>(getActiveNavFromPath);
  const [hoveredNav, setHoveredNav] = useState<NavKey | null>(null);
  const highlightedNav = hoveredNav ?? activeNav;
  const avatarUrl = user?.user_metadata?.avatar_url ?? null;

  useEffect(() => {
    const syncActive = () => {
      const p = window.location.pathname;
      if (p !== '/' && p !== '') {
        setActiveNav(getActiveNavFromPath());
        return;
      }

      if (window.scrollY < 260) {
        setActiveNav('home');
        return;
      }

      const sections: Array<{ id: string; key: NavKey }> = [
        { id: 'plugins', key: 'plugins' },
        { id: 'utilities', key: 'tools' },
        { id: 'releases', key: 'releases' },
      ];
      const probeY = window.innerHeight * 0.35;

      for (const { id, key } of sections) {
        const el = document.getElementById(id);
        if (el) {
          const rect = el.getBoundingClientRect();
          if (rect.top <= probeY) {
            setActiveNav(key);
            return;
          }
        }
      }
      setActiveNav('home');
    };

    let rafId: number | null = null;
    const onScroll = () => {
      if (rafId !== null) return;
      rafId = window.requestAnimationFrame(() => {
        rafId = null;
        syncActive();
      });
    };

    syncActive();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('popstate', syncActive);
    return () => {
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('popstate', syncActive);
      if (rafId !== null) window.cancelAnimationFrame(rafId);
    };
  }, []);

  const handleHomeClick = () => {
    setActiveNav('home');
    if (window.location.pathname !== '/' && window.location.pathname !== '') {
      navigateTo('/');
    } else {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  const scrollToSection = (id: string, key: NavKey) => {
    setHoveredNav(null);
    setActiveNav(key);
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
    let unsubscribe = () => {};
    let cancelled = false;
    getSupabase().then((supabase) => {
      if (cancelled) return;
      supabase.auth.getSession().then(({ data: { session } }) => {
        setUser(session?.user ?? null);
      });
      const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
        setUser(session?.user ?? null);
        if (!session?.user) setIsProfileOpen(false);
      });
      unsubscribe = () => subscription.unsubscribe();
    });
    return () => { cancelled = true; unsubscribe(); };
  }, []);

  const getItemClass = (key: NavKey) => {
    const isHighlighted = highlightedNav === key;
    if (isHighlighted) {
      return 'group inline-flex items-center gap-2.5 text-[15px] leading-none tracking-[0.02em] text-white -translate-y-[1px] [filter:drop-shadow(0_4px_10px_rgba(0,0,0,0.85))_drop-shadow(0_0_12px_rgba(255,255,255,0.24))] transition-all duration-200 cursor-pointer';
    }
    return 'group inline-flex items-center gap-2.5 text-[15px] leading-none tracking-[0.02em] text-white/45 transition-all duration-200 cursor-pointer';
  };

  const getIconClass = (key: NavKey, sizeClass: string) => {
    const isHighlighted = highlightedNav === key;
    return `${sizeClass} shrink-0 transition-all duration-200 ${
      isHighlighted
        ? 'text-white scale-[1.06]'
        : 'text-white/50'
    }`;
  };

  return (
    <header className="relative z-30 pointer-events-none">
      {/* sm: ומטה (מובייל) — container mx-auto כמו קודם */}
      {/* md: ומעלה (דסקטופ) — w-full כדי להתפרס לקצוות */}
      <div className="container mx-auto md:max-w-none px-4 sm:px-6 pt-4 sm:pt-6 pb-1 sm:pb-2">
        <div className="relative flex justify-between items-center">
          {/* Left Side - Avatar + Profile Popover (when signed in) or Logo (when signed out) */}
          <div className="relative flex-shrink-0 pointer-events-auto">
            {user && avatarUrl ? (
              <>
                <button
                  ref={avatarButtonRef}
                  type="button"
                  onClick={() => {
                    setIsMenuOpen(false);
                    setIsProfileOpen((prev) => !prev);
                  }}
                  aria-label="Open profile"
                  aria-expanded={isProfileOpen}
                  aria-haspopup="dialog"
                  className="inline-flex items-center rounded-full cursor-pointer transition-transform duration-200 hover:scale-[1.04] active:scale-[0.96] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-orange-400"
                >
                  <div
                    className="p-[2.5px] rounded-full"
                    style={{
                      background: 'linear-gradient(135deg, #ea580c 0%, #f97316 48%, #fbbf24 100%)',
                      boxShadow: isProfileOpen
                        ? '0 0 20px rgba(249, 115, 22, 0.8), 0 0 34px rgba(234, 88, 12, 0.42)'
                        : '0 0 14px rgba(249, 115, 22, 0.55), 0 0 26px rgba(234, 88, 12, 0.28)',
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
                </button>
                <ProfilePopover
                  user={user}
                  isOpen={isProfileOpen}
                  onClose={() => setIsProfileOpen(false)}
                  onGoHome={handleHomeClick}
                  triggerRef={avatarButtonRef}
                />
              </>
            ) : (
              <a
                href="/"
                onClick={(e) => {
                  e.preventDefault();
                  handleHomeClick();
                }}
                aria-label="deVee Music Home"
                className="inline-flex items-center rounded-full focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-orange-400"
              >
                <img
                  src="/deVee-logo.webp"
                  alt="deVee Logo"
                  width="48"
                  height="48"
                  className="h-10 sm:h-12 w-auto object-contain"
                />
              </a>
            )}
          </div>

          {/* Center Desktop Navigation Bar (spotlight transfers smoothly on hover, returns to active/Home on leave) */}
          <nav
            dir="ltr"
            aria-label="Primary navigation"
            onMouseLeave={() => setHoveredNav(null)}
            style={{
              fontFamily: "'Montserrat Nav', 'Montserrat', sans-serif",
              fontWeight: 560,
            }}
            className="hidden md:flex items-center gap-8 lg:gap-11 absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-[calc(50%+1.5px)] pointer-events-auto antialiased"
          >
            <button
              type="button"
              onClick={handleHomeClick}
              onMouseEnter={() => setHoveredNav('home')}
              aria-current={activeNav === 'home' ? 'page' : undefined}
              className={getItemClass('home')}
            >
              <svg
                viewBox="0 0 24 24"
                className={getIconClass('home', 'w-[17.5px] h-[17.5px]')}
                aria-hidden="true"
              >
                <path
                  fill="currentColor"
                  d="M11.28 2.77a1.1 1.1 0 0 1 1.44 0l8.45 7.24a1 1 0 0 1-.65 1.76H19v7.73A1.5 1.5 0 0 1 17.5 21h-3.25a.75.75 0 0 1-.75-.75v-4.5a1 1 0 0 0-1-1h-1a1 1 0 0 0-1 1v4.5a.75.75 0 0 1-.75.75H6.5A1.5 1.5 0 0 1 5 19.5v-7.73H3.48a1 1 0 0 1-.65-1.76l8.45-7.24z"
                />
              </svg>
              <span>Home</span>
            </button>

            <button
              type="button"
              onClick={() => scrollToSection('releases', 'releases')}
              onMouseEnter={() => setHoveredNav('releases')}
              aria-current={activeNav === 'releases' ? 'page' : undefined}
              className={getItemClass('releases')}
            >
              <svg
                viewBox="0 0 24 24"
                className={getIconClass('releases', 'w-[18px] h-[18px]')}
                aria-hidden="true"
              >
                <circle cx="12" cy="12" r="10.5" fill="currentColor" />
                <circle cx="12" cy="12" r="7.2" fill="none" stroke="rgba(0,0,0,0.22)" strokeWidth="1" />
                <circle cx="12" cy="12" r="4.2" fill="rgba(0,0,0,0.22)" />
                <circle cx="12" cy="12" r="2.2" fill="#0b0b0d" />
              </svg>
              <span>Releases</span>
            </button>

            <button
              type="button"
              onClick={() => scrollToSection('utilities', 'tools')}
              onMouseEnter={() => setHoveredNav('tools')}
              aria-current={activeNav === 'tools' ? 'page' : undefined}
              className={getItemClass('tools')}
            >
              <svg
                viewBox="0 0 24 24"
                className={getIconClass('tools', 'w-[18.5px] h-[18.5px]')}
                aria-hidden="true"
              >
                <defs>
                  <mask id="tools-wrench-cut">
                    <rect width="24" height="24" fill="white" />
                    <path
                      d="M21.2 6.8a5.6 5.6 0 0 1-7.3 7.3l-6.8 6.8a2.1 2.1 0 1 1-3-3l6.8-6.8a5.6 5.6 0 0 1 7.3-7.3l-3.1 3.1 3 3 3.1-3.1z"
                      fill="black"
                      stroke="black"
                      strokeWidth="2.2"
                      strokeLinejoin="round"
                    />
                  </mask>
                </defs>
                {/* Screwdriver on opposite diagonal (\), cleanly masked where wrench crosses in front */}
                <g mask="url(#tools-wrench-cut)" fill="currentColor">
                  <g transform="rotate(-45 12 12)">
                    <path d="M10.5 2.0h3.0l-0.45 3.2h-2.1L10.5 2.0z" />
                    <rect x="11.15" y="4.8" width="1.7" height="8.8" />
                    <rect x="9.75" y="13.2" width="4.5" height="8.6" rx="2.1" />
                  </g>
                </g>
                {/* Solid wrench on primary diagonal (/) */}
                <path
                  fill="currentColor"
                  d="M21.2 6.8a5.6 5.6 0 0 1-7.3 7.3l-6.8 6.8a2.1 2.1 0 1 1-3-3l6.8-6.8a5.6 5.6 0 0 1 7.3-7.3l-3.1 3.1 3 3 3.1-3.1z"
                />
              </svg>
              <span>Tools</span>
            </button>

            <button
              type="button"
              onClick={() => scrollToSection('plugins', 'plugins')}
              onMouseEnter={() => setHoveredNav('plugins')}
              aria-current={activeNav === 'plugins' ? 'page' : undefined}
              className={getItemClass('plugins')}
            >
              <svg
                viewBox="0 0 24 24"
                className={getIconClass('plugins', 'w-[18px] h-[18px]')}
                aria-hidden="true"
              >
                <rect x="3" y="4.5" width="18" height="2.8" rx="1.4" fill="currentColor" opacity="0.45" />
                <rect x="3" y="10.6" width="18" height="2.8" rx="1.4" fill="currentColor" opacity="0.45" />
                <rect x="3" y="16.7" width="18" height="2.8" rx="1.4" fill="currentColor" opacity="0.45" />
                <circle cx="15.5" cy="5.9" r="3" fill="currentColor" />
                <circle cx="8.5" cy="12" r="3" fill="currentColor" />
                <circle cx="15.5" cy="18.1" r="3" fill="currentColor" />
              </svg>
              <span>Plugins</span>
            </button>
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
              onToggle={() => {
                setIsProfileOpen(false);
                setIsMenuOpen((prev) => !prev);
              }}
            />
          </div>
        </div>
      </div>
    </header>
  );
}
