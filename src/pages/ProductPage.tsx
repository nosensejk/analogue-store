import { useParams, Link } from "react-router-dom";
import {
  ArrowLeft,
  ShoppingBag,
  Check,
  Music,
  Sliders,
  Heart,
} from "lucide-react";
import { PRODUCTS } from "../data/products";
import { useCartStore } from "../store/useCartStore";
import { formatPrice } from "../utils/format";
import { cn } from "../utils/cn";
import { useWishlistStore } from "../store/useWishlistStore";

export function ProductPage() {
  const { slug } = useParams<{ slug: string }>();

  const addItem = useCartStore((state) => state.addItem);
  const items = useCartStore((state) => state.items);

  const product = PRODUCTS.find((p) => p.slug === slug);

  const toggleWishlist = useWishlistStore((state) => state.toggleItem);
  const isFavorite = useWishlistStore((state) =>
    product ? state.items.includes(product.id) : false,
  );

  if (!product) {
    return (
      <div className="mx-auto flex min-h-[60vh] max-w-7xl flex-col items-center justify-center px-4 text-center">
        <h1 className="text-2xl font-bold text-zinc-900 dark:text-zinc-100">
          Товар не найден
        </h1>
        <p className="mt-2 text-sm text-zinc-500 dark:text-zinc-400">
          Возможно, пластинка уже продана или ссылка устарела.
        </p>
        <Link
          to="/"
          className="mt-6 inline-flex items-center gap-2 rounded-xl bg-amber-500 px-5 py-2.5 text-sm font-semibold text-zinc-950 hover:bg-amber-400"
        >
          <ArrowLeft className="h-4 w-4" />
          Вернуться в каталог
        </Link>
      </div>
    );
  }

  const isInCart = items.some((item) => item.product.id === product.id);
  const isOutOfStock = product.stock <= 0;

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      {/* Кнопка "Назад" */}
      <Link
        to="/"
        className="mb-6 inline-flex items-center gap-2 text-sm font-medium text-zinc-500 transition-colors hover:text-amber-600 dark:text-zinc-400 dark:hover:text-amber-400"
      >
        <ArrowLeft className="h-4 w-4" />
        Назад в каталог
      </Link>

      {/* Двухколоночная сетка */}
      <div className="grid grid-cols-1 items-start gap-10 lg:grid-cols-2">
        {/* Левая колонка: обложка */}
        <div className="relative overflow-hidden rounded-3xl border border-zinc-200 bg-white shadow-sm lg:sticky lg:top-24 dark:border-zinc-800 dark:bg-zinc-900">
          <img
            src={product.coverImage}
            alt={product.title}
            className="aspect-square w-full object-cover"
          />
          {product.oldPrice && (
            <span className="absolute top-4 left-4 rounded-lg bg-amber-500 px-3 py-1 text-xs font-bold text-zinc-950">
              СКИДКА
            </span>
          )}
        </div>

        {/* Правая колонка: информация */}
        <div className="flex flex-col justify-between">
          <div>
            {/* Категория и год */}
            <div className="flex items-center gap-3 text-xs font-semibold tracking-wider text-amber-600 uppercase dark:text-amber-400">
              <span>
                {product.vinylDetails?.genre ||
                  product.gearDetails?.type ||
                  product.category}
              </span>
              <span>•</span>
              <span>{product.releaseYear}</span>
            </div>

            {/* Заголовок и артист/бренд */}
            <h1 className="mt-2 text-3xl font-bold tracking-tight text-zinc-900 sm:text-4xl dark:text-zinc-100">
              {product.title}
            </h1>
            <p className="mt-1 text-lg text-zinc-500 dark:text-zinc-400">
              {product.artistOrBrand}
            </p>

            {/* Цена и остаток */}
            <div className="mt-6 flex items-baseline gap-4 border-y border-zinc-200 py-4 dark:border-zinc-800/80">
              <span className="text-3xl font-bold text-zinc-900 dark:text-zinc-100">
                {formatPrice(product.price)}
              </span>
              {product.oldPrice && (
                <span className="text-lg text-zinc-400 line-through dark:text-zinc-500">
                  {formatPrice(product.oldPrice)}
                </span>
              )}
              <span
                className={cn(
                  "ml-auto text-xs font-medium",
                  isOutOfStock
                    ? "text-rose-600 dark:text-rose-400"
                    : "text-emerald-600 dark:text-emerald-400",
                )}
              >
                {isOutOfStock
                  ? "Нет в наличии"
                  : `В наличии: ${product.stock} шт.`}
              </span>
            </div>

            {/* Описание */}
            <p className="mt-6 leading-relaxed text-zinc-600 dark:text-zinc-300">
              {product.description}
            </p>

            {/* Блок характеристик для ВИНИЛА */}
            {product.vinylDetails && (
              <div className="mt-8 space-y-6">
                <div className="grid grid-cols-2 gap-3 rounded-2xl border border-zinc-200 bg-white p-4 text-sm dark:border-zinc-800 dark:bg-zinc-900/50">
                  <div>
                    <span className="text-xs text-zinc-400 dark:text-zinc-500">
                      Лейбл
                    </span>
                    <p className="font-medium text-zinc-900 dark:text-zinc-200">
                      {product.vinylDetails.label}
                    </p>
                  </div>
                  <div>
                    <span className="text-xs text-zinc-400 dark:text-zinc-500">
                      Скорость
                    </span>
                    <p className="font-medium text-zinc-900 dark:text-zinc-200">
                      {product.vinylDetails.speed}
                    </p>
                  </div>
                  <div>
                    <span className="text-xs text-zinc-400 dark:text-zinc-500">
                      Состояние
                    </span>
                    <p className="font-medium text-zinc-900 dark:text-zinc-200">
                      {product.vinylDetails.condition}
                    </p>
                  </div>
                  <div>
                    <span className="text-xs text-zinc-400 dark:text-zinc-500">
                      Издание
                    </span>
                    <p className="font-medium text-zinc-900 dark:text-zinc-200">
                      {product.vinylDetails.color}
                    </p>
                  </div>
                </div>

                {/* Треклист */}
                {product.vinylDetails.tracklist.length > 0 && (
                  <div>
                    <h3 className="mb-3 flex items-center gap-2 text-sm font-semibold tracking-wider text-zinc-700 uppercase dark:text-zinc-300">
                      <Music className="h-4 w-4 text-amber-500 dark:text-amber-400" />
                      Треклист
                    </h3>
                    <div className="divide-y divide-zinc-200 rounded-2xl border border-zinc-200 bg-white dark:divide-zinc-800/80 dark:border-zinc-800 dark:bg-zinc-900/30">
                      {product.vinylDetails.tracklist.map((track) => (
                        <div
                          key={track.position}
                          className="flex items-center justify-between px-4 py-2.5 text-sm"
                        >
                          <div className="flex items-center gap-3">
                            <span className="w-6 font-mono text-xs text-zinc-400 dark:text-zinc-500">
                              {track.position}
                            </span>
                            <span className="text-zinc-800 dark:text-zinc-200">
                              {track.title}
                            </span>
                          </div>
                          <span className="font-mono text-xs text-zinc-400 dark:text-zinc-500">
                            {track.duration}
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            )}

            {/* Блок характеристик для АУДИОТЕХНИКИ */}
            {product.gearDetails && (
              <div className="mt-8">
                <h3 className="mb-3 flex items-center gap-2 text-sm font-semibold tracking-wider text-zinc-700 uppercase dark:text-zinc-300">
                  <Sliders className="h-4 w-4 text-amber-500 dark:text-amber-400" />
                  Технические характеристики
                </h3>
                <div className="divide-y divide-zinc-200 rounded-2xl border border-zinc-200 bg-white dark:divide-zinc-800/80 dark:border-zinc-800 dark:bg-zinc-900/50">
                  {Object.entries(product.gearDetails.specs).map(
                    ([key, value]) => (
                      <div
                        key={key}
                        className="flex justify-between px-4 py-3 text-sm"
                      >
                        <span className="text-zinc-500 dark:text-zinc-400">
                          {key}
                        </span>
                        <span className="font-medium text-zinc-900 dark:text-zinc-100">
                          {value}
                        </span>
                      </div>
                    ),
                  )}
                </div>
              </div>
            )}
          </div>

          {/* Кнопка добавления в корзину */}
          <div className="mt-8 flex gap-3 pt-4">
            <button
              type="button"
              disabled={isOutOfStock}
              onClick={() => addItem(product)}
              className={cn(
                "flex flex-1 items-center justify-center gap-2.5 rounded-2xl py-4 text-base font-bold transition-all active:scale-[0.99]",
                isOutOfStock
                  ? "cursor-not-allowed bg-zinc-200 text-zinc-400 dark:bg-zinc-800 dark:text-zinc-500"
                  : isInCart
                    ? "bg-emerald-500/15 text-emerald-600 hover:bg-emerald-500/25 dark:text-emerald-400"
                    : "bg-amber-500 text-zinc-950 hover:bg-amber-400",
              )}
            >
              {isInCart ? (
                <>
                  <Check className="h-5 w-5" />
                  Уже в корзине (добавить еще)
                </>
              ) : (
                <>
                  <ShoppingBag className="h-5 w-5" />
                  {isOutOfStock ? "Нет в наличии" : "Добавить в корзину"}
                </>
              )}
            </button>

            <button
              type="button"
              onClick={() => toggleWishlist(product.id)}
              aria-label={
                isFavorite ? "Удалить из избранного" : "Добавить в избранное"
              }
              className={cn(
                "flex w-14 shrink-0 items-center justify-center rounded-2xl border transition-all active:scale-95",
                isFavorite
                  ? "border-rose-500/30 bg-rose-500/10 text-rose-500"
                  : "border-zinc-200 bg-white text-zinc-500 hover:border-zinc-300 hover:text-rose-500 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-400 dark:hover:border-zinc-700",
              )}
            >
              <Heart className={cn("h-6 w-6", isFavorite && "fill-current")} />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
