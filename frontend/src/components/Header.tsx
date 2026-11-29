import { useState, useEffect } from 'react';
import { HamburgerMenu } from './HamburgerMenu';
import { SiWhatsapp } from 'react-icons/si';
import { getSupabase } from '../supabaseLazy';
import { navigateTo } from '../router';

export function Header() {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [avatarUrl, setAvatarUrl] = useState<string | null>(null);

  const scrollToSection = (id: string) => {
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
        setAvatarUrl(session?.user?.user_metadata?.avatar_url ?? null);
      });
      const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
        setAvatarUrl(session?.user?.user_metadata?.avatar_url ?? null);
      });
      unsubscribe = () => subscription.unsubscribe();
    });
    return () => { cancelled = true; unsubscribe(); };
  }, []);

  const navItemClass =
    'group inline-flex items-center gap-2 text-[13.5px] leading-none tracking-[0.02em] text-white/85 hover:text-white transition-colors duration-200 cursor-pointer';

  return (
    <header className="relative z-30 pointer-events-none">
      {/* sm: ומטה (מובייל) — container mx-auto כמו קודם */}
      {/* md: ומעלה (דסקטופ) — w-full כדי להתפרס לקצוות */}
      <div className="container mx-auto md:max-w-none px-4 sm:px-6 pt-4 sm:pt-6 pb-1 sm:pb-2">
        <div className="relative flex justify-between items-center">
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
              className="h-10 sm:h-12 w-auto object-contain pointer-events-auto"
            />
          )}

          {/* Center Desktop Navigation Bar (solid filled white icons, laser-aligned to Hamburger middle bar) */}
          <nav
            dir="ltr"
            aria-label="Primary navigation"
            style={{
              fontFamily: "'Plus Jakarta Sans', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif",
              fontWeight: 580,
            }}
            className="hidden md:flex items-center gap-9 lg:gap-11 absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-[calc(50%+1.5px)] pointer-events-auto antialiased"
          >
            <button
              type="button"
              onClick={() => scrollToSection('releases')}
              className={navItemClass}
            >
              <svg
                viewBox="0 0 24 24"
                className="w-[17px] h-[17px] text-white/90 group-hover:text-white group-hover:scale-110 transition-all duration-200 shrink-0"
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
              onClick={() => scrollToSection('utilities')}
              className={navItemClass}
            >
              <svg
                viewBox="0 0 24 24"
                className="w-[16px] h-[16px] text-white/90 group-hover:text-white group-hover:scale-110 transition-all duration-200 shrink-0"
                aria-hidden="true"
              >
                <path
                  fill="currentColor"
                  d="M21.6 6.6a6 6 0 0 1-7.8 7.8l-7.2 7.2a2.2 2.2 0 1 1-3.1-3.1l7.2-7.2a6 6 0 0 1 7.8-7.8l-3.3 3.3 3.1 3.1 3.3-3.3z"
                />
              </svg>
              <span>Tools</span>
            </button>

            <button
              type="button"
              onClick={() => scrollToSection('plugins')}
              className={navItemClass}
            >
              <svg
                viewBox="0 0 24 24"
                className="w-[17px] h-[17px] text-white/90 group-hover:text-white group-hover:scale-110 transition-all duration-200 shrink-0"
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

            <a
              href="https://www.instagram.com/devee_prod?igsh=aGNzODI5eXp6YjFq&utm_source=qr"
              target="_blank"
              rel="noopener noreferrer"
              className={navItemClass}
            >
              <svg
                viewBox="0 0 24 24"
                className="w-[17px] h-[17px] text-white/90 group-hover:text-white group-hover:scale-110 transition-all duration-200 shrink-0"
                aria-hidden="true"
              >
                <path
                  fill="currentColor"
                  d="M7.5 2h9A5.5 5.5 0 0 1 22 7.5v9a5.5 5.5 0 0 1-5.5 5.5h-9A5.5 5.5 0 0 1 2 16.5v-9A5.5 5.5 0 0 1 7.5 2zm0 2.3A3.2 3.2 0 0 0 4.3 7.5v9a3.2 3.2 0 0 0 3.2 3.2h9a3.2 3.2 0 0 0 3.2-3.2v-9a3.2 3.2 0 0 0-3.2-3.2h-9zM12 7a5 5 0 1 1 0 10 5 5 0 0 1 0-10zm0 2.3a2.7 2.7 0 1 0 0 5.4 2.7 2.7 0 0 0 0-5.4zm5.4-3.1a1.25 1.25 0 1 1 0 2.5 1.25 1.25 0 0 1 0-2.5z"
                />
              </svg>
              <span>Instagram</span>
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
      </div>
    </header>
  );
}
