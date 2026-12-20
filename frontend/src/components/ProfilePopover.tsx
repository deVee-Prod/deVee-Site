import { useEffect, useMemo, useRef } from 'react';
import { Award, Crown, Flame, Headphones, Home, LogOut, Sparkles, Star } from 'lucide-react';
import { getSupabase } from '../supabaseLazy';

export interface ProfileUser {
  email?: string;
  created_at?: string;
  user_metadata?: {
    avatar_url?: string;
    full_name?: string;
    name?: string;
  };
}

interface RankTier {
  level: number;
  label: string;
  minYears: number;
  nextLabel: string | null;
  tagline: string;
  accent: string;
  pillClass: string;
  barClass: string;
  Icon: typeof Sparkles;
}

const RANK_TIERS: RankTier[] = [
  {
    level: 1,
    label: 'Beginner',
    minYears: 0,
    nextLabel: 'Regular',
    tagline: 'Fresh on the roster',
    accent: 'text-zinc-200',
    pillClass: 'bg-white/10 text-zinc-100 border-white/15',
    barClass: 'from-zinc-400 to-zinc-200',
    Icon: Sparkles,
  },
  {
    level: 2,
    label: 'Regular',
    minYears: 1,
    nextLabel: 'Insider',
    tagline: 'Part of the studio fam',
    accent: 'text-amber-300',
    pillClass: 'bg-amber-500/15 text-amber-200 border-amber-400/30',
    barClass: 'from-amber-500 to-amber-300',
    Icon: Headphones,
  },
  {
    level: 3,
    label: 'Insider',
    minYears: 2,
    nextLabel: 'Day One',
    tagline: 'Always in the loop',
    accent: 'text-orange-400',
    pillClass: 'bg-orange-500/15 text-orange-300 border-orange-400/35',
    barClass: 'from-orange-600 to-orange-400',
    Icon: Star,
  },
  {
    level: 4,
    label: 'Day One',
    minYears: 3,
    nextLabel: 'OG',
    tagline: 'Been here through the hits',
    accent: 'text-orange-300',
    pillClass: 'bg-gradient-to-r from-orange-500/20 to-amber-500/20 text-amber-200 border-orange-400/40',
    barClass: 'from-orange-500 to-amber-300',
    Icon: Flame,
  },
  {
    level: 5,
    label: 'OG',
    minYears: 4,
    nextLabel: 'Legend',
    tagline: 'Certified deVee veteran',
    accent: 'text-yellow-300',
    pillClass: 'bg-gradient-to-r from-orange-500/25 to-yellow-500/20 text-yellow-200 border-yellow-400/40',
    barClass: 'from-orange-500 via-amber-400 to-yellow-300',
    Icon: Award,
  },
  {
    level: 6,
    label: 'Legend',
    minYears: 5,
    nextLabel: null,
    tagline: '5+ years · Hall of fame',
    accent: 'text-yellow-200',
    pillClass: 'bg-gradient-to-r from-orange-500/30 via-amber-400/25 to-yellow-400/30 text-yellow-100 border-yellow-300/50 shadow-[0_0_16px_rgba(251,191,36,0.22)]',
    barClass: 'from-orange-500 via-amber-400 to-yellow-200',
    Icon: Crown,
  },
];

const MS_PER_DAY = 1000 * 60 * 60 * 24;
const DAYS_PER_YEAR = 365.25;

