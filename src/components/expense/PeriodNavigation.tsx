import { ChevronLeft, ChevronRight } from 'lucide-react';
import type { RecurrencePeriod } from '../../types';
import { currentPeriodStart, periodLabel, shiftPeriod } from '../../utils/period';
import { todayDate } from '../../utils/date';
import { buttonStyles, cardStyle } from '../ui/styles';

interface PeriodNavigationProps {
  currentDate: string;
  period: RecurrencePeriod;
  onNavigate: (date: string) => void;
}

export function PeriodNavigation({ currentDate, period, onNavigate }: PeriodNavigationProps) {
  const isCurrent = shiftPeriod(period, currentDate, 0) === currentPeriodStart(period);

  return (
    <div>
      <div className={`${cardStyle} flex items-center justify-between gap-2 p-1`}>
        <button onClick={() => onNavigate(shiftPeriod(period, currentDate, -1))} aria-label="Previous period" className={buttonStyles.icon}>
          <ChevronLeft className="h-5 w-5" />
        </button>
        <p aria-live="polite" className="text-center font-semibold text-slate-900">{periodLabel(period, currentDate)}</p>
        <button onClick={() => onNavigate(shiftPeriod(period, currentDate, 1))} aria-label="Next period" className={buttonStyles.icon}>
          <ChevronRight className="h-5 w-5" />
        </button>
      </div>
      {!isCurrent && (
        <button onClick={() => onNavigate(todayDate())} className={`${buttonStyles.quiet} mt-1 w-full`}>Back to today</button>
      )}
    </div>
  );
}
