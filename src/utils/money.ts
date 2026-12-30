const currency = new Intl.NumberFormat('en-CA', { style: 'currency', currency: 'CAD' });

export const formatMoney = (amount: number) => currency.format(amount);

/** True while the text is still a valid amount being typed (up to two decimals). */
export const isAmountInput = (value: string) => /^\d*\.?\d{0,2}$/.test(value);