function getMembershipStats(createdAt?: string) {
  const parsed = createdAt ? new Date(createdAt) : null;
  const validDate = parsed && !Number.isNaN(parsed.getTime()) ? parsed : null;
  const now = new Date();
  const totalDays = validDate ? Math.max(0, Math.floor((now.getTime() - validDate.getTime()) / MS_PER_DAY)) : 0;
  const yearsFloat = totalDays / DAYS_PER_YEAR;
  const completedYears = Math.floor(yearsFloat);

  // Determine current tier (0-<1y Beginner, 1-<2y Regular, 2-<3y Insider, 3-<4y Day One, 4-<5y OG, 5+y Legend)
  const tierIndex = Math.min(RANK_TIERS.length - 1, Math.max(0, completedYears));
  const tier = RANK_TIERS[tierIndex];

  // Progress toward next year milestone (0–100)
  const isMax = tier.nextLabel === null;
  const progress = isMax ? 100 : Math.min(100, Math.max(4, Math.round((yearsFloat - tier.minYears) * 100)));

  // Human-readable tenure text
  let tenureText = 'Joined today';
  if (validDate) {
    if (completedYears >= 1) {
      const remainingMonths = Math.floor((totalDays - completedYears * DAYS_PER_YEAR) / 30.44);
      const yrPart = `${completedYears} ${completedYears === 1 ? 'year' : 'years'}`;
      tenureText = remainingMonths > 0 ? `${yrPart}, ${remainingMonths} mo` : yrPart;
    } else if (totalDays >= 30) {
      const months = Math.floor(totalDays / 30.44);
      tenureText = `${months} ${months === 1 ? 'month' : 'months'}`;
    } else if (totalDays >= 1) {
      tenureText = `${totalDays} ${totalDays === 1 ? 'day' : 'days'}`;
    }
  }

  // Remaining time to next milestone
  let nextText = 'Max rank unlocked';
  if (!isMax && tier.nextLabel) {
    const nextTargetDays = (tier.minYears + 1) * DAYS_PER_YEAR;
    const daysLeft = Math.max(1, Math.ceil(nextTargetDays - totalDays));
    if (daysLeft >= 45) {
      const monthsLeft = Math.round(daysLeft / 30.44);
      nextText = `${monthsLeft} mo to ${tier.nextLabel}`;
    } else {
      nextText = `${daysLeft} ${daysLeft === 1 ? 'day' : 'days'} to ${tier.nextLabel}`;
    }
  }

  const joinedLabel = validDate
    ? validDate.toLocaleDateString('en-US', { month: 'short', year: 'numeric' })
    : 'Member';

  return { tier, progress, isMax, tenureText, nextText, joinedLabel, completedYears };
}

interface ProfilePopoverProps {
  user: ProfileUser;
  isOpen: boolean;
  onClose: () => void;
  onGoHome: () => void;
  triggerRef: React.RefObject<HTMLButtonElement | null>;
}

