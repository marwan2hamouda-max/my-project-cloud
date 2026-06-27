import type { Currency, CurrencyCode } from '@/types';

export const currencies: Currency[] = [
  { code: 'EGP', symbol: 'ج.م', name: 'Egyptian Pound', nameAr: 'الجنيه المصري' },
  { code: 'USD', symbol: '$', name: 'US Dollar', nameAr: 'الدولار الأمريكي' },
  { code: 'EUR', symbol: '€', name: 'Euro', nameAr: 'اليورو' },
  { code: 'SAR', symbol: 'ر.س', name: 'Saudi Riyal', nameAr: 'الريال السعودي' },
  { code: 'AED', symbol: 'د.إ', name: 'UAE Dirham', nameAr: 'الدرهم الإماراتي' },
  { code: 'GBP', symbol: '£', name: 'British Pound', nameAr: 'الجنيه الإسترليني' },
];

export function getCurrency(code: CurrencyCode): Currency {
  return currencies.find((c) => c.code === code) || currencies[0];
}

export function formatPrice(price: number, currencyCode: CurrencyCode): string {
  const currency = getCurrency(currencyCode);
  return `${price.toLocaleString()} ${currency.symbol}`;
}
