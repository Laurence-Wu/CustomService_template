import type { DayOfWeek } from '../config/common.schema';

const DAY_LABELS: Record<DayOfWeek, string> = {
  mon: 'Monday',
  tue: 'Tuesday',
  wed: 'Wednesday',
  thu: 'Thursday',
  fri: 'Friday',
  sat: 'Saturday',
  sun: 'Sunday',
};

export function formatDayLabel(day: DayOfWeek): string {
  return DAY_LABELS[day];
}

/** "$9.50", or "Free" for a price of exactly 0. */
export function formatPrice(price: number): string {
  if (price === 0) return 'Free';
  return `$${price.toFixed(2)}`;
}

/** "19:00" -> "7:00 PM", "09:00" -> "9:00 AM". Input must already match /^([01]\d|2[0-3]):[0-5]\d$/. */
export function formatTime(hhmm: string): string {
  const [hourStr, minute] = hhmm.split(':');
  const hour = Number(hourStr);
  const period = hour < 12 ? 'AM' : 'PM';
  const displayHour = hour % 12 === 0 ? 12 : hour % 12;
  return `${displayHour}:${minute} ${period}`;
}

export interface OpeningHoursDay {
  day: DayOfWeek;
  closed: boolean;
  open?: string;
  close?: string;
}

/** "Closed", or "11:00 AM–7:00 PM" for an open day. */
export function formatHoursRange(entry: OpeningHoursDay): string {
  if (entry.closed || !entry.open || !entry.close) return 'Closed';
  return `${formatTime(entry.open)}–${formatTime(entry.close)}`;
}

/** Strips a display phone number down to a tel: href, keeping a leading + if present. */
export function telHref(publicPhone: string): string {
  const digits = publicPhone.replace(/[^\d+]/g, '');
  return `tel:${digits}`;
}

export function mailtoHref(publicEmail: string): string {
  return `mailto:${publicEmail}`;
}
