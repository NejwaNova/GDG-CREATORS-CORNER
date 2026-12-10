import { getInitials, getThemeMeta } from '../themes';
import type { ThemeId } from '../types';

interface GuestAvatarProps {
  src?: string;
  name: string;
  theme: ThemeId;
  size?: 'sm' | 'md' | 'lg';
}

const SIZE_CLASSES = {
  sm: 'h-12 w-12 text-sm rounded-xl',
  md: 'h-14 w-14 text-base rounded-2xl',
  lg: 'h-24 w-24 sm:h-28 sm:w-28 text-2xl rounded-2xl',
};

export function GuestAvatar({ src, name, theme, size = 'md' }: GuestAvatarProps) {
  const themeMeta = getThemeMeta(theme);
  const sizeClass = SIZE_CLASSES[size];

  if (src) {
    return (
      <img
        src={src}
        alt={`${name} profile`}
        className={`${sizeClass} shrink-0 border border-slate-200 bg-slate-100 object-cover shadow-xs`}
      />
    );
  }

  return (
    <div
      className={`${sizeClass} flex shrink-0 items-center justify-center border border-slate-200 bg-slate-900 font-display font-bold text-white shadow-xs`}
      style={{
        boxShadow: `inset 0 -3px 0 ${themeMeta.accentHex}`,
      }}
      aria-label={name}
    >
      {getInitials(name)}
    </div>
  );
}

