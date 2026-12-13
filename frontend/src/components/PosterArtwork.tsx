import { getCategoryStyle } from '../utils/format';

interface PosterArtworkProps {
  category: string;
  compact?: boolean;
}

/**
 * Renders bespoke vector stage/venue poster motifs per event category
 * for a rich cinema/box-office poster aesthetic without external image dependencies.
 */
export function PosterArtwork({ category, compact = false }: PosterArtworkProps) {
  const cat = category.toLowerCase();
  const theme = getCategoryStyle(cat);

  return (
    <div
      className={`relative w-full overflow-hidden bg-gradient-to-br ${theme.posterGradient} ${
        compact ? 'h-36' : 'h-full'
      }`}
    >
      {/* Atmospheric Spotlight Radial */}
      <div
        className="absolute -top-12 -right-10 h-44 w-44 rounded-full opacity-25 blur-2xl pointer-events-none"
        style={{ backgroundColor: theme.glowColor }}
      />
      <div
        className="absolute -bottom-14 -left-10 h-36 w-36 rounded-full opacity-15 blur-2xl pointer-events-none"
        style={{ backgroundColor: theme.glowColor }}
      />

      {/* Category Geometric Motif */}
      <svg
        viewBox="0 0 360 150"
        fill="none"
        aria-hidden="true"
        className="absolute inset-0 h-full w-full opacity-30 pointer-events-none"
        preserveAspectRatio="xMidYMid slice"
      >
        {cat === 'concert' && (
          <>
            <circle cx="290" cy="75" r="56" stroke={theme.glowColor} strokeWidth="1.5" />
            <circle cx="290" cy="75" r="36" stroke={theme.glowColor} strokeWidth="1.5" />
            <circle cx="290" cy="75" r="14" stroke="#F59E0B" strokeWidth="1.5" />
            <path d="M20 120 Q80 50 140 110 T260 95" stroke="#FDA4AF" strokeWidth="1.5" />
            <path d="M10 135 Q75 75 145 125 T275 112" stroke={theme.glowColor} strokeWidth="1" />
          </>
        )}
        {cat === 'conference' && (
          <>
            <path d="M0 40 H360 M0 80 H360 M0 120 H360" stroke={theme.glowColor} strokeWidth="0.8" />
            <path d="M60 0 V150 M140 0 V150 M220 0 V150 M300 0 V150" stroke={theme.glowColor} strokeWidth="0.8" />
            <rect x="235" y="28" width="84" height="84" rx="14" stroke="#7DD3FC" strokeWidth="1.5" />
            <circle cx="277" cy="70" r="22" stroke="#F59E0B" strokeWidth="1.5" />
          </>
        )}
        {cat === 'sports' && (
          <>
            <ellipse cx="265" cy="85" rx="95" ry="52" stroke={theme.glowColor} strokeWidth="1.5" />
            <ellipse cx="265" cy="85" rx="58" ry="30" stroke="#6EE7B7" strokeWidth="1.2" />
            <line x1="265" y1="20" x2="265" y2="150" stroke={theme.glowColor} strokeWidth="1.2" />
            <circle cx="265" cy="85" r="10" stroke="#F59E0B" strokeWidth="1.5" />
          </>
        )}
        {cat === 'theatre' && (
          <>
            <path d="M40 0 L155 150 M320 0 L205 150" stroke="#FCD34D" strokeWidth="1.2" />
            <path d="M180 0 L110 150 M180 0 L250 150" stroke={theme.glowColor} strokeWidth="1.2" />
            <path d="M0 130 Q180 95 360 130" stroke="#FDE68A" strokeWidth="1.5" />
          </>
        )}
        {cat !== 'concert' && cat !== 'conference' && cat !== 'sports' && cat !== 'theatre' && (
          <>
            <circle cx="280" cy="75" r="52" stroke={theme.glowColor} strokeWidth="1.5" />
            <circle cx="280" cy="75" r="28" stroke={theme.glowColor} strokeWidth="1" />
          </>
        )}
      </svg>

      {/* Bottom Vignette */}
      <div className="absolute inset-x-0 bottom-0 h-16 bg-gradient-to-t from-[#13131A] to-transparent pointer-events-none" />
    </div>
  );
}
