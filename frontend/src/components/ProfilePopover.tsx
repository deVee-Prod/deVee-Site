import { useEffect, useMemo, useRef } from 'react';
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
  label: string;
  minYears: number;
  nextLabel: string | null;
}

const RANK_TIERS: RankTier[] = [
  { label: 'Beginner', minYears: 0, nextLabel: 'Regular' },
  { label: 'Regular', minYears: 1, nextLabel: 'Insider' },
  { label: 'Insider', minYears: 2, nextLabel: 'Day One' },
  { label: 'Day One', minYears: 3, nextLabel: 'OG' },
  { label: 'OG', minYears: 4, nextLabel: 'Legend' },
  { label: 'Legend', minYears: 5, nextLabel: null },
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

  const tierIndex = Math.min(RANK_TIERS.length - 1, Math.max(0, completedYears));
  const tier = RANK_TIERS[tierIndex];
  const isMax = tier.nextLabel === null;
  const progress = isMax ? 100 : Math.min(100, Math.max(4, Math.round((yearsFloat - tier.minYears) * 100)));

  let tenureShort = 'Today';
  if (validDate) {
    if (completedYears >= 1) {
      const remMonths = Math.floor((totalDays - completedYears * DAYS_PER_YEAR) / 30.44);
      tenureShort = remMonths > 0 ? `${completedYears}y ${remMonths}m` : `${completedYears}y`;
    } else if (totalDays >= 30) {
      tenureShort = `${Math.floor(totalDays / 30.44)}mo`;
    } else if (totalDays >= 1) {
      tenureShort = `${totalDays}d`;
    }
  }

  let nextText = 'Max rank';
  if (!isMax && tier.nextLabel) {
    const daysLeft = Math.max(1, Math.ceil((tier.minYears + 1) * DAYS_PER_YEAR - totalDays));
    if (daysLeft >= 45) {
      nextText = `${Math.round(daysLeft / 30.44)}m to ${tier.nextLabel}`;
    } else {
      nextText = `${daysLeft}d to ${tier.nextLabel}`;
    }
  }

  const joinedLabel = validDate
    ? validDate.toLocaleDateString('en-US', { month: 'short', year: 'numeric' })
    : 'Member';

  return { tier, progress, tenureShort, nextText, joinedLabel };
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
        transformOrigin: '20px -10px',
        transitionTimingFunction: 'cubic-bezier(0.22, 1, 0.36, 1)',
      }}
      className={`absolute left-0 top-[calc(100%+10px)] z-50 w-[min(calc(100vw-2rem),242px)] rounded-md border border-white/[0.09] bg-[#060607]/95 backdrop-blur-xl text-white shadow-[0_24px_56px_rgba(0,0,0,0.9)] transition-all duration-200 ${
        isOpen
          ? 'opacity-100 scale-100 translate-y-0 pointer-events-auto'
          : 'opacity-0 scale-90 -translate-y-1.5 pointer-events-none invisible'
      }`}
    >
      {/* Profile row */}
      <div className="flex items-center gap-2.5 px-4 pt-3.5 pb-3">
        {avatarUrl ? (
          <img
            src={avatarUrl}
            alt={displayName}
            className="w-8 h-8 rounded-full object-cover shrink-0 border border-white/15 bg-[#101012]"
          />
        ) : (
          <div className="w-8 h-8 rounded-full shrink-0 border border-white/15 bg-white/[0.06] flex items-center justify-center text-[11px] font-medium text-white/80">
            {displayName.charAt(0).toUpperCase()}
          </div>
        )}
        <div className="min-w-0 flex-1">
          <div className="truncate text-[13px] font-medium tracking-[-0.01em] text-white leading-tight">
            {displayName}
          </div>
          {user.email && (
            <div className="truncate text-[10.5px] text-white/38 mt-0.5 leading-tight">
              {user.email}
            </div>
          )}
        </div>
      </div>

      {/* Rank & hairline progress */}
      <div className="px-4 pt-1 pb-3.5">
        <div className="flex items-baseline justify-between gap-2">
          <span className="text-[16px] font-medium tracking-[-0.01em] text-white leading-none">
            {stats.tier.label}
          </span>
          <span className="text-[10.5px] text-white/44 tabular-nums leading-none">
            {stats.tenureShort}
          </span>
        </div>

        <div className="relative h-px w-full bg-white/10 mt-2.5">
          <div
            className="absolute left-0 top-0 h-px bg-[#f97316] transition-all duration-500"
            style={{ width: `${stats.progress}%` }}
          />
        </div>

        <div className="flex items-center justify-between text-[9.5px] text-white/34 mt-1.5 tabular-nums">
          <span>Since {stats.joinedLabel}</span>
          <span>{stats.nextText}</span>
        </div>
      </div>

      {/* Quiet footer actions */}
      <div className="flex items-center justify-between border-t border-white/[0.06] px-4 py-2.5">
        <button
          type="button"
          onClick={() => {
            onClose();
            onGoHome();
          }}
          className="text-[10.5px] text-white/48 hover:text-white transition-colors cursor-pointer"
        >
          Home
        </button>
        <button
          type="button"
          onClick={handleLogout}
          className="text-[10.5px] text-white/48 hover:text-red-400 transition-colors cursor-pointer"
        >
          Sign out
        </button>
      </div>
    </div>
  );
}
