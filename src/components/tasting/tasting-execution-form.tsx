'use client'

import { Button } from '@promo/components/ui/button'
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from '@promo/components/ui/card'
import { Checkbox } from '@promo/components/ui/checkbox'
import { Input } from '@promo/components/ui/input'
import { cn } from '@promo/lib/utils'
import { formatDateDisplay, getDaysArray } from '@promo/utils/date-helpers'
import { Calendar, Check } from 'lucide-react'
import { useState } from 'react'

type Product = {
  id: string
  name: string
  targetStock: number
}

type TastingData = {
  id: string
  startDate: string
  endDate: string
  products: Product[]
}

interface TastingExecutionFormProps {
  tasting: TastingData
}

export function TastingExecutionForm({ tasting }: TastingExecutionFormProps) {
  const days = getDaysArray(tasting.startDate, tasting.endDate)

  const [selectedDate, setSelectedDate] = useState(days[0])
  const isFirstDay = selectedDate === tasting.startDate
  const isLastDay = selectedDate === tasting.endDate
  const isMiddleDay = !isFirstDay && !isLastDay

  return (
    <div className="flex flex-col gap-6 w-full max-w-2xl mx-auto p-4">
      <div className="flex overflow-x-auto gap-2 pb-2 scrollbar-hide">
        {days.map((day) => (
          <button
            key={day}
            onClick={() => setSelectedDate(day)}
            className={cn(
              'flex flex-col items-center justify-center min-w-[80px] p-3 rounded-lg border text-sm transition-all',
              selectedDate === day
                ? 'bg-primary text-primary-foreground border-primary'
                : 'bg-background hover:bg-muted',
            )}
          >
            <Calendar className="size-4 mb-1" />
            <span className="font-bold">{formatDateDisplay(day)}</span>
          </button>
        ))}
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center justify-between">
            <span>Checklist de Produtos</span>
            <span className="text-sm font-normal text-muted-foreground bg-muted px-2 py-1 rounded">
              {isFirstDay
                ? 'Entrada (Montagem)'
                : isLastDay
                  ? 'Saída (Desmontagem)'
                  : 'Acompanhamento'}
            </span>
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-6">
          {tasting.products.map((product) => (
            <div
              key={product.id}
              className="flex items-start justify-between gap-4 border-b pb-4 last:border-0"
            >
              <div className="flex flex-col">
                <span className="font-medium text-lg">{product.name}</span>
                <span className="text-sm text-muted-foreground">
                  Meta: {product.targetStock} un.
                </span>
              </div>

              {isFirstDay && (
                <div className="flex items-center gap-2">
                  <label
                    htmlFor={`check-${product.id}`}
                    className="text-sm text-muted-foreground cursor-pointer"
                  >
                    Conferido
                  </label>
                  <Checkbox id={`check-${product.id}`} className="size-6" />
                </div>
              )}

              {isLastDay && (
                <div className="flex flex-col items-end gap-1">
                  <label className="text-xs text-muted-foreground">
                    Estoque Final
                  </label>
                  <Input
                    type="number"
                    placeholder="0"
                    className="w-20 text-right"
                  />
                </div>
              )}

              {isMiddleDay && (
                <div className="flex items-center text-muted-foreground">
                  <Check className="size-4 mr-1" />
                  <span className="text-sm">Em linha</span>
                </div>
              )}
            </div>
          ))}

          <Button className="w-full mt-4" size="lg">
            Salvar Checklist do Dia {formatDateDisplay(selectedDate)}
          </Button>
        </CardContent>
      </Card>
    </div>
  )
}
