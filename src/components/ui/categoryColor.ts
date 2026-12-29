const COLORS = ['bg-blue-600', 'bg-teal-500', 'bg-violet-500', 'bg-amber-500', 'bg-pink-500', 'bg-cyan-500', 'bg-lime-600', 'bg-slate-500'];

export const categoryColor = (index: number) => COLORS[index % COLORS.length];