export function ProfilePopover({ user, isOpen, onClose, onGoHome, triggerRef }: ProfilePopoverProps) {
  const panelRef = useRef<HTMLDivElement | null>(null);

  const displayName =
    user.user_metadata?.full_name ||
    user.user_metadata?.name ||
    user.email?.split('@')[0] ||
    'deVee Member';
  const avatarUrl = user.user_metadata?.avatar_url;

  const stats = useMemo(() => getMembershipStats(user.created_at), [user.created_at]);
  const RankIcon = stats.tier.Icon;

  useEffect(() => {
    if (!isOpen) return;

    const handlePointerDown = (e: MouseEvent) => {
      const target = e.target as Node;
      if (
        panelRef.current &&
        !panelRef.current.contains(target) &&
        triggerRef.current &&
        !triggerRef.current.contains(target)
      ) {
        onClose();
      }
    };

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };

    document.addEventListener('mousedown', handlePointerDown);
    window.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('mousedown', handlePointerDown);
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [isOpen, onClose, triggerRef]);

  const handleLogout = async () => {
    onClose();
    const supabase = await getSupabase();
    await supabase.auth.signOut({ scope: 'global' }).catch(() => {});
  };

  return (
    <div
      ref={panelRef}
      dir="ltr"
      role="dialog"
      aria-label="Member profile"
      aria-hidden={!isOpen}
      style={{
        transformOrigin: '22px -12px',
        transitionTimingFunction: 'cubic-bezier(0.22, 1, 0.36, 1)',
      }}
      className={`absolute left-0 top-[calc(100%+12px)] z-50 w-[min(calc(100vw-2rem),292px)] rounded-2xl border border-white/10 bg-[#0b0b0e]/95 backdrop-blur-xl text-white shadow-[0_24px_60px_rgba(0,0,0,0.88),0_0_0_1px_rgba(249,115,22,0.10)] transition-all duration-300 ${
        isOpen
          ? 'opacity-100 scale-100 translate-y-0 pointer-events-auto'
          : 'opacity-0 scale-75 -translate-y-2 pointer-events-none invisible'
      }`}
    >
      {/* Top caret connecting cleanly up to the profile avatar */}
      <div
        aria-hidden="true"
        className="absolute -top-[6px] left-[16px] sm:left-[20px] h-3 w-3 rotate-45 border-l border-t border-white/10 bg-[#0b0b0e]"
      />

      {/* Profile Header */}
      <div className="flex items-center gap-3 p-4 pb-3.5 border-b border-white/[0.07]">
        {avatarUrl ? (
          <div
            className="p-[2px] rounded-full shrink-0"
            style={{
              background: 'linear-gradient(135deg, #ea580c 0%, #f97316 48%, #fbbf24 100%)',
            }}
          >
            <img
              src={avatarUrl}
              alt={displayName}
              className="w-11 h-11 rounded-full object-cover block bg-[#070709]"
            />
          </div>
        ) : (
          <div className="w-11 h-11 rounded-full bg-orange-500/20 border border-orange-400/30 flex items-center justify-center text-orange-300 font-bold text-sm shrink-0">
            {displayName.charAt(0).toUpperCase()}
          </div>
        )}
        <div className="min-w-0 flex-1">
          <div className="truncate text-[14.5px] font-semibold tracking-[-0.01em] text-white">
            {displayName}
          </div>
          {user.email && (
            <div className="truncate text-[11.5px] text-white/45 mt-0.5">
              {user.email}
            </div>
          )}
        </div>
      </div>

      {/* Rank & Tenure Section */}
      <div className="p-4 space-y-3.5">
        <div className="flex items-center justify-between gap-2">
          <span
            className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-[11.5px] font-semibold tracking-[0.01em] ${stats.tier.pillClass}`}
          >
            <RankIcon className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
            <span>{stats.tier.label}</span>
          </span>
          <span className="text-[11px] font-medium text-white/45 tabular-nums">
            Since {stats.joinedLabel}
          </span>
        </div>

        <div className="rounded-xl bg-white/[0.03] border border-white/[0.06] px-3 py-2.5 space-y-2">
          <div className="flex items-baseline justify-between gap-2">
            <span className="text-[11px] text-white/45">{stats.tier.tagline}</span>
            <span className="text-[12.5px] font-semibold text-white tabular-nums">
              {stats.tenureText}
            </span>
          </div>

          {/* Progress toward next year milestone */}
          <div className="h-1.5 w-full rounded-full bg-white/[0.08] overflow-hidden">
            <div
              className={`h-full rounded-full bg-gradient-to-r ${stats.tier.barClass} transition-all duration-500`}
              style={{ width: `${stats.progress}%` }}
            />
          </div>

          <div className="flex items-center justify-between text-[10.5px] text-white/40">
            <div className="flex items-center gap-1.5">
              {[1, 2, 3, 4, 5].map((yr) => {
                const reached = stats.completedYears >= yr;
                return (
                  <span
                    key={yr}
                    title={`Year ${yr}: ${RANK_TIERS[yr].label}`}
                    className={`inline-flex items-center justify-center w-4 h-4 rounded-full text-[9px] font-semibold tabular-nums transition-colors ${
                      reached
                        ? 'bg-orange-500/25 text-orange-300 border border-orange-400/40'
                        : 'bg-white/[0.04] text-white/30 border border-white/[0.08]'
                    }`}
                  >
                    {yr}
                  </span>
                );
              })}
            </div>
            <span className="tabular-nums">{stats.nextText}</span>
          </div>
        </div>
      </div>

      {/* Footer Actions */}
      <div className="flex items-center justify-between border-t border-white/[0.07] px-3 py-2">
        <button
          type="button"
          onClick={() => {
            onClose();
            onGoHome();
          }}
          className="inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-[12px] font-medium text-white/65 hover:text-white hover:bg-white/[0.06] transition-colors cursor-pointer"
        >
          <Home className="w-3.5 h-3.5" aria-hidden="true" />
          <span>Home</span>
        </button>

        <button
          type="button"
          onClick={handleLogout}
          className="inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-[12px] font-medium text-white/55 hover:text-red-400 hover:bg-red-500/10 transition-colors cursor-pointer"
        >
          <LogOut className="w-3.5 h-3.5" aria-hidden="true" />
          <span>Sign out</span>
        </button>
      </div>
    </div>
  );
}
