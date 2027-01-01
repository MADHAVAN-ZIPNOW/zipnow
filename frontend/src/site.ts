export const SITE = {
  email: 'madhavan.ai.research@gmail.com',
  instagram: 'https://www.instagram.com/zip_gen/',
  linkedin: 'https://www.linkedin.com/company/144330169/',
};

// A "mailto:" link does nothing on a computer without an email app, so computers get Gmail in the browser; phones use their mail app.
export function writeLink(subject = '', body = '') {
  const phone = matchMedia('(pointer: coarse)').matches;
  const text = `subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
  return phone
    ? { href: `mailto:${SITE.email}?${text}` }
    : { href: `https://mail.google.com/mail/?view=cm&fs=1&to=${SITE.email}&su=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`, target: '_blank', rel: 'noopener' };
}

export const API_URL: string = import.meta.env.VITE_API_URL ?? 'http://localhost:8000';

export const still = (): boolean => matchMedia('(prefers-reduced-motion: reduce)').matches;
