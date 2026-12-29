import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { cleanup, render } from '@testing-library/react';
import { ExpenseForm } from '../components/expense/ExpenseForm';
import { RecurrenceForm } from '../components/recurrence/RecurrenceForm';

// 9:30 pm on Dec 31 in Toronto, which is already Jan 1 in UTC.
beforeEach(() => {
  vi.stubEnv('TZ', 'America/Toronto');
  vi.useFakeTimers({ now: new Date('2027-01-01T02:30:00Z') });
});

afterEach(() => {
  cleanup();
  vi.useRealTimers();
  vi.unstubAllEnvs();
});

describe('default dates in the evening west of UTC', () => {
  it('dates a new expense on the local day', () => {
    const view = render(<ExpenseForm categories={[]} submitLabel="Add expense" onSubmit={vi.fn()} />);

    expect((view.getByLabelText('Date') as HTMLInputElement).value).toBe('2026-12-31');
  });

  it('starts a new recurrence on the local day', () => {
    const onChange = vi.fn();
    render(<RecurrenceForm value="Recurring" onChange={onChange} />);

    expect(onChange).toHaveBeenLastCalledWith(expect.objectContaining({ startDate: '2026-12-31' }));
  });
});
