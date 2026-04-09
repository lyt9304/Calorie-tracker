'use client'

import { useRef, useState, DragEvent, ChangeEvent } from 'react'

interface Props {
  onFile: (file: File) => void
}

const ACCEPTED = ['image/jpeg', 'image/png', 'image/webp', 'image/gif']
const MAX_MB = 10

export function ImageUploader({ onFile }: Props) {
  const inputRef = useRef<HTMLInputElement>(null)
  const [dragging, setDragging] = useState(false)
  const [preview, setPreview] = useState<string | null>(null)
  const [err, setErr] = useState<string | null>(null)

  function validate(file: File): string | null {
    if (!ACCEPTED.includes(file.type)) return '仅支持 JPG / PNG / WebP / GIF'
    if (file.size > MAX_MB * 1024 * 1024) return `图片不能超过 ${MAX_MB}MB`
    return null
  }

  function handleFile(file: File) {
    const msg = validate(file)
    if (msg) { setErr(msg); return }
    setErr(null)
    setPreview(URL.createObjectURL(file))
    onFile(file)
  }

  function onChange(e: ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0]
    if (file) handleFile(file)
  }

  function onDrop(e: DragEvent<HTMLDivElement>) {
    e.preventDefault()
    setDragging(false)
    const file = e.dataTransfer.files?.[0]
    if (file) handleFile(file)
  }

  return (
    <div>
      <div
        onDragOver={(e) => { e.preventDefault(); setDragging(true) }}
        onDragLeave={() => setDragging(false)}
        onDrop={onDrop}
        onClick={() => inputRef.current?.click()}
        className={`relative flex min-h-[200px] cursor-pointer flex-col items-center justify-center overflow-hidden rounded-2xl border-2 border-dashed transition
          ${dragging ? 'border-brand-400 bg-brand-50' : 'border-stone-200 bg-stone-50 hover:border-brand-300 hover:bg-brand-50/50'}`}
      >
        {preview ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={preview}
            alt="预览"
            className="h-full w-full object-cover"
          />
        ) : (
          <div className="flex flex-col items-center gap-2 p-6 text-center">
            <span className="text-4xl">📷</span>
            <p className="text-sm font-medium text-stone-600">点击或拖拽上传食物照片</p>
            <p className="text-xs text-stone-400">支持 JPG / PNG / WebP，最大 {MAX_MB}MB</p>
          </div>
        )}
      </div>

      {err && (
        <p className="mt-2 text-sm text-red-500">{err}</p>
      )}

      <input
        ref={inputRef}
        type="file"
        accept={ACCEPTED.join(',')}
        onChange={onChange}
        className="hidden"
      />
    </div>
  )
}
