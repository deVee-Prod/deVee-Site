import { useState, useEffect } from 'react';
import { HamburgerMenu } from './HamburgerMenu';
import { SiWhatsapp } from 'react-icons/si';
import { getSupabase } from '../supabaseLazy';

export function Header() {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [avatarUrl, setAvatarUrl] = useState<string | null>(null);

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
      <div className="container mx-auto md:max-w-none px-4 sm:px-6 pt-4 sm:pt-6 pb-1 sm:pb-2 flex justify-between items-center">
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
            className="h-10 sm:h-12 w-auto object-contain"
          />
        )}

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
