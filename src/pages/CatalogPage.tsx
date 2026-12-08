import { useEffect, useMemo, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { Search, ArrowUpDown } from "lucide-react";
import { fetchFilteredProducts } from "../api/productsApi";
import { useDebounce } from "../hooks/useDebounce";
import type {
  CatalogFilters,
  Product,
  ProductCategory,
  SortOption,
  VinylGenre,
} from "../types";
import { FilterSidebar } from "../features/catalog/FilterSidebar";
import { ProductCard } from "../features/catalog/ProductCard";
import { ProductCardSkeleton } from "../features/catalog/ProductCardSkeleton";

const DEFAULT_MAX_PRICE = 700;

export function CatalogPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [products, setProducts] = useState<Product[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [searchInput, setSearchInput] = useState<string>(
    () => searchParams.get("q") || "",
  );

  const debouncedSearch = useDebounce<string>(searchInput, 400);

  const filters: CatalogFilters = useMemo(
    () => ({
      search: searchParams.get("q") || "",
      category:
        (searchParams.get("category") as ProductCategory | "all") || "all",
      genres:
        (searchParams
          .get("genres")
          ?.split(",")
          .filter(Boolean) as VinylGenre[]) || [],
      conditions: [],
      maxPrice: Number(searchParams.get("maxPrice")) || DEFAULT_MAX_PRICE,
      inStockOnly: searchParams.get("inStock") === "true",
      sortBy: (searchParams.get("sort") as SortOption) || "newest",
    }),
    [searchParams],
  );

  useEffect(() => {
    const currentQuery = searchParams.get("q") || "";
    if (debouncedSearch === currentQuery) return;

    const nextParams = new URLSearchParams(searchParams);
    if (debouncedSearch.trim()) {
      nextParams.set("q", debouncedSearch.trim());
    } else {
      nextParams.delete("q");
    }
    setSearchParams(nextParams);
  }, [debouncedSearch, searchParams, setSearchParams]);

  useEffect(() => {
    let isCancelled = false;

    const loadProducts = async () => {
      setIsLoading(true);
      try {
        const data = await fetchFilteredProducts(filters);
        if (!isCancelled) {
          setProducts(data);
        }
      } finally {
        if (!isCancelled) {
          setIsLoading(false);
        }
      }
    };

    loadProducts();

    return () => {
      isCancelled = true;
    };
  }, [filters]);

  const updateFilters = (patch: Partial<CatalogFilters>) => {
    const next = { ...filters, ...patch };
    const params = new URLSearchParams();

    if (next.search) params.set("q", next.search);
    if (next.category !== "all") params.set("category", next.category);
    if (next.genres.length > 0) params.set("genres", next.genres.join(","));
    if (next.maxPrice !== DEFAULT_MAX_PRICE)
      params.set("maxPrice", String(next.maxPrice));
    if (next.inStockOnly) params.set("inStock", "true");
    if (next.sortBy !== "newest") params.set("sort", next.sortBy);

    setSearchParams(params);
  };

  const resetFilters = () => {
    setSearchInput("");
    setSearchParams(new URLSearchParams());
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      <div className="mb-8 flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-zinc-900 sm:text-3xl dark:text-zinc-100">
            Каталог пластинок и аудио
          </h1>
          <p className="mt-1 text-sm text-zinc-500 dark:text-zinc-400">
            Оригинальные прессы, переиздания 180g и проверенная аналоговая
            техника
          </p>
        </div>

        <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
          <div className="relative">
            <Search className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-zinc-400 dark:text-zinc-500" />
            <input
              type="text"
              value={searchInput}
              onChange={(e) => setSearchInput(e.target.value)}
              placeholder="Альбом, артист или бренд..."
              className="w-full rounded-xl border border-zinc-200 bg-white py-2.5 pr-4 pl-10 text-sm text-zinc-900 placeholder-zinc-400 focus:border-amber-500 focus:outline-none sm:w-64 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-100 dark:placeholder-zinc-500"
            />
          </div>

          <div className="relative flex items-center">
            <ArrowUpDown className="pointer-events-none absolute left-3.5 h-4 w-4 text-zinc-400 dark:text-zinc-500" />
            <select
              value={filters.sortBy}
              onChange={(e) =>
                updateFilters({ sortBy: e.target.value as SortOption })
              }
              className="w-full appearance-none rounded-xl border border-zinc-200 bg-white py-2.5 pr-8 pl-10 text-sm text-zinc-900 focus:border-amber-500 focus:outline-none sm:w-auto dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-100"
            >
              <option value="newest">По умолчанию</option>
              <option value="price_asc">Сначала дешевле</option>
              <option value="price_desc">Сначала дороже</option>
              <option value="year_desc">По году релиза (новые)</option>
            </select>
          </div>
        </div>
      </div>

      <div className="flex flex-col items-start gap-8 lg:flex-row">
        <FilterSidebar
          filters={filters}
          onChange={updateFilters}
          onReset={resetFilters}
          totalFound={products.length}
        />

        <div className="w-full flex-1">
          {isLoading ? (
            <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 xl:grid-cols-3">
              {Array.from({ length: 6 }).map((_, index) => (
                <ProductCardSkeleton key={index} />
              ))}
            </div>
          ) : products.length === 0 ? (
            <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-zinc-300 py-20 text-center dark:border-zinc-800">
              <p className="text-lg font-medium text-zinc-700 dark:text-zinc-300">
                Ничего не найдено
              </p>
              <p className="mt-1 text-sm text-zinc-500">
                Попробуйте изменить параметры фильтрации или сбросить поиск
              </p>
              <button
                type="button"
                onClick={resetFilters}
                className="mt-4 rounded-xl bg-zinc-200 px-4 py-2 text-sm font-medium text-zinc-800 hover:bg-zinc-300 dark:bg-zinc-800 dark:text-zinc-200 dark:hover:bg-zinc-700"
              >
                Сбросить фильтры
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 xl:grid-cols-3">
              {products.map((product) => (
                <ProductCard key={product.id} product={product} />
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
