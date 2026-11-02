export function validPhotoDate(value: string) {
  if (!/^\d{4}(-\d{2})?(-\d{2})?$/.test(value)) return false;
  const parts = value.split("-").map(Number);
  const year = parts[0],
    month = parts[1] || 1,
    day = parts[2] || 1;
  const d = new Date(Date.UTC(year, month - 1, day));
  return (
    year >= 1000 &&
    d.getUTCFullYear() === year &&
    d.getUTCMonth() === month - 1 &&
    d.getUTCDate() === day
  );
}
