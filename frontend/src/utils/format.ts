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
  stripBg: string;
  stripInk: string;
  accentHex: string;
}

export const CATEGORY_THEMES: Record<string, CategoryTheme> = {
  concert: {
    label: 'Concert',
    pill: 'bg-rose-50 text-rose-800 border-rose-200',
    stripBg: 'bg-[#FFF3F0]',
    stripInk: 'text-[#B91C1C]',
    accentHex: '#D9381E',
  },
  conference: {
    label: 'Conference',
    pill: 'bg-blue-50 text-blue-800 border-blue-200',
    stripBg: 'bg-[#EFF6FF]',
    stripInk: 'text-[#1D4ED8]',
    accentHex: '#1D4ED8',
  },
  sports: {
    label: 'Sports',
    pill: 'bg-emerald-50 text-emerald-800 border-emerald-200',
    stripBg: 'bg-[#ECFDF5]',
    stripInk: 'text-[#047857]',
    accentHex: '#047857',
  },
  theatre: {
    label: 'Theatre',
    pill: 'bg-amber-50 text-amber-900 border-amber-200',
    stripBg: 'bg-[#FEF9E7]',
    stripInk: 'text-[#92400E]',
    accentHex: '#B45309',
  },
};

export function getCategoryStyle(category: string): CategoryTheme {
  return (
    CATEGORY_THEMES[category.toLowerCase()] ?? {
      label: category.charAt(0).toUpperCase() + category.slice(1),
      pill: 'bg-stone-100 text-stone-800 border-stone-300',
      stripBg: 'bg-stone-100',
      stripInk: 'text-stone-800',
      accentHex: '#44403C',
    }
  );
}
