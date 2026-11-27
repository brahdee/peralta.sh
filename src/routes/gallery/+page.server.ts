import { getPhotoObjects } from '#lib/server/storage.ts';
import type { PageServerLoad } from './$types';

export const load: PageServerLoad = async () => {
  const photos = await getPhotoObjects();
  const mainphoto = photos
    .find((year) => year.year === 2026)
    ?.albums.digital.find((photo) => photo.endsWith('0008.webp'));
  const featured = photos
    .find((year) => year.year === 2026)
    ?.albums.digital.find((photo) => photo.endsWith('0040.webp'));

  return {
    photos,
    mainphoto,
    featured
  };
};
