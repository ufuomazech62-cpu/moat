// Project identity in one place. `node scripts/rename.mjs --name X --repo owner/repo` updates it.
export const BRAND = {
  name: 'Moat',
  repo: 'https://github.com/ufuomazech62-cpu/moat',
  tagline: 'Your open-source AI partner',
};
export const repoApi = () => BRAND.repo.replace('https://github.com/', 'https://api.github.com/repos/');
