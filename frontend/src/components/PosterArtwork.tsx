import { getCategoryStyle } from '../utils/format';

interface PosterArtworkProps {
  category: string;
  compact?: boolean;
}

/**
 * Renders crisp architectural vector stage/venue motifs on solid surfaces
 * per event category (zero gradients or blur effects).
 */
export function PosterArtwork({ category, compact = false }: PosterArtworkProps) {
  const cat = category.toLowerCase();
  const theme = getCategoryStyle(cat);

  return (
    <div
      className={`relative w-full overflow-hidden ${theme.surfaceBg} border-b border-zinc-800/80 ${
        compact ? 'h-36' : 'h-full'
      }`}
    >
      <svg
        viewBox="0 0 360 150"
        fill="none"
        aria-hidden="true"
        className="absolute inset-0 h-full w-full opacity-35 pointer-events-none"
        preserveAspectRatio="xMidYMid slice"
      >
        {cat === 'concert' && (
          <>
            <circle cx="290" cy="75" r="56" stroke={theme.strokeColor} strokeWidth="1.5" />
            <circle cx="290" cy="75" r="36" stroke={theme.strokeColor} strokeWidth="1.5" />
            <circle cx="290" cy="75" r="14" stroke="#F4F4F5" strokeWidth="1.2" />
            <path d="M20 120 Q80 50 140 110 T260 95" stroke="#FB7185" strokeWidth="1.5" />
            <path d="M10 135 Q75 75 145 125 T275 112" stroke={theme.strokeColor} strokeWidth="1" />
          </>
        )}
        {cat === 'conference' && (
          <>
            <path d="M0 40 H360 M0 80 H360 M0 120 H360" stroke={theme.strokeColor} strokeWidth="0.8" />
            <path d="M60 0 V150 M140 0 V150 M220 0 V150 M300 0 V150" stroke={theme.strokeColor} strokeWidth="0.8" />
            <rect x="235" y="28" width="84" height="84" rx="14" stroke="#E11D48" strokeWidth="1.5" />
            <circle cx="277" cy="70" r="22" stroke="#A1A1AA" strokeWidth="1.5" />
          </>
        )}
        {cat === 'sports' && (
          <>
            <ellipse cx="265" cy="85" rx="95" ry="52" stroke={theme.strokeColor} strokeWidth="1.5" />
            <ellipse cx="265" cy="85" rx="58" ry="30" stroke="#E11D48" strokeWidth="1.2" />
            <line x1="265" y1="20" x2="265" y2="150" stroke={theme.strokeColor} strokeWidth="1.2" />
            <circle cx="265" cy="85" r="10" stroke="#E11D48" strokeWidth="1.5" />
          </>
        )}
        {cat === 'theatre' && (
          <>
            <path d="M40 0 L155 150 M320 0 L205 150" stroke={theme.strokeColor} strokeWidth="1.2" />
            <path d="M180 0 L110 150 M180 0 L250 150" stroke="#A1A1AA" strokeWidth="1.2" />
            <path d="M0 130 Q180 95 360 130" stroke={theme.strokeColor} strokeWidth="1.5" />
          </>
        )}
        {cat !== 'concert' && cat !== 'conference' && cat !== 'sports' && cat !== 'theatre' && (
          <>
            <circle cx="280" cy="75" r="52" stroke={theme.strokeColor} strokeWidth="1.5" />
            <circle cx="280" cy="75" r="28" stroke={theme.strokeColor} strokeWidth="1" />
          </>
        )}
      </svg>
    </div>
  );
}
