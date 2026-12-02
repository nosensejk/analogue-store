import { useState } from 'react';
import { X, Plus, Minus, Trash2, ShoppingBag, Tag, ArrowRight } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useCartStore } from '../../store/useCartStore';
import { formatPrice } from '../../utils/format';

export function CartDrawer() {
  const navigate = useNavigate();
  const {
    items,
    isOpen,
    closeCart,
    updateQuantity,
    removeItem,
    promoCode,
    discountPercent,
    applyPromoCode,
    getSubtotal,
    getTotalPrice,
  } = useCartStore();

  const [promoInput, setPromoInput] = useState('');
  const [promoFeedback, setPromoFeedback] = useState<{ success: boolean; message: string } | null>(
    null
  );

  if (!isOpen) return null;

  const subtotal = getSubtotal();
  const total = getTotalPrice();

  const handleApplyPromo = (e: React.FormEvent) => {
    e.preventDefault();
    if (!promoInput.trim()) return;
    const res = applyPromoCode(promoInput);
    setPromoFeedback(res);
    if (res.success) setPromoInput('');
  };

  const handleCheckout = () => {
    closeCart();
    navigate('/checkout');
  };

  return (
    <div className="fixed inset-0 z-50 flex justify-end">
      {/* Затемненный фон */}
      <div
        onClick={closeCart}
        className="fixed inset-0 bg-black/50 backdrop-blur-xs transition-opacity dark:bg-black/70"
      />

      {/* Выезжающая панель */}
      <div className="relative z-10 flex h-full w-full max-w-md flex-col border-l border-zinc-200 bg-white text-zinc-900 shadow-2xl transition-colors dark:border-zinc-800 dark:bg-zinc-950 dark:text-zinc-100">
        {/* Шапка */}
        <div className="flex items-center justify-between border-b border-zinc-200 px-6 py-4 dark:border-zinc-800">
          <div className="flex items-center gap-2.5">
            <ShoppingBag className="h-5 w-5 text-amber-500 dark:text-amber-400" />
            <h2 className="text-lg font-semibold">Корзина</h2>
          </div>
          <button
            type="button"
            onClick={closeCart}
            className="rounded-lg p-1.5 text-zinc-500 transition-colors hover:bg-zinc-100 hover:text-zinc-900 dark:text-zinc-400 dark:hover:bg-zinc-900 dark:hover:text-zinc-100"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Список товаров */}
        <div className="flex-1 overflow-y-auto px-6 py-4">
          {items.length === 0 ? (
            <div className="flex h-full flex-col items-center justify-center text-center">
              <div className="mb-3 rounded-full bg-zinc-100 p-4 text-zinc-400 dark:bg-zinc-900 dark:text-zinc-500">
                <ShoppingBag className="h-8 w-8" />
              </div>
              <p className="text-base font-medium text-zinc-700 dark:text-zinc-300">
                Корзина пока пуста
              </p>
              <p className="mt-1 text-sm text-zinc-500">
                Добавьте пару пластинок или проигрыватель из каталога
              </p>
            </div>
          ) : (
            <ul className="space-y-4">
              {items.map(({ product, quantity }) => (
                <li
                  key={product.id}
                  className="flex gap-4 rounded-xl border border-zinc-200 bg-zinc-50/80 p-3 dark:border-zinc-800/80 dark:bg-zinc-900/40"
                >
                  <img
                    src={product.coverImage}
                    alt={product.title}
                    className="h-20 w-20 shrink-0 rounded-lg object-cover"
                  />
                  <div className="flex flex-1 flex-col justify-between">
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <h3 className="line-clamp-1 text-sm font-semibold text-zinc-900 dark:text-zinc-100">
                          {product.title}
                        </h3>
                        <p className="text-xs text-zinc-500 dark:text-zinc-400">
                          {product.artistOrBrand}
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => removeItem(product.id)}
                        className="text-zinc-400 transition-colors hover:text-rose-500 dark:text-zinc-500 dark:hover:text-rose-400"
                        title="Удалить"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>

                    <div className="mt-3 flex items-center justify-between">
                      {/* Счетчик количества */}
                      <div className="flex items-center rounded-lg border border-zinc-200 bg-white dark:border-zinc-800 dark:bg-zinc-950">
                        <button
                          type="button"
                          onClick={() => updateQuantity(product.id, quantity - 1)}
                          className="p-1.5 text-zinc-500 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-zinc-100"
                        >
                          <Minus className="h-3.5 w-3.5" />
                        </button>
                        <span className="px-2.5 text-xs font-semibold">{quantity}</span>
                        <button
                          type="button"
                          disabled={quantity >= product.stock}
                          onClick={() => updateQuantity(product.id, quantity + 1)}
                          className="p-1.5 text-zinc-500 hover:text-zinc-900 disabled:opacity-30 dark:text-zinc-400 dark:hover:text-zinc-100"
                        >
                          <Plus className="h-3.5 w-3.5" />
                        </button>
                      </div>

                      <span className="text-sm font-bold text-zinc-900 dark:text-zinc-100">
                        {formatPrice(product.price * quantity)}
                      </span>
                    </div>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>

        {/* Подвал корзины: промокод и итог */}
        {items.length > 0 && (
          <div className="border-t border-zinc-200 bg-zinc-50 p-6 dark:border-zinc-800 dark:bg-zinc-900/60">
            {/* Промокод */}
            <form onSubmit={handleApplyPromo} className="mb-4">
              <div className="flex gap-2">
                <div className="relative flex-1">
                  <Tag className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-zinc-400 dark:text-zinc-500" />
                  <input
                    type="text"
                    value={promoInput}
                    onChange={(e) => setPromoInput(e.target.value)}
                    placeholder="Промокод (VINYL15)"
                    className="w-full rounded-xl border border-zinc-200 bg-white py-2 pr-3 pl-9 text-xs text-zinc-900 placeholder-zinc-400 focus:border-amber-500 focus:outline-none dark:border-zinc-800 dark:bg-zinc-950 dark:text-zinc-100 dark:placeholder-zinc-500"
                  />
                </div>
                <button
                  type="submit"
                  className="rounded-xl border border-zinc-200 bg-white px-3.5 py-2 text-xs font-semibold text-zinc-700 transition-colors hover:bg-zinc-100 dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-200 dark:hover:bg-zinc-700"
                >
                  Применить
                </button>
              </div>
              {promoFeedback && (
                <p
                  className={`mt-1.5 text-xs ${
                    promoFeedback.success
                      ? 'text-emerald-600 dark:text-emerald-400'
                      : 'text-rose-600 dark:text-rose-400'
                  }`}
                >
                  {promoFeedback.message}
                </p>
              )}
            </form>

            {/* Расчет стоимости */}
            <div className="space-y-1.5 text-sm">
              <div className="flex justify-between text-zinc-500 dark:text-zinc-400">
                <span>Подытог</span>
                <span>{formatPrice(subtotal)}</span>
              </div>
              {promoCode && (
                <div className="flex justify-between text-emerald-600 dark:text-emerald-400">
                  <span>
                    Скидка ({promoCode} -{discountPercent}%)
                  </span>
                  <span>-{formatPrice(subtotal - total)}</span>
                </div>
              )}
              <div className="flex justify-between border-t border-zinc-200 pt-2.5 text-base font-bold text-zinc-900 dark:border-zinc-800 dark:text-zinc-100">
                <span>Итого</span>
                <span>{formatPrice(total)}</span>
              </div>
            </div>

            <button
              type="button"
              onClick={handleCheckout}
              className="mt-4 flex w-full items-center justify-center gap-2 rounded-xl bg-amber-500 py-3 text-sm font-bold text-zinc-950 transition-colors hover:bg-amber-400"
            >
              Оформить заказ
              <ArrowRight className="h-4 w-4" />
            </button>
          </div>
        )}
      </div>
    </div>
  );
}