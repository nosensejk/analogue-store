import { z } from 'zod';

export const checkoutSchema = z
  .object({
    fullName: z.string().min(2, 'Введите имя и фамилию (минимум 2 символа)'),
    email: z.string().email('Введите корректный email адрес'),
    phone: z
      .string()
      .min(10, 'Введите корректный номер телефона')
      .regex(/^[+\d\s()-]+$/, 'Недопустимые символы в номере телефона'),
    deliveryMethod: z.enum(['courier', 'pickup']),
    city: z.string().optional(),
    address: z.string().optional(),
    paymentMethod: z.enum(['card', 'cash']),
    comment: z.string().max(300, 'Комментарий не должен превышать 300 символов').optional(),
  })
  .superRefine((data, ctx) => {
    // Если выбрана доставка курьером — требуем город и адрес
    if (data.deliveryMethod === 'courier') {
      if (!data.city || data.city.trim().length < 2) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          message: 'Укажите город доставки',
          path: ['city'],
        });
      }
      if (!data.address || data.address.trim().length < 5) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          message: 'Укажите улицу, дом и квартиру',
          path: ['address'],
        });
      }
    }
  });

// Автоматически выводим TypeScript-тип из схемы Zod
export type CheckoutFormValues = z.infer<typeof checkoutSchema>;