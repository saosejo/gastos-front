import React, { useState, useEffect } from 'react';
import type { Recurrence, RecurrencePeriod, RecurrenceType } from '../../types';

const RECURRENCE_PERIODS: RecurrencePeriod[] = ['daily', 'weekly', 'monthly', 'yearly', 'custom'];

interface RecurrenceFormProps {
  value: RecurrenceType;
  onChange: (recurrence: Recurrence) => void;
}

export function RecurrenceForm({ value, onChange }: RecurrenceFormProps) {
  const [period, setPeriod] = useState<RecurrencePeriod>('daily');
  const [interval, setInterval] = useState<number>(1);
  const [startDate, setStartDate] = useState<string>(new Date().toISOString().split('T')[0]);
  const [endDate, setEndDate] = useState<string | undefined>();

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
      {/* Recurrence Period */}
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">Recurrence Period</label>
        <select
          value={period}
          onChange={(e) => setPeriod(e.target.value as RecurrencePeriod)}
          className="w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500"
        >
          {RECURRENCE_PERIODS.map((p) => (
            <option key={p} value={p}>
              {p.charAt(0).toUpperCase() + p.slice(1)}
            </option>
          ))}
        </select>
      </div>

      {/* Interval for Custom Period */}
      {value === 'Recurring' && period === 'custom' && (
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Interval (days)</label>
          <input
            type="number"
            min="1"
            value={interval}
            onChange={(e) => setInterval(parseInt(e.target.value) || 1)}
            className="w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500"
          />
        </div>
      )}
    </div>
  );
}