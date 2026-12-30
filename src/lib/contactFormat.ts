// Formats and checks the phone and email on lead forms, to catch typing mistakes.

/** Digits of a Canadian number, without the country code (area codes never start with 1). */
const phoneDigits = (value: string) => value.replace(/\D/g, "").replace(/^1/, "");

/** Formats while typing: "(519) 555-0100". Extra digits stay visible so the mistake can be seen. */
export function formatPhone(value: string): string {
  const d = phoneDigits(value);
  if (d.length < 4) return d && `(${d}`;
  if (d.length < 7) return `(${d.slice(0, 3)}) ${d.slice(3)}`;
  return `(${d.slice(0, 3)}) ${d.slice(3, 6)}-${d.slice(6)}`;
}

/** The number as +1XXXXXXXXXX, or null if it cannot be a real one. */
export function normalizePhone(value: string): string | null {
  const d = phoneDigits(value);
  const valid = /^[2-9](?!11)\d{2}[2-9](?!11)\d{6}$/.test(d) && !/^(\d)\1+$/.test(d);
  return valid ? `+1${d}` : null;
}

export const isEmail = (value: string) =>
  value.length <= 254 && /^[a-z0-9_%+'-]+(\.[a-z0-9_%+'-]+)*@([a-z0-9]([a-z0-9-]*[a-z0-9])?\.)+[a-z]{2,}$/i.test(value);

const COMMON_DOMAINS = [
  "gmail.com", "hotmail.com", "hotmail.ca", "outlook.com", "yahoo.com", "yahoo.ca", "icloud.com", "rogers.com", "sympatico.ca",
];
// Real domains that are one letter away from a common one.
const REAL_DOMAINS = ["mail.com", "ymail.com", "email.com"];

/** True when b is a with one letter added, missing, changed or swapped with the next. */
function oneTypoApart(a: string, b: string): boolean {
  let i = 0;
  while (i < a.length && a[i] === b[i]) i++;
  const restA = a.slice(i);
  const restB = b.slice(i);
  return (
    restA.slice(1) === restB ||
    restA === restB.slice(1) ||
    restA.slice(1) === restB.slice(1) ||
    (restA[0] === restB[1] && restA[1] === restB[0] && restA.slice(2) === restB.slice(2))
  );
}

/** The likely intended address for a mistyped domain ("ana@gmial.com"), or null. */
export function suggestEmail(value: string): string | null {
  const at = value.lastIndexOf("@");
  const user = value.slice(0, at);
  const domain = value.slice(at + 1).toLowerCase();
  if (at < 1 || COMMON_DOMAINS.includes(domain) || REAL_DOMAINS.includes(domain)) return null;
  const ending = domain.replace(/\.(con|cmo|ocm|vom|xom|comm)$/, ".com");
  const match = COMMON_DOMAINS.find((d) => d === ending || oneTypoApart(ending, d));
  if (match) return `${user}@${match}`;
  return ending === domain ? null : `${user}@${ending}`;
}
