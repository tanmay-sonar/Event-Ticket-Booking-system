export function formatCurrency(amount: number): string {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
  }).format(amount);
}

export function formatEventDate(isoString: string): string {
  const date = new Date(isoString);
  return new Intl.DateTimeFormat('en-US', {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
    year: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
  }).format(date);
}

export function isPastEvent(isoString: string): boolean {
  return new Date(isoString).getTime() <= Date.now();
}

export const CATEGORY_STYLES: Record<
  string,
  { badge: string; accent: string; label: string }
> = {
  concert: {
    badge: 'bg-violet-500/15 text-violet-300 border-violet-500/30',
    accent: 'from-violet-600/30 via-fuchsia-600/20 to-slate-900',
    label: 'Concert',
  },
  conference: {
    badge: 'bg-sky-500/15 text-sky-300 border-sky-500/30',
    accent: 'from-sky-600/30 via-cyan-600/20 to-slate-900',
    label: 'Conference',
  },
  sports: {
    badge: 'bg-emerald-500/15 text-emerald-300 border-emerald-500/30',
    accent: 'from-emerald-600/30 via-teal-600/20 to-slate-900',
    label: 'Sports',
  },
  theatre: {
    badge: 'bg-amber-500/15 text-amber-300 border-amber-500/30',
    accent: 'from-amber-600/30 via-orange-600/20 to-slate-900',
    label: 'Theatre',
  },
};

export function getCategoryStyle(category: string) {
  return (
    CATEGORY_STYLES[category.toLowerCase()] ?? {
      badge: 'bg-indigo-500/15 text-indigo-300 border-indigo-500/30',
      accent: 'from-indigo-600/30 via-slate-800 to-slate-900',
      label: category.charAt(0).toUpperCase() + category.slice(1),
    }
  );
}

