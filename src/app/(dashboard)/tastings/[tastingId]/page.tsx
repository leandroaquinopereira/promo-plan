import { TastingExecutionForm } from '@promo/components/tasting/tasting-execution-form'
import { firestore } from '@promo/lib/firebase/client'
import { doc, getDoc } from 'firebase/firestore'
import { notFound } from 'next/navigation'

function formatDate(date: any): string {
  if (!date) return new Date().toISOString().split('T')[0]

  if (typeof date.toDate === 'function') {
    return date.toDate().toISOString().split('T')[0]
  }

  return date.toString().split('T')[0]
}

export default async function TastingDetailPage({
  params,
}: {
  params: Promise<{ tastingId: string }>
}) {
  const { tastingId } = await params

  const docRef = doc(firestore, 'tastings', tastingId)
  const docSnap = await getDoc(docRef)

  if (!docSnap.exists()) {
    return notFound()
  }

  const data = docSnap.data()

  const realTastingData = {
    id: docSnap.id,
    startDate: formatDate(data.startDate),
    endDate: formatDate(data.endDate),
    products: data.products || [], 
  }

  return (
    <div className="flex flex-col gap-4 mt-4 @container">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold tracking-tight">
          Execução da Degustação
        </h1>
        <div className="flex flex-col items-end">
           <span className="text-sm text-muted-foreground">ID: {tastingId}</span>
           <span className="text-xs text-green-600 bg-green-100 px-2 py-0.5 rounded-full mt-1">
             Online (Firestore)
           </span>
        </div>
      </div>

      <TastingExecutionForm tasting={realTastingData} />
    </div>
  )
}