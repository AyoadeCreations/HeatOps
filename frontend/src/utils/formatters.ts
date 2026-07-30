/**
 * formatters.ts
 * Utility functions for consistent display of numbers, currencies, dates, and labels.
 * All outputs are strings ready to render.
 */

// ─── CURRENCY ─────────────────────────────────────────────────────────────────

/**
 * Format a dollar amount.
 * $8,420 (no cents unless small)
 */
export function formatCurrency(value: number, currency = 'USD'): string {
  if (value === 0) return '$0';
  if (value < 10) {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency,
      minimumFractionDigits: 2,
    }).format(value);
  }
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency,
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(value);
}

/**
 * Returns just the dollar symbol + formatted number, split for styled rendering.
 * Returns { symbol: '$', value: '8,420' }
 */
export function splitCurrency(value: number): { symbol: string; value: string } {
  const formatted = formatCurrency(value).replace('$', '');
  return { symbol: '$', value: formatted };
}

// ─── PERCENTAGES ──────────────────────────────────────────────────────────────

/**
 * Format a decimal fraction as a percentage string.
 * 0.64 → "64%"
 */
export function formatPercent(fraction: number): string {
  const pct = Math.round(fraction * 100);
  return `${pct}%`;
}

/**
 * Format a productivity loss as a readable loss string.
 * 0.35 → "35% loss"
 */
export function formatProductivityLoss(loss: number): string {
  return `${Math.round(loss * 100)}% loss`;
}

// ─── TEMPERATURE ──────────────────────────────────────────────────────────────

/**
 * Format temperature in Fahrenheit.
 * 108 → "108°F"
 */
export function formatTempF(temp: number): string {
  return `${Math.round(temp)}°F`;
}

/**
 * Format WBGT in Celsius.
 * 31.2 → "31.2°C"
 */
export function formatWbgt(wbgt: number): string {
  return `${wbgt.toFixed(1)}°C WBGT`;
}

// ─── NUMBERS ──────────────────────────────────────────────────────────────────

/**
 * Format a worker count.
 * 24 → "24 workers"
 */
export function formatWorkers(count: number): string {
  return count === 1 ? '1 worker' : `${count} workers`;
}

/**
 * Format hours with one decimal.
 * 15.3 → "15.3 hours"
 */
export function formatHours(hours: number): string {
  return hours === 1 ? '1 hour' : `${hours.toFixed(1)} hours`;
}

/**
 * Format a plain number with commas.
 */
export function formatNumber(value: number): string {
  return new Intl.NumberFormat('en-US').format(Math.round(value));
}

// ─── TIME ─────────────────────────────────────────────────────────────────────

/**
 * Format an hour number as 12-hour time.
 * 14 → "2pm" | 8 → "8am"
 */
export function formatHour(hour: number): string {
  if (hour === 0) return '12am';
  if (hour === 12) return '12pm';
  if (hour < 12) return `${hour}am`;
  return `${hour - 12}pm`;
}

/**
 * Format a time window string for display.
 * "12:00-15:00" → "12pm–3pm"
 */
export function formatTimeWindow(window: string): string {
  const [start, end] = window.split('-');
  const startH = parseInt(start.split(':')[0], 10);
  const endH = parseInt(end.split(':')[0], 10);
  return `${formatHour(startH)}–${formatHour(endH)}`;
}

/**
 * Format a YYYY-MM-DD date as a readable date.
 * "2024-08-04" → "Sunday, Aug 4"
 */
export function formatDate(dateStr: string): string {
  const date = new Date(dateStr + 'T12:00:00'); // noon to avoid TZ shift
  return date.toLocaleDateString('en-US', {
    weekday: 'long',
    month: 'short',
    day: 'numeric',
  });
}

/**
 * Returns "Tomorrow" or the formatted date if further out.
 */
export function formatDateRelative(dateStr: string): string {
  const today = new Date();
  const tomorrow = new Date(today);
  tomorrow.setDate(tomorrow.getDate() + 1);
  const target = new Date(dateStr + 'T12:00:00');

  if (target.toDateString() === tomorrow.toDateString()) return 'Tomorrow';
  return formatDate(dateStr);
}

// ─── RISK LABELS ──────────────────────────────────────────────────────────────

/**
 * Capitalizes risk level label.
 * "critical" → "Critical"
 */
export function formatRiskLevel(risk: string): string {
  return risk.charAt(0).toUpperCase() + risk.slice(1);
}
