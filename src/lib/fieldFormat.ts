// Input masks for the Canadian forms. Each one takes whatever the person typed or pasted and returns
// the cleaned, formatted value, so a field can never hold more characters than its format allows.

const digits = (v: string) => v.replace(/\D/g, '');

/** (416) 555-1234. Accepts a pasted +1 or leading 1. */
export const formatPhoneCA = (v: string) => {
  let d = digits(v);
  if (d.length > 10 && d.startsWith('1')) d = d.slice(1);
  d = d.slice(0, 10);
  if (d.length > 6) return `(${d.slice(0, 3)}) ${d.slice(3, 6)}-${d.slice(6)}`;
  if (d.length > 3) return `(${d.slice(0, 3)}) ${d.slice(3)}`;
  if (d.length > 0) return `(${d}`;
  return '';
};

/** A1A 1A1. Letters and digits alternate; D, F, I, O, Q, U never appear in a postal code. */
export const formatPostalCA = (v: string) => {
  const raw = v.toUpperCase().replace(/[^A-Z0-9]/g, '');
  let out = '';
  for (const ch of raw) {
    const i = out.length;
    if (i >= 6) break;
    const wantLetter = i % 2 === 0;
    if (wantLetter ? /[ABCEGHJKLMNPRSTVXY]/.test(ch) || (i > 0 && /[A-Z]/.test(ch) && !/[DFIOQU]/.test(ch)) : /[0-9]/.test(ch)) out += ch;
  }
  return out.length > 3 ? `${out.slice(0, 3)} ${out.slice(3)}` : out;
};

/** 123 456 789 */
export const formatSIN = (v: string) => {
  const d = digits(v).slice(0, 9);
  return [d.slice(0, 3), d.slice(3, 6), d.slice(6, 9)].filter(Boolean).join(' ');
};

/** CRA Business Number: 9 digits, optionally followed by a program account like RT0001. */
export const formatBN = (v: string) => {
  const raw = v.toUpperCase().replace(/[^A-Z0-9]/g, '');
  const d = digits(raw.slice(0, 9)).slice(0, 9);
  if (d.length < 9) return d;
  const rest = raw.slice(9).replace(/^[^R]*/, '');
  const prog = (rest.slice(0, 2).replace(/[^RTPCDMGN]/g, '') + digits(rest.slice(2)).slice(0, 4)).slice(0, 6);
  return prog ? `${d} ${prog}` : d;
};

/** Whole number from 0 to 100. */
export const formatPercent = (v: string) => {
  const d = digits(v).slice(0, 3);
  return d && Number(d) > 100 ? '100' : d;
};

/** Whole dollars, digits only (the field's label already says CAD). */
export const formatDollars = (v: string) => digits(v).slice(0, 9);
