'use server'

import { getFirebaseApps } from '@promo/lib/firebase/server' // Usa a tua config existente
import { dailyChecklistSchema } from '@promo/schemas/checklist-schema'
import { Timestamp } from 'firebase-admin/firestore'
import { z } from 'zod'

export async function submitChecklist(
  data: z.infer<typeof dailyChecklistSchema>,
) {
  const result = dailyChecklistSchema.safeParse(data)

  if (!result.success) {
    return { success: false, error: 'Dados inválidos' }
  }

  const { firestore } = getFirebaseApps()! // O "!" força o TS a aceitar que não é null
  const { tastingId, ...checklistData } = result.data

  try {
    // Salva na subcoleção 'checklists' dentro da degustação
    await firestore
      .collection('tastings')
      .doc(tastingId)
      .collection('checklists')
      .add({
        ...checklistData,
        createdAt: Timestamp.now(),
        // Convertemos a data do JS para Timestamp do Firestore
        date: Timestamp.fromDate(checklistData.date),
      })

    // Opcional: Atualizar status da degustação principal se for o primeiro dia
    if (checklistData.type === 'FIRST_DAY') {
      await firestore.collection('tastings').doc(tastingId).update({
        status: 'in_progress',
        lastUpdate: Timestamp.now(),
      })
    }

    return { success: true }
  } catch (error) {
    console.error('Erro ao salvar checklist:', error)
    return { success: false, error: 'Falha ao salvar no banco de dados' }
  }
}
