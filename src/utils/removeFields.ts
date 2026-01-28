export const removeFields = <T extends object>(obj: T, fields: string[]): Partial<T> => {
  const newObj = { ...obj };
  for (const field of fields) {
    delete (newObj as Record<string, unknown>)[field];
  }
  return newObj;
};
