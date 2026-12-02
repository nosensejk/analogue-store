import { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Package,
  Search,
  Clock,
  Box,
  Truck,
  CheckCircle2,
  ArrowRight,
  FastForward,
} from 'lucide-react';
import { useOrdersStore } from '../store/useOrdersStore';
import type { OrderStatus } from '../types';
import { formatPrice } from '../utils/format';
import { cn } from '../utils/cn';

const STEPS: { status: OrderStatus; label: string; icon: typeof Clock }[] = [
  { status: 'processing', label: 'В обработке', icon: Clock },
  { status: 'packed', label: 'Бережно упакован', icon: Box },
  { status: 'shipped', label: 'Передан в доставку', icon: Truck },
  { status: 'delivered', label: 'Доставлен', icon: CheckCircle2 },
];

export function OrdersPage() {
  const { orders, advanceOrderStatus } = useOrdersStore();
  const [searchQuery, setSearchQuery] = useState('');

  const filteredOrders = orders.filter((order) =>
    order.id.toLowerCase().includes(searchQuery.trim().toLowerCase())
  );

  const formatDate = (isoString: string) => {
    return new Intl.DateTimeFormat('ru-RU', {
      day: 'numeric',
      month: 'long',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    }).format(new Date(isoString));
  };

  return (
    <div className="mx-auto max-w-5xl px-4 py-8 sm:px-6 lg:px-8">
      {/* Шапка страницы и поиск */}
      <div className="mb-8 flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-zinc-900 sm:text-3xl dark:text-zinc-100">
            Мои заказы
          </h1>
          <p className="mt-1 text-sm text-zinc-500 dark:text-zinc-400">
            Отслеживайте статус сборки и доставки ваших пластинок
          </p>
        </div>

        {orders.length > 0 && (
          <div className="relative">
            <Search className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-zinc-400 dark:text-zinc-500" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Номер заказа (AN-...)"
              className="w-full rounded-xl border border-zinc-200 bg-white py-2.5 pr-4 pl-10 text-sm text-zinc-900 placeholder-zinc-400 focus:border-amber-500 focus:outline-none sm:w-64 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-100 dark:placeholder-zinc-500"
            />
          </div>
        )}
      </div>

      {/* Пустое состояние */}
      {orders.length === 0 ? (
        <div className="flex flex-col items-center justify-center rounded-3xl border border-dashed border-zinc-300 py-20 text-center dark:border-zinc-800">
          <div className="mb-4 rounded-full bg-zinc-100 p-4 text-zinc-400 dark:bg-zinc-900 dark:text-zinc-500">
            <Package className="h-9 w-9" />
          </div>
          <h2 className="text-lg font-semibold text-zinc-900 dark:text-zinc-100">
            У вас пока нет оформленных заказов
          </h2>
          <p className="mt-1 max-w-sm text-sm text-zinc-500 dark:text-zinc-400">
            Выберите понравившиеся пластинки в каталоге и оформите первый заказ — он сразу появится
            здесь.
          </p>
          <Link
            to="/"
            className="mt-6 inline-flex items-center gap-2 rounded-xl bg-amber-500 px-5 py-2.5 text-sm font-bold text-zinc-950 transition-colors hover:bg-amber-400"
          >
            Перейти в каталог
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      ) : filteredOrders.length === 0 ? (
        <div className="rounded-2xl border border-zinc-200 bg-white py-12 text-center dark:border-zinc-800 dark:bg-zinc-900/50">
          <p className="text-sm text-zinc-500 dark:text-zinc-400">
            Заказ с номером «{searchQuery}» не найден.
          </p>
        </div>
      ) : (
        /* Список карточек заказов */
        <div className="space-y-6">
          {filteredOrders.map((order) => {
            const currentStepIndex = STEPS.findIndex((s) => s.status === order.status);
            const isDelivered = order.status === 'delivered';

            return (
              <div
                key={order.id}
                className="overflow-hidden rounded-2xl border border-zinc-200 bg-white shadow-xs dark:border-zinc-800 dark:bg-zinc-900/50"
              >
                {/* Верхняя панель заказа */}
                <div className="flex flex-wrap items-center justify-between gap-4 border-b border-zinc-200 bg-zinc-50/70 px-6 py-4 dark:border-zinc-800 dark:bg-zinc-900">
                  <div className="flex flex-wrap items-center gap-x-6 gap-y-2">
                    <div>
                      <span className="text-xs text-zinc-400 dark:text-zinc-500">Заказ</span>
                      <p className="font-mono text-base font-bold text-zinc-900 dark:text-zinc-100">
                        {order.id}
                      </p>
                    </div>
                    <div>
                      <span className="text-xs text-zinc-400 dark:text-zinc-500">Дата оформления</span>
                      <p className="text-sm font-medium text-zinc-700 dark:text-zinc-300">
                        {formatDate(order.createdAt)}
                      </p>
                    </div>
                    <div>
                      <span className="text-xs text-zinc-400 dark:text-zinc-500">Итого</span>
                      <p className="text-sm font-bold text-amber-600 dark:text-amber-400">
                        {formatPrice(order.total)}
                      </p>
                    </div>
                  </div>

                  {/* Кнопка демо-переключения статуса */}
                  {!isDelivered && (
                    <button
                      type="button"
                      onClick={() => advanceOrderStatus(order.id)}
                      className="inline-flex items-center gap-1.5 rounded-lg border border-zinc-200 bg-white px-3 py-1.5 text-xs font-medium text-zinc-600 transition-colors hover:border-amber-500 hover:text-amber-600 dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-300 dark:hover:border-amber-500 dark:hover:text-amber-400"
                      title="Симулировать продвижение заказа"
                    >
                      <FastForward className="h-3.5 w-3.5" />
                      Следующий этап (демо)
                    </button>
                  )}
                </div>

                {/* Прогресс-бар статуса доставки */}
                <div className="border-b border-zinc-200 px-6 py-6 dark:border-zinc-800">
                  <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
                    {STEPS.map((step, idx) => {
                      const Icon = step.icon;
                      const isCompleted = idx <= currentStepIndex;
                      const isCurrent = idx === currentStepIndex;

                      // Меняем подпись 3-го шага для самовывоза
                      const stepLabel =
                        step.status === 'shipped' && order.customer.deliveryMethod === 'pickup'
                          ? 'Готов к выдаче'
                          : step.label;

                      return (
                        <div key={step.status} className="flex items-center gap-3">
                          <div
                            className={cn(
                              'flex h-9 w-9 shrink-0 items-center justify-center rounded-full border transition-colors',
                              isCompleted
                                ? 'border-amber-500 bg-amber-500 text-zinc-950'
                                : 'border-zinc-200 bg-zinc-100 text-zinc-400 dark:border-zinc-800 dark:bg-zinc-950 dark:text-zinc-600'
                            )}
                          >
                            <Icon className="h-4 w-4" />
                          </div>
                          <div>
                            <p
                              className={cn(
                                'text-xs font-semibold',
                                isCurrent
                                  ? 'text-amber-600 dark:text-amber-400'
                                  : isCompleted
                                    ? 'text-zinc-900 dark:text-zinc-100'
                                    : 'text-zinc-400 dark:text-zinc-500'
                              )}
                            >
                              {stepLabel}
                            </p>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>

                {/* Состав заказа и адрес */}
                <div className="grid grid-cols-1 gap-6 px-6 py-5 md:grid-cols-12">
                  {/* Товары */}
                  <ul className="space-y-3 md:col-span-7">
                    {order.items.map(({ product, quantity }) => (
                      <li key={product.id} className="flex items-center gap-3">
                        <img
                          src={product.coverImage}
                          alt={product.title}
                          className="h-12 w-12 shrink-0 rounded-lg object-cover"
                        />
                        <div className="min-w-0 flex-1">
                          <Link
                            to={`/product/${product.slug}`}
                            className="truncate text-sm font-medium text-zinc-900 hover:text-amber-600 dark:text-zinc-100 dark:hover:text-amber-400"
                          >
                            {product.title}
                          </Link>
                          <p className="text-xs text-zinc-500 dark:text-zinc-400">
                            {product.artistOrBrand} • {quantity} шт.
                          </p>
                        </div>
                        <span className="text-sm font-semibold text-zinc-900 dark:text-zinc-100">
                          {formatPrice(product.price * quantity)}
                        </span>
                      </li>
                    ))}
                  </ul>

                  {/* Информация о получении */}
                  <div className="rounded-xl border border-zinc-200 bg-zinc-50/70 p-4 text-xs md:col-span-5 dark:border-zinc-800 dark:bg-zinc-950/60">
                    <p className="font-semibold tracking-wider text-zinc-400 uppercase dark:text-zinc-500">
                      Детали получения
                    </p>
                    <p className="mt-2 font-medium text-zinc-900 dark:text-zinc-100">
                      {order.customer.fullName} ({order.customer.phone})
                    </p>
                    <p className="mt-1 text-zinc-600 dark:text-zinc-400">
                      {order.customer.deliveryMethod === 'courier'
                        ? `Курьером: ${order.customer.city}, ${order.customer.address}`
                        : 'Самовывоз из шоурума Analogue Store'}
                    </p>
                    <p className="mt-2 text-zinc-500 dark:text-zinc-400">
                      Оплата:{' '}
                      {order.customer.paymentMethod === 'card'
                        ? 'Картой онлайн'
                        : 'При получении'}
                    </p>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}