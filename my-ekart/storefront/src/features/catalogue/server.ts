import 'server-only';

/** Server-only API of the catalogue feature: cached queries and data-reading components. */
export {
  getAllSlugs,
  getAvailability,
  getCategories,
  getProduct,
  getReviews,
  PAGE_SIZE,
  searchProducts,
} from './server/catalog';
export { Availability, AvailabilitySkeleton } from './components/Availability';
export { Reviews } from './components/Reviews';
