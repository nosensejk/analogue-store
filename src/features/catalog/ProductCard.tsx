import { ShoppingBag, Disc3, Check, Heart } from "lucide-react";
import { Link } from "react-router-dom";
import type { Product } from "../../types";
import { useCartStore } from "../../store/useCartStore";
import { formatPrice } from "../../utils/format";
import { cn } from "../../utils/cn";
import { useWishlistStore } from "../../store/useWishlistStore";

interface ProductCardProps {
  product: Product;
}

export function ProductCard({ product }: ProductCardProps) {
  const addItem = useCartStore((state) => state.addItem);
  const items = useCartStore((state) => state.items);

  const isInCart = items.some((item) => item.product.id === product.id);
  const isOutOfStock = product.stock <= 0;
  const isVinyl = product.category === "vinyl";

  const toggleWishlist = useWishlistStore((state) => state.toggleItem);
  const isFavorite = useWishlistStore((state) =>
    state.items.includes(product.id),
  );

  return (
    <div className="group flex flex-col justify-between rounded-2xl border border-zinc-200 bg-white hover:border-zinc-300 hover:shadow-md p-4 transition-all duration-300 dark:border-zinc-800 dark:bg-zinc-900/60 dark:hover:border-zinc-700 dark:hover:bg-zinc-900">
      <div>
        {/* Обложка + анимация выезжающего винила */}
        <Link to={`/product/${product.slug}`} className="relative mb-4 block">
          <div className="relative aspect-square w-full overflow-visible">
            {/* Выезжающий виниловый диск (только для пластинок) */}
            {isVinyl && (
              <div
                className={cn(
                  "pointer-events-none absolute top-1/2 right-2 h-[88%] w-[88%] -translate-y-1/2 rounded-full border border-zinc-700 bg-zinc-950 shadow-2xl transition-transform duration-500 ease-out",
                  "group-hover:translate-x-5 group-hover:rotate-45",
                )}
              >
                {/* Дорожки и центральное яблоко пластинки */}
                <div className="absolute inset-3 rounded-full border border-zinc-800/80" />
                <div className="absolute inset-6 rounded-full border border-zinc-800/60" />
                <div className="absolute top-1/2 left-1/2 flex h-1/3 w-1/3 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full bg-amber-500">
                  <div className="h-2 w-2 rounded-full bg-zinc-950" />
                </div>
              </div>
            )}

            {/* Основное изображение */}
            <div className="relative z-10 h-full w-full overflow-hidden rounded-xl bg-zinc-800 shadow-lg">
              <img
                src={product.coverImage}
                alt={product.title}
                loading="lazy"
                className={cn(
                  "h-full w-full object-cover transition-transform duration-500 group-hover:scale-105",
                  isOutOfStock && "opacity-50 grayscale",
                )}
              />

              {/* Бейджи статуса */}
              <div className="absolute top-2.5 left-2.5 flex flex-wrap gap-1.5">
                {product.oldPrice && !isOutOfStock && (
                  <span className="rounded-md bg-amber-500 px-2 py-0.5 text-xs font-semibold text-zinc-950">
                    SALE
                  </span>
                )}
                {isOutOfStock && (
                  <span className="rounded-md bg-zinc-950/90 px-2 py-0.5 text-xs font-medium text-zinc-400">
                    Нет в наличии
                  </span>
                )}
              </div>
              <button
                type="button"
                onClick={(e) => {
                  e.preventDefault();
                  toggleWishlist(product.id);
                }}
                aria-label={
                  isFavorite ? "Удалить из избранного" : "Добавить в избранное"
                }
                className={cn(
                  "absolute top-2.5 right-2.5 z-20 flex h-8 w-8 items-center justify-center rounded-full backdrop-blur-md transition-all active:scale-90 cursor-pointer",
                  isFavorite
                    ? "bg-rose-500 text-white shadow-md"
                    : "bg-zinc-950/60 text-zinc-200 hover:bg-zinc-950/80",
                )}
              >
                <Heart
                  className={cn("h-4 w-4", isFavorite && "fill-current")}
                />
              </button>
            </div>
          </div>
        </Link>

        {/* Метаданные: жанр / категория и год */}
        <div className="mb-1.5 flex items-center justify-between text-xs text-zinc-400">
          <span className="flex items-center gap-1 font-medium text-amber-400/90">
            {isVinyl && <Disc3 className="h-3.5 w-3.5" />}
            {product.vinylDetails?.genre ||
              product.gearDetails?.type ||
              product.category}
          </span>
          <span>{product.releaseYear}</span>
        </div>

        {/* Название и исполнитель/бренд */}
        <Link to={`/product/${product.slug}`} className="block">
          <h3 className="line-clamp-1 text-base font-semibold text-zinc-900 group-hover:text-amber-600 dark:text-zinc-100 dark:group-hover:text-amber-400 transition-colors ">
            {product.title}
          </h3>
          <p className="mt-0.5 text-sm text-zinc-500 dark:text-zinc-400">
            {product.artistOrBrand}
          </p>
        </Link>
      </div>

      {/* Нижний блок: цена и кнопка в корзину */}
      <div className="mt-4 flex items-center justify-between border-t border-zinc-100 dark:border-zinc-800/80 pt-3">
        <div className="flex items-baseline gap-2">
          <span className="text-lg font-bold text-zinc-900 dark:text-zinc-100">
            {formatPrice(product.price)}
          </span>
          {product.oldPrice && (
            <span className="text-xs text-zinc-500 line-through">
              {formatPrice(product.oldPrice)}
            </span>
          )}
        </div>

        <button
          type="button"
          disabled={isOutOfStock}
          onClick={() => addItem(product)}
          className={cn(
            "flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-semibold transition-all active:scale-95",
            isOutOfStock
              ? "cursor-not-allowed bg-zinc-800 text-zinc-500"
              : isInCart
                ? "bg-emerald-500/15 text-emerald-400 hover:bg-emerald-500/25"
                : "bg-amber-500 text-zinc-950 hover:bg-amber-400",
          )}
        >
          {isInCart ? (
            <>
              <Check className="h-3.5 w-3.5" />В корзине
            </>
          ) : (
            <>
              <ShoppingBag className="h-3.5 w-3.5" />
              Купить
            </>
          )}
        </button>
      </div>
    </div>
  );
}
