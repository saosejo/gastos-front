import { afterEach, describe, expect, it, vi } from 'vitest';

afterEach(() => {
  vi.restoreAllMocks();
  vi.resetModules();
});

describe('formatMoney', () => {
  // en-CA/CAD prints the same symbols as en-US/USD, so the output alone cannot tell them apart.
  it('uses the Canadian locale and currency', async () => {
    const numberFormat = vi.spyOn(Intl, 'NumberFormat');
    vi.resetModules();
    await import('./money');

    expect(numberFormat).toHaveBeenCalledWith('en-CA', { style: 'currency', currency: 'CAD' });
  });

  it.each([
    [0, '$0.00'],
    [12.5, '$12.50'],
    [1234.567, '$1,234.57'],
    [-5, '-$5.00'],
  ])('formats %s as %s', async (amount, text) => {
    const { formatMoney } = await import('./money');

    expect(formatMoney(amount)).toBe(text);
  });
});
