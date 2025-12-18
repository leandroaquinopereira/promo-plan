'use client'

import { zodResolver } from '@hookform/resolvers/zod'
import { submitChecklist } from '@promo/actions/submit-checklist'
import { Button } from '@promo/components/ui/button'
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from '@promo/components/ui/card'
import { Checkbox } from '@promo/components/ui/checkbox'
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormMessage,
} from '@promo/components/ui/form'
import { Textarea } from '@promo/components/ui/textarea'
import { dailyChecklistSchema } from '@promo/schemas/checklist-schema'
import { uploadEvidenceImage } from '@promo/utils/upload-evidence'
import { CheckCircle2, Loader2, MapPin, PackageOpen } from 'lucide-react'
import { useState, useTransition } from 'react'
import { useFieldArray, useForm } from 'react-hook-form'
import { toast } from 'sonner'
import { z } from 'zod'

import { EvidenceUpload } from './evidence-upload'

interface Product {
  id: string
  name: string
}

interface Tasting {
  id: string
  products: Product[]
}

interface ChecklistFirstDayProps {
  tasting: Tasting
}

export function ChecklistFirstDay({ tasting }: ChecklistFirstDayProps) {
  const [isPending, startTransition] = useTransition()
  const [arrivalFile, setArrivalFile] = useState<File | null>(null)
  const [setupFile, setSetupFile] = useState<File | null>(null)

  const form = useForm<z.infer<typeof dailyChecklistSchema>>({
    resolver: zodResolver(dailyChecklistSchema),
    defaultValues: {
      tastingId: tasting.id,
      date: new Date(),
      type: 'FIRST_DAY',
      photos: { arrival: '', setup: '' },
      products: tasting.products.map((p) => ({
        productId: p.id,
        name: p.name,
        isChecked: false,
        observation: '',
      })),
    },
  })

  const { fields } = useFieldArray({
    control: form.control,
    name: 'products',
  })

  async function onSubmit(values: z.infer<typeof dailyChecklistSchema>) {
    if (!arrivalFile) {
      toast.error('A foto da chegada é obrigatória!')
      return
    }

    startTransition(async () => {
      try {
        // 1. Upload Real das Imagens para Firebase Storage
        const arrivalUrl = await uploadEvidenceImage(
          arrivalFile,
          `evidence/${tasting.id}`,
        )
        // avoid mutating the `values` argument directly — build a payload copy
        const payload = {
          ...values,
          photos: {
            ...values.photos,
            arrival: arrivalUrl,
          },
        }

        if (setupFile) {
          const setupUrl = await uploadEvidenceImage(
            setupFile,
            `evidence/${tasting.id}`,
          )
          payload.photos.setup = setupUrl
        }

        // 2. Salvar no Firestore via Server Action
        const result = await submitChecklist(payload)

        if (result.success) {
          toast.success('Checklist iniciado com sucesso!')
          // Aqui você pode redirecionar ou atualizar a página
        } else {
          toast.error('Erro ao salvar dados: ' + result.error)
        }
      } catch (error) {
        toast.error('Erro inesperado ao enviar checklist.')
        console.error(error)
      }
    })
  }

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-lg">
              <MapPin className="h-5 w-5 text-primary" /> Chegada e Montagem
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <EvidenceUpload
                label="Foto da Fachada/Chegada"
                onImageCaptured={(file) => {
                  setArrivalFile(file)
                  form.setValue('photos.arrival', 'temp')
                }}
              />
              <EvidenceUpload
                label="Foto da Bancada Montada"
                onImageCaptured={(file) => {
                  setSetupFile(file)
                  form.setValue('photos.setup', 'temp')
                }}
              />
            </div>
          </CardContent>
        </Card>

        {/* ... SEÇÃO DE PRODUTOS ... */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-lg">
              <PackageOpen className="h-5 w-5 text-primary" /> Conferência de
              Produtos
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="rounded-md border divide-y">
              {fields.map((field, index) => (
                <div key={field.id} className="p-4 flex items-start gap-4">
                  <FormField
                    control={form.control}
                    name={`products.${index}.isChecked`}
                    render={({ field: checkboxField }) => (
                      <FormItem className="mt-1">
                        <FormControl>
                          <Checkbox
                            checked={checkboxField.value}
                            onCheckedChange={checkboxField.onChange}
                          />
                        </FormControl>
                      </FormItem>
                    )}
                  />
                  <div className="flex-1 space-y-1">
                    <p className="font-medium">
                      {tasting.products[index]?.name}
                    </p>
                    <FormField
                      control={form.control}
                      name={`products.${index}.observation`}
                      render={({ field: inputField }) => (
                        <FormItem>
                          <FormControl>
                            <Textarea
                              placeholder="Observação..."
                              className="min-h-[40px] text-xs resize-none"
                              {...inputField}
                              value={inputField.value || ''}
                            />
                          </FormControl>
                        </FormItem>
                      )}
                    />
                  </div>
                </div>
              ))}
            </div>
            {form.formState.errors.products && (
              <p className="text-sm text-destructive mt-2 font-medium">
                ⚠️ {form.formState.errors.products.root?.message}
              </p>
            )}
          </CardContent>
        </Card>

        <Button
          type="submit"
          className="w-full h-12 text-lg"
          disabled={isPending}
        >
          {isPending ? (
            <>
              <Loader2 className="mr-2 h-5 w-5 animate-spin" /> Processando...
            </>
          ) : (
            <>
              <CheckCircle2 className="mr-2 h-5 w-5" /> Confirmar Início
            </>
          )}
        </Button>
      </form>
    </Form>
  )
}
