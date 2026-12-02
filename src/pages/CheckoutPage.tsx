import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Link } from "react-router-dom";
import {
  ArrowLeft,
  CheckCircle2,
  Truck,
  Store,
  CreditCard,
  Banknote,
  Lock,
  ShoppingBag,
} from "lucide-react";
import {
  checkoutSchema,
  type CheckoutFormValues,
} from "../features/checkout/checkoutSchema";
import { useCartStore } from "../store/useCartStore";
import { formatPrice } from "../utils/format";
import { cn } from "../utils/cn";
import { useOrdersStore } from "../store/useOrdersStore";

const COURIER_SHIPPING_COST = 15;

export function CheckoutPage() {
  const {
    items,
    promoCode,
    discountPercent,
    getSubtotal,
    getTotalPrice,
    clearCart,
  } = useCartStore();

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [orderNumber, setOrderNumber] = useState<string | null>(null);
  const addOrder = useOrdersStore((state) => state.addOrder);

  const {
    register,
    handleSubmit,
    watch,
    setValue,
    formState: { errors },
  } = useForm<CheckoutFormValues>({
    resolver: zodResolver(checkoutSchema),
    defaultValues: {
      fullName: "",
      email: "",
      phone: "",
      deliveryMethod: "courier",
      city: "",
      address: "",
      paymentMethod: "card",
      comment: "",
    },
  });

  // Следим за выбранным способом доставки и оплаты для динамического UI
  const deliveryMethod = watch("deliveryMethod");
  const paymentMethod = watch("paymentMethod");

  const subtotal = getSubtotal();
  const discountedProductsTotal = getTotalPrice();
  const shippingCost = deliveryMethod === "courier" ? COURIER_SHIPPING_COST : 0;
  const finalTotal = discountedProductsTotal + shippingCost;

  // Обработка отправки валидной формы
  const onSubmit = async (data: CheckoutFormValues) => {
    setIsSubmitting(true);
    await new Promise((resolve) => setTimeout(resolve, 800));

    const generatedId = `AN-${Math.floor(100000 + Math.random() * 900000)}`;

    // Сохраняем заказ в историю
    addOrder({
      id: generatedId,
      createdAt: new Date().toISOString(),
      status: "processing",
      items: [...items],
      subtotal,
      discountAmount: subtotal - discountedProductsTotal,
      shippingCost,
      total: finalTotal,
      customer: {
        fullName: data.fullName,
        email: data.email,
        phone: data.phone,
        deliveryMethod: data.deliveryMethod,
        city: data.city,
        address: data.address,
        paymentMethod: data.paymentMethod,
      },
    });

    setOrderNumber(generatedId);
    clearCart();
    setIsSubmitting(false);
  };

  // Экран успешного оформления заказа
  if (orderNumber) {
    return (
      <div className="mx-auto flex min-h-[70vh] max-w-xl flex-col items-center justify-center px-4 py-16 text-center">
        <div className="mb-5 flex h-16 w-16 items-center justify-center rounded-full bg-emerald-500/15 text-emerald-500">
          <CheckCircle2 className="h-9 w-9" />
        </div>
        <h1 className="text-3xl font-bold text-zinc-900 dark:text-zinc-100">
          Заказ успешно оформлен!
        </h1>
        <p className="mt-2 text-sm text-zinc-500 dark:text-zinc-400">
          Номер вашего заказа:{" "}
          <span className="font-mono font-bold text-amber-600 dark:text-amber-400">
            {orderNumber}
          </span>
        </p>
        <p className="mt-3 max-w-md text-sm leading-relaxed text-zinc-600 dark:text-zinc-300">
          Мы отправили детали заказа и трек-номер на указанную почту. Бережно
          упакуем ваши пластинки в усиленный картонный конверт.
        </p>
        <div className="mt-8 flex flex-wrap justify-center gap-3">
          <Link
            to="/orders"
            className="inline-flex items-center gap-2 rounded-xl bg-amber-500 px-6 py-3 text-sm font-bold text-zinc-950 transition-colors hover:bg-amber-400"
          >
            Отследить заказ
          </Link>
          <Link
            to="/"
            className="inline-flex items-center gap-2 rounded-xl border border-zinc-200 bg-white px-6 py-3 text-sm font-semibold text-zinc-900 transition-colors hover:bg-zinc-100 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-100 dark:hover:bg-zinc-800"
          >
            Вернуться в каталог
          </Link>
        </div>
      </div>
    );
  }

  // Если пользователь открыл /checkout с пустой корзиной
  if (items.length === 0) {
    return (
      <div className="mx-auto flex min-h-[60vh] max-w-xl flex-col items-center justify-center px-4 text-center">
        <div className="mb-4 rounded-full bg-zinc-100 p-4 text-zinc-400 dark:bg-zinc-900 dark:text-zinc-500">
          <ShoppingBag className="h-8 w-8" />
        </div>
        <h1 className="text-2xl font-bold text-zinc-900 dark:text-zinc-100">
          Корзина пуста
        </h1>
        <p className="mt-2 text-sm text-zinc-500 dark:text-zinc-400">
          Добавьте товары в корзину перед оформлением заказа.
        </p>
        <Link
          to="/"
          className="mt-6 inline-flex items-center gap-2 rounded-xl bg-amber-500 px-5 py-2.5 text-sm font-bold text-zinc-950 hover:bg-amber-400"
        >
          <ArrowLeft className="h-4 w-4" />
          Перейти в каталог
        </Link>
      </div>
    );
  }

  const inputBaseClass =
    "w-full rounded-xl border border-zinc-200 bg-white px-4 py-2.5 text-sm text-zinc-900 placeholder-zinc-400 transition-colors focus:border-amber-500 focus:outline-none dark:border-zinc-800 dark:bg-zinc-950 dark:text-zinc-100 dark:placeholder-zinc-500";

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      <Link
        to="/"
        className="mb-6 inline-flex items-center gap-2 text-sm font-medium text-zinc-500 transition-colors hover:text-amber-600 dark:text-zinc-400 dark:hover:text-amber-400"
      >
        <ArrowLeft className="h-4 w-4" />
        Продолжить покупки
      </Link>

      <h1 className="mb-8 text-2xl font-bold tracking-tight text-zinc-900 sm:text-3xl dark:text-zinc-100">
        Оформление заказа
      </h1>

      <form
        onSubmit={handleSubmit(onSubmit)}
        className="grid grid-cols-1 items-start gap-10 lg:grid-cols-12"
      >
        {/* Левая колонка (7 из 12): поля формы */}
        <div className="space-y-8 lg:col-span-7">
          {/* Блок 1: Контактные данные */}
          <section className="rounded-2xl border border-zinc-200 bg-white p-6 dark:border-zinc-800 dark:bg-zinc-900/50">
            <h2 className="mb-5 text-lg font-semibold text-zinc-900 dark:text-zinc-100">
              1. Контактные данные
            </h2>
            <div className="space-y-4">
              <div>
                <label className="mb-1.5 block text-xs font-medium text-zinc-600 dark:text-zinc-400">
                  Имя и фамилия *
                </label>
                <input
                  type="text"
                  placeholder="Алексей Смирнов"
                  {...register("fullName")}
                  className={cn(
                    inputBaseClass,
                    errors.fullName && "border-rose-500",
                  )}
                />
                {errors.fullName && (
                  <p className="mt-1 text-xs text-rose-500">
                    {errors.fullName.message}
                  </p>
                )}
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label className="mb-1.5 block text-xs font-medium text-zinc-600 dark:text-zinc-400">
                    Email *
                  </label>
                  <input
                    type="email"
                    placeholder="alex@example.com"
                    {...register("email")}
                    className={cn(
                      inputBaseClass,
                      errors.email && "border-rose-500",
                    )}
                  />
                  {errors.email && (
                    <p className="mt-1 text-xs text-rose-500">
                      {errors.email.message}
                    </p>
                  )}
                </div>

                <div>
                  <label className="mb-1.5 block text-xs font-medium text-zinc-600 dark:text-zinc-400">
                    Телефон *
                  </label>
                  <input
                    type="tel"
                    placeholder="+7 (999) 123-45-67"
                    {...register("phone")}
                    className={cn(
                      inputBaseClass,
                      errors.phone && "border-rose-500",
                    )}
                  />
                  {errors.phone && (
                    <p className="mt-1 text-xs text-rose-500">
                      {errors.phone.message}
                    </p>
                  )}
                </div>
              </div>
            </div>
          </section>

          {/* Блок 2: Способ доставки */}
          <section className="rounded-2xl border border-zinc-200 bg-white p-6 dark:border-zinc-800 dark:bg-zinc-900/50">
            <h2 className="mb-5 text-lg font-semibold text-zinc-900 dark:text-zinc-100">
              2. Способ получения
            </h2>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <button
                type="button"
                onClick={() =>
                  setValue("deliveryMethod", "courier", {
                    shouldValidate: true,
                  })
                }
                className={cn(
                  "flex items-start gap-3 rounded-xl border p-4 text-left transition-all",
                  deliveryMethod === "courier"
                    ? "border-amber-500 bg-amber-500/10"
                    : "border-zinc-200 hover:border-zinc-300 dark:border-zinc-800 dark:hover:border-zinc-700",
                )}
              >
                <Truck className="mt-0.5 h-5 w-5 shrink-0 text-amber-500" />
                <div>
                  <div className="text-sm font-semibold text-zinc-900 dark:text-zinc-100">
                    Курьерская доставка
                  </div>
                  <div className="mt-0.5 text-xs text-zinc-500 dark:text-zinc-400">
                    2–4 рабочих дня • {formatPrice(COURIER_SHIPPING_COST)}
                  </div>
                </div>
              </button>

              <button
                type="button"
                onClick={() =>
                  setValue("deliveryMethod", "pickup", { shouldValidate: true })
                }
                className={cn(
                  "flex items-start gap-3 rounded-xl border p-4 text-left transition-all",
                  deliveryMethod === "pickup"
                    ? "border-amber-500 bg-amber-500/10"
                    : "border-zinc-200 hover:border-zinc-300 dark:border-zinc-800 dark:hover:border-zinc-700",
                )}
              >
                <Store className="mt-0.5 h-5 w-5 shrink-0 text-amber-500" />
                <div>
                  <div className="text-sm font-semibold text-zinc-900 dark:text-zinc-100">
                    Самовывоз из шоурума
                  </div>
                  <div className="mt-0.5 text-xs text-zinc-500 dark:text-zinc-400">
                    Сегодня с 12:00 • Бесплатно
                  </div>
                </div>
              </button>
            </div>

            {/* Поля адреса показываем только для курьерской доставки */}
            {deliveryMethod === "courier" && (
              <div className="mt-5 space-y-4 border-t border-zinc-200 pt-5 dark:border-zinc-800">
                <div>
                  <label className="mb-1.5 block text-xs font-medium text-zinc-600 dark:text-zinc-400">
                    Город *
                  </label>
                  <input
                    type="text"
                    placeholder="Москва"
                    {...register("city")}
                    className={cn(
                      inputBaseClass,
                      errors.city && "border-rose-500",
                    )}
                  />
                  {errors.city && (
                    <p className="mt-1 text-xs text-rose-500">
                      {errors.city.message}
                    </p>
                  )}
                </div>

                <div>
                  <label className="mb-1.5 block text-xs font-medium text-zinc-600 dark:text-zinc-400">
                    Адрес доставки *
                  </label>
                  <input
                    type="text"
                    placeholder="ул. Тверская, д. 12, кв. 45"
                    {...register("address")}
                    className={cn(
                      inputBaseClass,
                      errors.address && "border-rose-500",
                    )}
                  />
                  {errors.address && (
                    <p className="mt-1 text-xs text-rose-500">
                      {errors.address.message}
                    </p>
                  )}
                </div>
              </div>
            )}
          </section>

          {/* Блок 3: Способ оплаты и комментарий */}
          <section className="rounded-2xl border border-zinc-200 bg-white p-6 dark:border-zinc-800 dark:bg-zinc-900/50">
            <h2 className="mb-5 text-lg font-semibold text-zinc-900 dark:text-zinc-100">
              3. Оплата
            </h2>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <button
                type="button"
                onClick={() => setValue("paymentMethod", "card")}
                className={cn(
                  "flex items-center gap-3 rounded-xl border p-4 text-left transition-all",
                  paymentMethod === "card"
                    ? "border-amber-500 bg-amber-500/10"
                    : "border-zinc-200 hover:border-zinc-300 dark:border-zinc-800 dark:hover:border-zinc-700",
                )}
              >
                <CreditCard className="h-5 w-5 shrink-0 text-amber-500" />
                <span className="text-sm font-semibold text-zinc-900 dark:text-zinc-100">
                  Картой онлайн
                </span>
              </button>

              <button
                type="button"
                onClick={() => setValue("paymentMethod", "cash")}
                className={cn(
                  "flex items-center gap-3 rounded-xl border p-4 text-left transition-all",
                  paymentMethod === "cash"
                    ? "border-amber-500 bg-amber-500/10"
                    : "border-zinc-200 hover:border-zinc-300 dark:border-zinc-800 dark:hover:border-zinc-700",
                )}
              >
                <Banknote className="h-5 w-5 shrink-0 text-amber-500" />
                <span className="text-sm font-semibold text-zinc-900 dark:text-zinc-100">
                  При получении
                </span>
              </button>
            </div>

            <div className="mt-5">
              <label className="mb-1.5 block text-xs font-medium text-zinc-600 dark:text-zinc-400">
                Комментарий к заказу (необязательно)
              </label>
              <textarea
                rows={2}
                placeholder="Код домофона или пожелания по упаковке..."
                {...register("comment")}
                className={inputBaseClass}
              />
            </div>
          </section>
        </div>

        {/* Правая колонка (5 из 12): сводка заказа */}
        <div className="rounded-2xl border border-zinc-200 bg-white p-6 lg:sticky lg:top-24 lg:col-span-5 dark:border-zinc-800 dark:bg-zinc-900/50">
          <h2 className="mb-4 text-lg font-semibold text-zinc-900 dark:text-zinc-100">
            Ваш заказ
          </h2>

          <ul className="max-h-72 divide-y divide-zinc-200 overflow-y-auto pr-1 dark:divide-zinc-800">
            {items.map(({ product, quantity }) => (
              <li
                key={product.id}
                className="flex items-center gap-3 py-3 first:pt-0"
              >
                <img
                  src={product.coverImage}
                  alt={product.title}
                  className="h-14 w-14 shrink-0 rounded-lg object-cover"
                />
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-medium text-zinc-900 dark:text-zinc-100">
                    {product.title}
                  </p>
                  <p className="text-xs text-zinc-500 dark:text-zinc-400">
                    {quantity} шт. × {formatPrice(product.price)}
                  </p>
                </div>
                <span className="text-sm font-semibold text-zinc-900 dark:text-zinc-100">
                  {formatPrice(product.price * quantity)}
                </span>
              </li>
            ))}
          </ul>

          <div className="mt-4 space-y-2 border-t border-zinc-200 pt-4 text-sm dark:border-zinc-800">
            <div className="flex justify-between text-zinc-500 dark:text-zinc-400">
              <span>Товары</span>
              <span>{formatPrice(subtotal)}</span>
            </div>

            {promoCode && (
              <div className="flex justify-between text-emerald-600 dark:text-emerald-400">
                <span>
                  Промокод {promoCode} (-{discountPercent}%)
                </span>
                <span>-{formatPrice(subtotal - discountedProductsTotal)}</span>
              </div>
            )}

            <div className="flex justify-between text-zinc-500 dark:text-zinc-400">
              <span>Доставка</span>
              <span>
                {shippingCost === 0 ? "Бесплатно" : formatPrice(shippingCost)}
              </span>
            </div>

            <div className="flex justify-between border-t border-zinc-200 pt-3 text-lg font-bold text-zinc-900 dark:border-zinc-800 dark:text-zinc-100">
              <span>К оплате</span>
              <span>{formatPrice(finalTotal)}</span>
            </div>
          </div>

          <button
            type="submit"
            disabled={isSubmitting}
            className="mt-6 flex w-full items-center justify-center gap-2 rounded-xl bg-amber-500 py-3.5 text-sm font-bold text-zinc-950 transition-all hover:bg-amber-400 disabled:opacity-60"
          >
            <Lock className="h-4 w-4" />
            {isSubmitting
              ? "Оформляем заказ..."
              : `Подтвердить заказ • ${formatPrice(finalTotal)}`}
          </button>
        </div>
      </form>
    </div>
  );
}
