import { Link } from 'react-router-dom';
import { Heart, ArrowRight, Trash2 } from 'lucide-react';
import { PRODUCTS } from '../data/products';
import { useWishlistStore } from '../store/useWishlistStore';
import { ProductCard } from '../features/catalog/ProductCard';

export function WishlistPage() {
  const { items, clearWishlist } = useWishlistStore();

  const favoriteProducts = PRODUCTS.filter((product) => items.includes(product.id));

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      <div className="mb-8 flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-zinc-900 sm:text-3xl dark:text-zinc-100">
            Избранное
          </h1>
          <p className="mt-1 text-sm text-zinc-500 dark:text-zinc-400">
            Пластинки и техника, которые вы отложили на потом
          </p>
        </div>

        {favoriteProducts.length > 0 && (
          <button
            type="button"
            onClick={clearWishlist}
            className="inline-flex items-center gap-2 self-start rounded-xl border border-zinc-200 bg-white px-4 py-2 text-xs font-semibold text-zinc-600 transition-colors hover:border-rose-500/50 hover:text-rose-500 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-400 dark:hover:text-rose-400"
          >
            <Trash2 className="h-4 w-4" />
            Очистить список
          </button>
        )}
      </div>

      {favoriteProducts.length === 0 ? (
        <div className="flex flex-col items-center justify-center rounded-3xl border border-dashed border-zinc-300 py-20 text-center dark:border-zinc-800">
          <div className="mb-4 rounded-full bg-zinc-100 p-4 text-zinc-400 dark:bg-zinc-900 dark:text-zinc-500">
            <Heart className="h-9 w-9" />
          </div>
          <h2 className="text-lg font-semibold text-zinc-900 dark:text-zinc-100">
            В избранном пока пусто
          </h2>
          <p className="mt-1 max-w-sm text-sm text-zinc-500 dark:text-zinc-400">
            Нажмите на сердечко на любой карточке товара, чтобы сохранить его здесь.
          </p>
          <Link
            to="/"
            className="mt-6 inline-flex items-center gap-2 rounded-xl bg-amber-500 px-5 py-2.5 text-sm font-bold text-zinc-950 transition-colors hover:bg-amber-400"
          >
            Перейти в каталог
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {favoriteProducts.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      )}
    </div>
  );
}