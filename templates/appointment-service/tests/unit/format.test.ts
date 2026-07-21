import { describe, expect, it } from 'vitest';
import {
  formatDayLabel,
  formatHoursRange,
  formatPrice,
  formatTime,
  mailtoHref,
  telHref,
} from '../../src/lib/format';

describe('formatPrice', () => {
  it('formats a normal price to two decimals', () => {
    expect(formatPrice(9.5)).toBe('$9.50');
  });
  it('formats zero as Free', () => {
    expect(formatPrice(0)).toBe('Free');
  });
});

describe('formatTime', () => {
  it('formats an afternoon time as PM', () => {
    expect(formatTime('19:00')).toBe('7:00 PM');
  });
  it('formats a morning time as AM', () => {
    expect(formatTime('09:05')).toBe('9:05 AM');
  });
  it('formats midnight as 12 AM', () => {
    expect(formatTime('00:00')).toBe('12:00 AM');
  });
  it('formats noon as 12 PM', () => {
    expect(formatTime('12:00')).toBe('12:00 PM');
  });
});

describe('formatHoursRange', () => {
  it('shows Closed for a closed day', () => {
    expect(formatHoursRange({ day: 'sun', closed: true })).toBe('Closed');
  });
  it('shows a formatted range for an open day', () => {
    expect(formatHoursRange({ day: 'tue', closed: false, open: '11:00', close: '19:00' })).toBe(
      '11:00 AM–7:00 PM',
    );
  });
});

describe('formatDayLabel', () => {
  it('expands a day code to its full label', () => {
    expect(formatDayLabel('mon')).toBe('Monday');
  });
});

describe('telHref', () => {
  it('strips formatting to produce a tel: link', () => {
    expect(telHref('+1 (555) 018-2044')).toBe('tel:+15550182044');
  });
});

describe('mailtoHref', () => {
  it('builds a mailto: link', () => {
    expect(mailtoHref('hello@example.com')).toBe('mailto:hello@example.com');
  });
});
