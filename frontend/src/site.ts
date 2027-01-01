export const SITE = {
  email: 'madhavan.ai.research@gmail.com',
  instagram: 'https://www.instagram.com/zip_gen/',
  linkedin: 'https://www.linkedin.com/company/144330169/',
};

export const API_URL: string = import.meta.env.VITE_API_URL ?? 'http://localhost:8000';

export const still = (): boolean => matchMedia('(prefers-reduced-motion: reduce)').matches;
