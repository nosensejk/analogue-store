import { RotateCcw } from "lucide-react";
import type { CatalogFilters, ProductCategory, VinylGenre } from "../../types";
import { formatPrice } from "../../utils/format";
import { cn } from "../../utils/cn";

interface FilterSidebarProps {
  filters: CatalogFilters;
  onChange: (next: Partial<CatalogFilters>) => void;
  onReset: () => void;
  totalFound: number;
}

const CATEGORIES: { value: ProductCategory | "all"; label: string }[] = [
  { value: "all", label: "Весь каталог" },
  { value: "vinyl", label: "Виниловые пластинки" },
  { value: "turntables", label: "Проигрыватели" },
  { value: "headphones", label: "Наушники" },
  { value: "accessories", label: "Аксессуары и уход" },
];

const GENRES: VinylGenre[] = [
  "Jazz",
  "Rock",
  "Electronic",
  "Hip-Hop",
  "Soul / Funk",
  "Ambient",
];

export function FilterSidebar({
  filters,
  onChange,
  onReset,
  totalFound,
}: FilterSidebarProps) {
  const showVinylFilters =
    filters.category === "all" || filters.category === "vinyl";

  const toggleGenre = (genre: VinylGenre) => {
    const exists = filters.genres.includes(genre);
    const nextGenres = exists
      ? filters.genres.filter((g) => g !== genre)
      : [...filters.genres, genre];
    onChange({ genres: nextGenres });
  };

  return (
    <aside className="w-full shrink-0 space-y-6 rounded-2xl border border-zinc-200 bg-white dark:border-zinc-800 dark:bg-zinc-900/50 p-5 lg:w-72">
      {/* Заголовок и сброс */}
      <div className="flex items-center justify-between border-b border-zinc-200 dark:border-zinc-800 pb-4">
        <div>
          <h2 className="text-sm font-semibold tracking-wider text-zinc-900 dark:text-zinc-100 uppercase">
            Фильтры
          </h2>
          <p className="mt-0.5 text-xs text-zinc-400">Найдено: {totalFound}</p>
        </div>
        <button
          type="button"
          onClick={onReset}
          className="flex items-center gap-1 text-xs text-zinc-400 transition-colors hover:text-amber-400"
        >
          <RotateCcw className="h-3.5 w-3.5" />
          Сбросить
        </button>
      </div>

      {/* Категории */}
      <div>
        <h3 className="mb-3 text-xs font-semibold tracking-wider text-zinc-400 uppercase">
          Категория
        </h3>
        <div className="space-y-1.5">
          {CATEGORIES.map((cat) => (
            <button
              key={cat.value}
              type="button"
              onClick={() =>
                onChange({
                  category: cat.value,
                  genres:
                    cat.value !== "vinyl" && cat.value !== "all"
                      ? []
                      : filters.genres,
                })
              }
              className={cn(
                "flex w-full items-center justify-between rounded-lg px-3 py-2 text-left text-sm transition-colors",
                filters.category === cat.value
                  ? "bg-amber-500/15 font-medium text-amber-400"
                  : "text-zinc-600 hover:bg-zinc-100 dark:text-zinc-300 dark:hover:bg-zinc-800/70",
              )}
            >
              <span>{cat.label}</span>
            </button>
          ))}
        </div>
      </div>

      {/* Жанры (только для винила) */}
      {showVinylFilters && (
        <div className="border-t border-zinc-800 pt-5">
          <h3 className="mb-3 text-xs font-semibold tracking-wider text-zinc-400 uppercase">
            Жанр пластинки
          </h3>
          <div className="flex flex-wrap gap-2">
            {GENRES.map((genre) => {
              const active = filters.genres.includes(genre);
              return (
                <button
                  key={genre}
                  type="button"
                  onClick={() => toggleGenre(genre)}
                  className={cn(
                    "rounded-lg border px-2.5 py-1.5 text-xs font-medium transition-all",
                    active
                      ? "border-amber-500 bg-amber-500 text-zinc-950"
                      : "border-zinc-200 bg-zinc-50 text-zinc-700 hover:border-zinc-300 dark:border-zinc-800 dark:bg-zinc-950/60 dark:text-zinc-300",
                  )}
                >
                  {genre}
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* Максимальная цена */}
      <div className="border-t border-zinc-800 pt-5">
        <div className="mb-2 flex items-center justify-between">
          <h3 className="text-xs font-semibold tracking-wider text-zinc-400 uppercase">
            Цена до
          </h3>
          <span className="text-sm font-semibold text-amber-400">
            {formatPrice(filters.maxPrice)}
          </span>
        </div>
        <input
          type="range"
          min={20}
          max={700}
          step={10}
          value={filters.maxPrice}
          onChange={(e) => onChange({ maxPrice: Number(e.target.value) })}
          className="h-1.5 w-full cursor-pointer appearance-none rounded-lg bg-zinc-800 accent-amber-500"
        />
        <div className="mt-1 flex justify-between text-[11px] text-zinc-500">
          <span>$20</span>
          <span>$700</span>
        </div>
      </div>

      {/* Только в наличии */}
      <div className="border-t border-zinc-800 pt-5">
        <label className="flex cursor-pointer items-center gap-3">
          <input
            type="checkbox"
            checked={filters.inStockOnly}
            onChange={(e) => onChange({ inStockOnly: e.target.checked })}
            className="h-4 w-4 rounded border-zinc-700 bg-zinc-950 accent-amber-500"
          />
          <span className="text-sm text-zinc-300">Только в наличии</span>
        </label>
      </div>
    </aside>
  );
}
