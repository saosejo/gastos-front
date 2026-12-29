import { afterEach, describe, expect, it, vi } from 'vitest';
import { cleanup, fireEvent, render } from '@testing-library/react';
import { ExpenseForm } from './ExpenseForm';

afterEach(cleanup);

describe('ExpenseForm', () => {
  it('does not submit an expense without a date', () => {
    const onSubmit = vi.fn();
    const view = render(
      <ExpenseForm
        categories={[{ _id: 'c1', name: 'Food', budget: 0 }]}
        initial={{ amount: 10, description: 'Lunch', categoryName: 'Food', date: '' }}
        submitLabel="Save"
        onSubmit={onSubmit}
      />
    );

    fireEvent.click(view.getByRole('button', { name: 'Save' }));

    expect(view.getByText('Enter a date.')).toBeTruthy();
    expect(onSubmit).not.toHaveBeenCalled();
  });
});
