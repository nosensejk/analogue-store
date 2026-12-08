import { Link } from "react-router-dom";
import { Disc3, ShoppingBag, Sun, Moon, Package, Heart } from "lucide-react";
import { useCartStore } from "../store/useCartStore";
import { useThemeStore } from "../store/useThemeStore";
import { useOrdersStore } from "../store/useOrdersStore";
import { useWishlistStore } from "../store/useWishlistStore";

export function Navbar() {
  const openCart = useCartStore((state) => state.openCart);
  const totalItems = useCartStore((state) => state.getTotalItems());
  const { theme, toggleTheme } = useThemeStore();
  const ordersCount = useOrdersStore((state) => state.orders.length);
  const wishlistCount = useWishlistStore((state) => state.items.length);

  return (
    <header className="sticky top-0 z-40 border-b border-zinc-200 bg-white/80 backdrop-blur-md transition-colors dark:border-zinc-800/80 dark:bg-zinc-950/80">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
        <Link
          to="/"
          className="flex items-center gap-2.5 text-zinc-900 transition-opacity hover:opacity-90 dark:text-zinc-100"
        >
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-amber-500 text-zinc-950">
            <Disc3 className="h-5 w-5" />
          </div>
          <span className="text-lg font-bold tracking-wider uppercase">
            Analogue<span className="text-amber-500">//</span>Store
          </span>
        </Link>

        <div className="flex items-center gap-3 sm:gap-5">
          <Link
            to="/"
            className="hidden text-sm font-medium text-zinc-600 transition-colors hover:text-amber-600 sm:block dark:text-zinc-300 dark:hover:text-amber-400"
          >
            Каталог
          </Link>
          <Link
            to="/orders"
            className="flex items-center gap-1.5 text-sm font-medium text-zinc-600 transition-colors hover:text-amber-600 dark:text-zinc-300 dark:hover:text-amber-400"
          >
            <Package className="h-4 w-4 sm:hidden" />
            <span className="hidden sm:inline">Заказы</span>
            {ordersCount > 0 && (
              <span className="rounded-full bg-zinc-200 px-1.5 py-0.5 text-xs font-semibold text-zinc-800 dark:bg-zinc-800 dark:text-zinc-200">
                {ordersCount}
              </span>
            )}
          </Link>
          <Link
            to="/wishlist"
            className="flex items-center gap-1.5 text-sm font-medium text-zinc-600 transition-colors hover:text-amber-600 dark:text-zinc-300 dark:hover:text-amber-400"
          >
            <Heart className="h-4 w-4 sm:hidden" />
            <span className="hidden sm:inline">Избранное</span>
            {wishlistCount > 0 && (
              <span className="rounded-full bg-rose-500/15 px-1.5 py-0.5 text-xs font-semibold text-rose-600 dark:text-rose-400">
                {wishlistCount}
              </span>
            )}
          </Link>

          {/* Кнопка смены темы */}
          <button
            type="button"
            onClick={toggleTheme}
            aria-label="Переключить тему"
            className="flex h-9 w-9 items-center justify-center rounded-xl border border-zinc-200 bg-zinc-100 text-zinc-700 transition-colors hover:bg-zinc-200 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-300 dark:hover:bg-zinc-800"
          >
            {theme === "dark" ? (
              <Sun className="h-4 w-4 text-amber-400" />
            ) : (
              <Moon className="h-4 w-4" />
            )}
          </button>

          {/* Кнопка корзины */}
          <button
            type="button"
            onClick={openCart}
            className="relative flex items-center gap-2 rounded-xl border border-zinc-200 bg-zinc-100 px-3.5 py-2 text-sm font-medium text-zinc-900 transition-colors hover:bg-zinc-200 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-100 dark:hover:border-zinc-700 dark:hover:bg-zinc-800"
          >
            <ShoppingBag className="h-4 w-4 text-amber-500 dark:text-amber-400" />
            <span>Корзина</span>

            {totalItems > 0 && (
              <span className="flex h-5 min-w-5 items-center justify-center rounded-full bg-amber-500 px-1.5 text-xs font-bold text-zinc-950">
                {totalItems}
              </span>
            )}
          </button>
        </div>
      </div>
    </header>
  );
}
