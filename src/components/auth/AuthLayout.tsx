import type { ReactNode } from 'react';
import { Wallet } from 'lucide-react';
import { cardStyle } from '../ui/styles';

interface AuthLayoutProps {
  children: ReactNode;
  title: string;
  subtitle?: string;
}

export function AuthLayout({ children, title, subtitle }: AuthLayoutProps) {
  return (
    <main className="flex min-h-screen flex-col justify-center bg-slate-50 px-4 py-8">
      <div className="mx-auto w-full max-w-sm">
        <p className="mb-6 flex items-center gap-2 font-bold text-slate-900">
          <span className="rounded-xl bg-blue-600 p-2"><Wallet className="h-5 w-5 text-white" /></span>
          ExpenseTracker
        </p>
        <h1 className="text-3xl font-bold tracking-tight text-slate-900">{title}</h1>
        {subtitle && <p className="mt-1 text-slate-600">{subtitle}</p>}
        <div className={`${cardStyle} mt-6 p-5`}>{children}</div>
      </div>
    </main>
  );
}
