import { z } from 'zod'

export const productCheckItemSchema = z.object({
  productId: z.string(),
  name: z.string().optional(),
  isChecked: z.boolean(),
  observation: z.string().optional().nullable(),
  finalQuantity: z.number().optional(),
})

export const dailyChecklistSchema = z.object({
  tastingId: z.string(),
  date: z.date(),
  type: z.enum(['FIRST_DAY', 'MIDDLE_DAY', 'LAST_DAY']),

  photos: z.object({
    arrival: z.string().min(1, 'Foto da chegada é obrigatória'),
    setup: z.string().optional(),
    products: z.string().optional(),
  }),

  products: z.array(productCheckItemSchema).refine(
    (items) => {
      return items.every((item) => item.isChecked === true)
    },
    { message: 'Você precisa conferir todos os produtos da lista' },
  ),
})
