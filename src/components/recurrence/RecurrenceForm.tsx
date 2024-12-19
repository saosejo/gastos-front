import React, { useState } from 'react';
import { Calendar } from 'lucide-react';
import type { RecurrenceConfig, RecurrenceType } from '../../types/list';

interface RecurrenceFormProps {
  value: RecurrenceConfig;
  onChange: (config: RecurrenceConfig) => void;
}

export function RecurrenceForm({ value, onChange }: RecurrenceFormProps) {
  const [type, setType] = useState<RecurrenceType>(value.type);
  const [interval, setInterval] = useState(value.interval?.toString() || '');
  const [startDate, setStartDate] = useState(value.startDate);
  const [endDate, setEndDate] = useState(value.endDate || '');

  const handleTypeChange = (newType: RecurrenceType) => {
    setType(newType);
    onChange({
      ...value,
      type: newType,
      interval: newType === 'custom' ? parseInt(interval) || 1 : undefined
    });
  };

  return (
    <div className="space-y-4">
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">
          Recurrence Type
        </label>
        <select
          value={type}
          onChange={(e) => handleTypeChange(e.target.value as RecurrenceType)}
          className="w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500"
        >
          <option value="daily">Daily</option>
          <option value="weekly">Weekly</option>
          <option value="monthly">Monthly</option>
          <option value="yearly">Yearly</option>
          <option value="custom">Custom</option>
        </select>
      </div>

      {type === 'custom' && (
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Interval (days)
          </label>
          <input
            type="number"
            min="1"
            value={interval}
            onChange={(e) => {
              setInterval(e.target.value);
              onChange({
                ...value,
                interval: parseInt(e.target.value) || 1
              });
            }}
            className="w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500"
          />
        </div>
      )}

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Start Date
          </label>
          <div className="relative">
            <input
              type="date"
              value={startDate}
              onChange={(e) => {
                setStartDate(e.target.value);
                onChange({
                  ...value,
                  startDate: e.target.value
                });
              }}
              className="w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500 pl-10"
            />
            <Calendar className="absolute left-3 top-2.5 h-5 w-5 text-gray-400" />
          </div>
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            End Date (Optional)
          </label>
          <div className="relative">
            <input
              type="date"
              value={endDate}
              onChange={(e) => {
                setEndDate(e.target.value);
                onChange({
                  ...value,
                  endDate: e.target.value || undefined
                });
              }}
              min={startDate}
              className="w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500 pl-10"
            />
            <Calendar className="absolute left-3 top-2.5 h-5 w-5 text-gray-400" />
          </div>
        </div>
      </div>
    </div>
  );
}