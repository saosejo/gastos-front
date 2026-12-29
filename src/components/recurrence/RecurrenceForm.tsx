import { useState, useEffect } from 'react';
import type { Recurrence, RecurrencePeriod, RecurrenceType } from '../../types';
import { todayDate } from '../../utils/date';
import { SelectField, TextField } from '../ui/fields';

const RECURRENCE_PERIODS: RecurrencePeriod[] = ['daily', 'weekly', 'monthly', 'yearly', 'custom'];

interface RecurrenceFormProps {
  value: RecurrenceType;
  onChange: (recurrence: Recurrence) => void;
}

export function RecurrenceForm({ value, onChange }: RecurrenceFormProps) {
  const [period, setPeriod] = useState<RecurrencePeriod>('daily');
  const [interval, setInterval] = useState<number>(1);
  const [startDate] = useState<string>(todayDate());
  const [endDate] = useState<string | undefined>();

  useEffect(() => {
    const recurrenceData: Recurrence = {
      type: value, // Use the `value` prop directly
      period,
      interval,
      startDate,
      endDate,
    };

    onChange(recurrenceData);
  }, [value, period, interval, startDate, endDate]); // Remove `type` from dependencies

  return (
    <div className="space-y-4">
      <SelectField label="Repeats" value={period} onChange={(e) => setPeriod(e.target.value as RecurrencePeriod)}>
        {RECURRENCE_PERIODS.map((p) => (
          <option key={p} value={p}>
            {p.charAt(0).toUpperCase() + p.slice(1)}
          </option>
        ))}
      </SelectField>

      {value === 'Recurring' && period === 'custom' && (
        <TextField
          label="Interval (days)"
          type="number"
          min="1"
          value={interval}
          onChange={(e) => setInterval(parseInt(e.target.value) || 1)}
        />
      )}
    </div>
  );
}
