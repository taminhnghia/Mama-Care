export function formatVnd(amount: number): string {
  return `${Math.round(amount).toLocaleString('vi-VN')} ₫`;
}

export function formatShortVnd(amount: number): string {
  if (Math.abs(amount) >= 1_000_000_000) {
    return `${(amount / 1_000_000_000).toFixed(2).replace('.', ',')} tỷ`;
  }
  if (Math.abs(amount) >= 1_000_000) {
    return `${(amount / 1_000_000).toFixed(1).replace('.', ',')} tr`;
  }
  return formatVnd(amount);
}

export function formatDateVi(iso: string): string {
  try {
    const d = new Date(iso);
    return d.toLocaleDateString('vi-VN', { day: '2-digit', month: '2-digit', year: 'numeric' });
  } catch {
    return iso;
  }
}

export function calculateDueDateFromLmp(lmpDateStr: string, cycleLength = 28) {
  const lmp = new Date(lmpDateStr + 'T00:00:00');
  if (Number.isNaN(lmp.getTime())) return null;
  const adjustmentDays = cycleLength - 28;
  const dueDate = new Date(lmp.getTime() + (280 + adjustmentDays) * 86400_000);
  const today = new Date();
  const daysElapsed = Math.floor((today.getTime() - lmp.getTime()) / 86400_000) - adjustmentDays;
  const weeks = Math.floor(daysElapsed / 7);
  const daysRemainder = ((daysElapsed % 7) + 7) % 7;
  const daysLeft = Math.ceil((dueDate.getTime() - today.getTime()) / 86400_000);
  return {
    dueDateIso: dueDate.toISOString().slice(0, 10),
    weeks: Math.max(0, Math.min(42, weeks)),
    daysRemainder,
    daysLeft,
    trimester: weeks < 14 ? 1 : weeks < 28 ? 2 : 3,
  };
}
