export function formatIndianNumber(value: number | string): string {
  if (value === null || value === undefined) return '';

  const num = value.toString().replace(/,/g, '');
  const lastThree = num.slice(-3);
  const otherNumbers = num.slice(0, -3);

  if (otherNumbers !== '') {
    return otherNumbers.replace(/\B(?=(\d{2})+(?!\d))/g, ',') + ',' + lastThree;
  }

  return lastThree;
}
