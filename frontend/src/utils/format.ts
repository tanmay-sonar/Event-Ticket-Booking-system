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
  surfaceBg: string;
  strokeColor: string;
}

export const CATEGORY_THEMES: Record<string, CategoryTheme> = {
  concert: {
    label: 'Concert',
    pill: 'bg-zinc-900 text-rose-300 border-rose-500/35',
    surfaceBg: 'bg-[#171218]',
    strokeColor: '#E11D48',
  },
  conference: {
    label: 'Conference',
    pill: 'bg-zinc-900 text-zinc-200 border-zinc-700',
    surfaceBg: 'bg-[#14141C]',
    strokeColor: '#71717A',
  },
  sports: {
    label: 'Sports',
    pill: 'bg-zinc-900 text-zinc-200 border-zinc-700',
    surfaceBg: 'bg-[#15151C]',
    strokeColor: '#A1A1AA',
  },
  theatre: {
    label: 'Theatre',
    pill: 'bg-zinc-900 text-rose-300 border-rose-500/35',
    surfaceBg: 'bg-[#181216]',
    strokeColor: '#FB7185',
  },
};

export function getCategoryStyle(category: string): CategoryTheme {
  return (
    CATEGORY_THEMES[category.toLowerCase()] ?? {
      label: category.charAt(0).toUpperCase() + category.slice(1),
      pill: 'bg-zinc-900 text-zinc-200 border-zinc-700',
      surfaceBg: 'bg-[#14141C]',
      strokeColor: '#71717A',
    }
  );
}
