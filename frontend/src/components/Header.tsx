import { useState, useEffect } from 'react';
import { HamburgerMenu } from './HamburgerMenu';
import { SiWhatsapp, SiInstagram } from 'react-icons/si';
import { Disc3, Wrench, SlidersHorizontal } from 'lucide-react';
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
    'group inline-flex items-center gap-2 text-[13.5px] tracking-[0.02em] text-white/85 hover:text-white transition-colors duration-200 cursor-pointer';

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
            className="h-10 sm:h-12 w-auto object-contain pointer-events-auto -translate-y-[3px] sm:-translate-y-[4px]"
          />
        )}

        {/* Center Desktop Navigation Bar (perfectly aligned on the exact horizontal center axis of Header) */}
        <nav
          dir="ltr"
          aria-label="Primary navigation"
          style={{
            fontFamily: "'Plus Jakarta Sans', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif",
            fontWeight: 580,
          }}
          className="hidden md:flex items-center gap-9 lg:gap-11 absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 pointer-events-auto antialiased"
        >
          <button
            type="button"
            onClick={() => scrollToSection('releases')}
            className={navItemClass}
          >
            <Disc3
              className="w-[14px] h-[14px] text-white/55 group-hover:text-orange-400 transition-colors duration-200"
              strokeWidth={1.85}
              aria-hidden="true"
            />
            <span>Releases</span>
          </button>

          <button
            type="button"
            onClick={() => scrollToSection('utilities')}
            className={navItemClass}
          >
            <Wrench
              className="w-[13.5px] h-[13.5px] text-white/55 group-hover:text-orange-400 transition-colors duration-200"
              strokeWidth={1.85}
              aria-hidden="true"
            />
            <span>Tools</span>
          </button>

          <button
            type="button"
            onClick={() => scrollToSection('plugins')}
            className={navItemClass}
          >
            <SlidersHorizontal
              className="w-[13.5px] h-[13.5px] text-white/55 group-hover:text-orange-400 transition-colors duration-200"
              strokeWidth={1.85}
              aria-hidden="true"
            />
            <span>Plugins</span>
          </button>

          <a
            href="https://www.instagram.com/devee_prod?igsh=aGNzODI5eXp6YjFq&utm_source=qr"
            target="_blank"
            rel="noopener noreferrer"
            className={navItemClass}
          >
            <SiInstagram
              className="w-[13px] h-[13px] text-white/55 group-hover:text-orange-400 transition-colors duration-200"
              aria-hidden="true"
            />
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
