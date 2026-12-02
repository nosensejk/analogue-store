import { useMemo } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Search, ArrowUpDown } from 'lucide-react';
import { PRODUCTS } from '../data/products';
import type { CatalogFilters, ProductCategory, SortOption, VinylGenre } from '../types';
import { FilterSidebar } from '../features/catalog/FilterSidebar';
import { ProductCard } from '../features/catalog/ProductCard';

const DEFAULT_MAX_PRICE = 700;

export function CatalogPage() {
  const [searchParams, setSearchParams] = useSearchParams();

  // Читаем состояние фильтров прямо из URL
  const filters: CatalogFilters = useMemo(
    () => ({
      search: searchParams.get('q') || '',
      category: (searchParams.get('category') as ProductCategory | 'all') || 'all',
      genres: (searchParams.get('genres')?.split(',').filter(Boolean) as VinylGenre[]) || [],
      conditions: [],
      maxPrice: Number(searchParams.get('maxPrice')) || DEFAULT_MAX_PRICE,
      inStockOnly: searchParams.get('inStock') === 'true',
      sortBy: (searchParams.get('sort') as SortOption) || 'newest',
    }),
    [searchParams]
  );

  // Обновляем URL при изменении любого фильтра
  const updateFilters = (patch: Partial<CatalogFilters>) => {
    const next = { ...filters, ...patch };
    const params = new URLSearchParams();

    if (next.search) params.set('q', next.search);
    if (next.category !== 'all') params.set('category', next.category);
    if (next.genres.length > 0) params.set('genres', next.genres.join(','));
    if (next.maxPrice !== DEFAULT_MAX_PRICE) params.set('maxPrice', String(next.maxPrice));
    if (next.inStockOnly) params.set('inStock', 'true');
    if (next.sortBy !== 'newest') params.set('sort', next.sortBy);

    setSearchParams(params);
  };

  const resetFilters = () => setSearchParams(new URLSearchParams());

  // Фильтрация и сортировка товаров
  const filteredProducts = useMemo(() => {
    return PRODUCTS.filter((product) => {
      if (filters.category !== 'all' && product.category !== filters.category) return false;
      if (filters.inStockOnly && product.stock <= 0) return false;
      if (product.price > filters.maxPrice) return false;

      if (filters.genres.length > 0) {
        const genre = product.vinylDetails?.genre;
        if (!genre || !filters.genres.includes(genre)) return false;
      }

      if (filters.search.trim()) {
        const q = filters.search.toLowerCase();
        const matchTitle = product.title.toLowerCase().includes(q);
        const matchArtist = product.artistOrBrand.toLowerCase().includes(q);
        if (!matchTitle && !matchArtist) return false;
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
  }, [filters]);

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      {/* Верхняя панель: поиск и сортировка */}
      <div className="mb-8 flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-zinc-900 dark:text-zinc-100 sm:text-3xl">
            Каталог пластинок и аудио
          </h1>
          <p className="mt-1 text-sm text-zinc-400">
            Оригинальные прессы, переиздания 180g и проверенная аналоговая техника
          </p>
        </div>

        <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
          {/* Поиск */}
          <div className="relative">
            <Search className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-zinc-500" />
            <input
              type="text"
              value={filters.search}
              onChange={(e) => updateFilters({ search: e.target.value })}
              placeholder="Альбом, артист или бренд..."
              className="w-full rounded-xl border border-zinc-200 bg-white text-sm text-zinc-900 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-100 py-2.5 pr-4 pl-10  placeholder-zinc-500 focus:border-amber-500 focus:outline-none sm:w-64"
            />
          </div>

          {/* Сортировка */}
          <div className="relative flex items-center">
            <ArrowUpDown className="pointer-events-none absolute left-3.5 h-4 w-4 text-zinc-500" />
            <select
              value={filters.sortBy}
              onChange={(e) => updateFilters({ sortBy: e.target.value as SortOption })}
              className="w-full appearance-none rounded-xl border border-zinc-200 bg-white text-sm text-zinc-900 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-100 py-2.5 pr-8 pl-10   focus:border-amber-500 focus:outline-none sm:w-auto"
            >
              <option value="newest">По умолчанию</option>
              <option value="price_asc">Сначала дешевле</option>
              <option value="price_desc">Сначала дороже</option>
              <option value="year_desc">По году релиза (новые)</option>
            </select>
          </div>
        </div>
      </div>

      {/* Основной контент: сайдбар + сетка */}
      <div className="flex flex-col items-start gap-8 lg:flex-row">
        <FilterSidebar
          filters={filters}
          onChange={updateFilters}
          onReset={resetFilters}
          totalFound={filteredProducts.length}
        />

        <div className="w-full flex-1">
          {filteredProducts.length === 0 ? (
            <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-zinc-800 py-20 text-center">
              <p className="text-lg font-medium text-zinc-300">Ничего не найдено</p>
              <p className="mt-1 text-sm text-zinc-500">
                Попробуйте изменить параметры фильтрации или сбросить поиск
              </p>
              <button
                type="button"
                onClick={resetFilters}
                className="mt-4 rounded-xl bg-zinc-800 px-4 py-2 text-sm font-medium text-zinc-200 hover:bg-zinc-700"
              >
                Сбросить фильтры
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 xl:grid-cols-3">
              {filteredProducts.map((product) => (
                <ProductCard key={product.id} product={product} />
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}