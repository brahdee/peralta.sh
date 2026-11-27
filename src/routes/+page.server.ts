import type { PageServerLoad } from './$types';

export const load: PageServerLoad = () => {
  const age = Math.floor(
    (Date.now() - new Date('2006-12-18T12:00:00.0000').getTime()) /
      31557600000,
  );

  return { age };
};
