import { PRODUCTS } from '../data/products';
import type { CatalogFilters, Product } from '../types';

export async function fetchFilteredProducts(filters: CatalogFilters): Promise<Product[]> {
  await new Promise((resolve) => setTimeout(resolve, 450));

  const searchLower = filters.search.trim().toLowerCase();

  return PRODUCTS.filter((product) => {
    if (filters.category !== 'all' && product.category !== filters.category) {
      return false;
    }

    if (filters.inStockOnly && product.stock <= 0) {
      return false;
    }

    if (product.price > filters.maxPrice) {
      return false;
    }

    if (filters.genres.length > 0) {
      const genre = product.vinylDetails?.genre;
      if (!genre || !filters.genres.includes(genre)) {
        return false;
      }
    }

    if (searchLower) {
      const matchTitle = product.title.toLowerCase().includes(searchLower);
      const matchArtist = product.artistOrBrand.toLowerCase().includes(searchLower);
      if (!matchTitle && !matchArtist) {
        return false;
      }
    }

    return true;
  }).sort((a, b) => {
    switch (filters.sortBy) {
      case 'price_asc':
        return a.price - b.price;
      case 'price_desc':
        return b.price - a.price;
      case 'year_desc':
        return b.releaseYear - a.releaseYear;
      default:
        return 0;
    }
  });
}