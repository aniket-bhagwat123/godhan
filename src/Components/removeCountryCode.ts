// utils/removeCountryCode.ts
export const removeCountryCode = (value: string, country: string = 'IN'): string => {
  if (!value) return '';

  let cleaned = value;

  if (country === 'IN') {
    cleaned = cleaned.replace(/^\+91|^91/, '');
  } else if (country === 'US') {
    cleaned = cleaned.replace(/^\+1|^1/, '');
  } else if (country === 'UK') {
    cleaned = cleaned.replace(/^\+44|^44/, '');
  }

  // Remove non-digit characters
  cleaned = cleaned.replace(/\D/g, '');

  return cleaned;
};
