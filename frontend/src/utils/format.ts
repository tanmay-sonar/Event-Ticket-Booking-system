export function formatCurrency(amount: number): string {
  const hasFraction = !Number.isInteger(amount);
  const formatted = new Intl.NumberFormat('en-IN', {
    minimumFractionDigits: hasFraction ? 2 : 0,
    maximumFractionDigits: 2,
  }).format(amount);
  return `Rs. ${formatted}`;
}

export function formatEventDate(isoString: string): string {
  const date = new Date(isoString);
  return new Intl.DateTimeFormat('en-IN', {
    weekday: 'short',
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
  }).format(date);
}

export function getCalendarParts(isoString: string): { month: string; day: string; time: string } {
  const date = new Date(isoString);
  return {
    month: new Intl.DateTimeFormat('en-IN', { month: 'short' }).format(date).toUpperCase(),
    day: new Intl.DateTimeFormat('en-IN', { day: '2-digit' }).format(date),
    time: new Intl.DateTimeFormat('en-IN', { hour: 'numeric', minute: '2-digit' }).format(date),
  };
}

export function isPastEvent(isoString: string): boolean {
  return new Date(isoString).getTime() <= Date.now();
}

export interface CategoryTheme {
  label: string;
  pill: string;
  posterGradient: string;
  glowColor: string;
}

export const CATEGORY_THEMES: Record<string, CategoryTheme> = {
  concert: {
    label: 'Concert',
    pill: 'bg-rose-500/20 text-rose-300 border-rose-500/40',
    posterGradient: 'from-[#3B0A18] via-[#1C0B16] to-[#111118]',
    glowColor: '#E11D48',
  },
  conference: {
    label: 'Conference',
    pill: 'bg-sky-500/20 text-sky-300 border-sky-500/40',
    posterGradient: 'from-[#0D213F] via-[#11172A] to-[#111118]',
    glowColor: '#0EA5E9',
  },
  sports: {
    label: 'Sports',
    pill: 'bg-emerald-500/20 text-emerald-300 border-emerald-500/40',
    posterGradient: 'from-[#0A2E22] via-[#0E1E19] to-[#111118]',
    glowColor: '#10B981',
  },
  theatre: {
    label: 'Theatre',
    pill: 'bg-amber-500/20 text-amber-300 border-amber-500/40',
    posterGradient: 'from-[#3B2108] via-[#20140A] to-[#111118]',
    glowColor: '#F59E0B',
  },
};

export function getCategoryStyle(category: string): CategoryTheme {
  return (
    CATEGORY_THEMES[category.toLowerCase()] ?? {
      label: category.charAt(0).toUpperCase() + category.slice(1),
      pill: 'bg-zinc-700/40 text-zinc-200 border-zinc-600/60',
      posterGradient: 'from-[#22222E] via-[#15151E] to-[#111118]',
      glowColor: '#A1A1AA',
    }
  );
}
