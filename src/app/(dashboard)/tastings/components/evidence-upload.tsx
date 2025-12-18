'use client'

import { Button } from '@promo/components/ui/button'
import { Camera, Loader2, RefreshCw, X } from 'lucide-react'
import Image from 'next/image'
import { useRef, useState } from 'react'

interface EvidenceUploadProps {
  label: string
  onImageCaptured: (file: File) => void
}

export function EvidenceUpload({
  label,
  onImageCaptured,
}: EvidenceUploadProps) {
  const [preview, setPreview] = useState<string | null>(null)
  const [isLoading, setIsLoading] = useState(false)
  const inputRef = useRef<HTMLInputElement>(null)

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (file) {
      setIsLoading(true)
      const url = URL.createObjectURL(file)
      setPreview(url)
      onImageCaptured(file)
      setIsLoading(false)
    }
  }

  const triggerCamera = () => {
    inputRef.current?.click()
  }

  const clearImage = () => {
    setPreview(null)
    if (inputRef.current) inputRef.current.value = ''
  }

  return (
    <div className="space-y-2">
      <span className="text-sm font-medium leading-none">
        {label} <span className="text-red-500">*</span>
      </span>

      {preview ? (
        <div className="relative aspect-video w-full overflow-hidden rounded-lg border bg-muted">
          <Image src={preview} alt="Evidência" fill className="object-cover" />
          <Button
            size="icon"
            variant="destructive"
            type="button"
            className="absolute right-2 top-2 h-8 w-8 rounded-full"
            onClick={clearImage}
          >
            <X className="h-4 w-4" />
          </Button>
        </div>
      ) : (
        <div
          onClick={triggerCamera}
          className="flex flex-col items-center justify-center gap-2 rounded-lg border border-dashed p-8 text-center hover:bg-muted/50 cursor-pointer transition-colors"
        >
          <div className="rounded-full bg-primary/10 p-4">
            <Camera className="h-8 w-8 text-primary" />
          </div>
          <div className="text-sm text-muted-foreground">
            Toque para tirar foto
          </div>
          <input
            ref={inputRef}
            type="file"
            accept="image/*"
            capture="environment"
            className="hidden"
            onChange={handleFileChange}
          />
          <p className="text-xs text-muted-foreground/60 mt-2 flex items-center gap-1">
            <RefreshCw className="h-3 w-3" /> Pode virar a câmera na tela de
            captura
          </p>
        </div>
      )}
    </div>
  )
}
