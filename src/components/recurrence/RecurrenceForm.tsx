import React, { useState, useEffect } from 'react';
import { Calendar } from 'lucide-react';
import type { Recurrence, RecurrencePeriod, RecurrenceType } from '../../types';

const RECURRENCE_PERIODS: RecurrencePeriod[] = ['daily', 'weekly', 'monthly', 'yearly', 'custom'];

interface RecurrenceFormProps {
  value: RecurrenceType;
  onChange: (recurrence: Recurrence) => void;
}

export function RecurrenceForm({ value, onChange }: RecurrenceFormProps) {
  const [type, setType] = useState<RecurrenceType>(value);
  const [period, setPeriod] = useState<RecurrencePeriod>("daily" as RecurrencePeriod);
  const [interval, setInterval] = useState<number>();
  const [startDate, setStartDate] = useState<string>(new Date().toISOString().split('T')[0]);
  const [endDate, setEndDate] = useState<string | undefined>();

  useEffect(() => {

    const recurrenceData : Recurrence={
      type,
      period,
      interval,
      startDate,
      endDate,
    };

    onChange(recurrenceData);
  }, [type, period, interval, startDate, endDate, onChange]);

  return (
    <div className="space-y-4">
      {/* Recurrence Type */}
      {/* <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">Recurrence Type</label>
        <select
          value={type}
          onChange={(e) => setType(e.target.value as RecurrenceType)}
          className="w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500"
        >
          <option value="One-time">One-time</option>
          <option value="Recurring">Recurring</option>
        </select>
      </div> */}

      {/* Recurrence Period */}
      { (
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
      )}

      {/* Interval for Custom Period */}
      {type === 'Recurring' && period === 'custom' && (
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
