export function scanDate(timestamp: number, full = false) {
  const date = new Date(timestamp);
  const today = new Date();
  const yesterday = new Date();
  yesterday.setDate(today.getDate() - 1);
  if (!full && date.toDateString() === today.toDateString()) return 'Today';
  if (!full && date.toDateString() === yesterday.toDateString()) return 'Yesterday';
  return date.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: full || date.getFullYear() !== today.getFullYear() ? 'numeric' : undefined,
  });
}
