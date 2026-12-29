const focusRing = 'focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 focus-visible:ring-offset-2';
const button = `inline-flex min-h-11 items-center justify-center gap-2 rounded-xl px-4 text-sm font-semibold transition-colors disabled:cursor-not-allowed disabled:opacity-50 ${focusRing}`;

export const buttonStyles = {
  primary: `${button} bg-blue-600 text-white hover:bg-blue-700`,
  secondary: `${button} border border-slate-300 bg-white text-slate-700 hover:bg-slate-50`,
  danger: `${button} bg-red-600 text-white hover:bg-red-700`,
  quiet: `${button} text-blue-700 hover:bg-blue-50`,
  icon: `inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-xl text-slate-500 transition-colors hover:bg-slate-100 hover:text-slate-900 ${focusRing}`,
};

export const cardStyle = 'rounded-2xl border border-slate-200 bg-white';
