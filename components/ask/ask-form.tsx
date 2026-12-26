'use client'

import { useActionState, useRef, useState } from 'react'
import Link from 'next/link'
import { ChevronDown, ImagePlus, Loader2, Send, X } from 'lucide-react'
import { createPostAction, uploadImageAction } from '@/app/actions/posts'
import { Button } from '@/components/ui/button'
import { CATEGORIES } from '@/lib/categories'

const MAX_IMAGES = 4
const MAX_BYTES = 5 * 1024 * 1024

type AttachedImage = { id: string; url: string; name: string }

export function AskForm() {
  const fileInputRef = useRef<HTMLInputElement>(null)
  const [images, setImages] = useState<AttachedImage[]>([])
  const [uploading, setUploading] = useState(false)
  const [uploadError, setUploadError] = useState('')
  const [state, formAction, pending] = useActionState(createPostAction, {})
  const busy = pending || uploading

  async function uploadFiles(fileList: FileList) {
    const files = Array.from(fileList)
    if (files.length === 0) return

    setUploadError('')
    const room = MAX_IMAGES - images.length
    if (room <= 0) {
      setUploadError(`You can attach up to ${MAX_IMAGES} images.`)
      return
    }

    const chosen = files.slice(0, room)
    if (files.length > room) setUploadError(`Only ${MAX_IMAGES} images per question — extra files were skipped.`)

    setUploading(true)
    const uploaded: AttachedImage[] = []
    try {
      for (const file of chosen) {
        if (!file.type.startsWith('image/') || file.size > MAX_BYTES) {
          setUploadError('Each image must be a JPEG, PNG, WebP, or GIF under 5 MB.')
          continue
        }
        const body = new FormData()
        body.append('file', file)
        const result = await uploadImageAction(body)
        if (!result.ok) {
          setUploadError(result.error)
          continue
        }
        uploaded.push({ id: result.id, url: result.url, name: file.name })
      }
      if (uploaded.length > 0) {
        setImages(previous => [...previous, ...uploaded].slice(0, MAX_IMAGES))
      }
    } catch {
      setUploadError('The upload failed. Check your connection and try again.')
    } finally {
      setUploading(false)
      if (fileInputRef.current) fileInputRef.current.value = ''
    }
  }

  function removeImage(id: string) {
    setImages(previous => previous.filter(image => image.id !== id))
  }

  return (
    <form action={formAction} className="rounded-[24px] border border-line bg-surface p-6 sm:p-8">
      <div>
        <label htmlFor="post-title" className="font-display text-base font-bold text-ink">
          Question title
        </label>
        <p id="post-title-help" className="mt-1 text-sm text-ink-soft">
          One sentence. The clearer it is, the more useful answers you get.
        </p>
        <input
          id="post-title"
          name="title"
          type="text"
          required
          minLength={5}
          maxLength={180}
          autoComplete="off"
          aria-describedby="post-title-help"
          placeholder="e.g. Can my landlord increase rent halfway through a one-year agreement?"
          className="mt-3 h-12 w-full rounded-2xl border border-line bg-background/60 px-4 text-[15px] text-ink placeholder:text-muted focus:border-brand focus:bg-surface focus:outline-none focus:ring-2 focus:ring-brand/20"
        />
      </div>

      <div className="mt-6">
        <label htmlFor="post-category" className="font-display text-base font-bold text-ink">
          Category
        </label>
        <div className="relative mt-3">
          <select
            id="post-category"
            name="category"
            required
            defaultValue=""
            className="h-12 w-full appearance-none rounded-2xl border border-line bg-background/60 px-4 pr-11 text-[15px] text-ink focus:border-brand focus:bg-surface focus:outline-none focus:ring-2 focus:ring-brand/20"
          >
            <option value="" disabled>
              Choose the closest fit
            </option>
            {CATEGORIES.map(category => (
              <option key={category} value={category}>
                {category}
              </option>
            ))}
          </select>
          <ChevronDown
            className="pointer-events-none absolute right-4 top-1/2 size-4 -translate-y-1/2 text-muted"
            aria-hidden="true"
          />
        </div>
      </div>

      <div className="mt-6">
        <label htmlFor="post-content" className="font-display text-base font-bold text-ink">
          What is happening?
        </label>
        <p id="post-content-help" className="mt-1 text-sm text-ink-soft">
          Add the details that matter: what you have tried, what it costs, and what you want to know.
        </p>
        <textarea
          id="post-content"
          name="content"
          rows={7}
          required
          minLength={10}
          maxLength={5000}
          aria-describedby="post-content-help"
          placeholder="Start from the beginning. The more context you give, the better the answers."
          className="mt-3 w-full resize-y rounded-2xl border border-line bg-background/60 px-4 py-3 text-[15px] leading-relaxed text-ink placeholder:text-muted focus:border-brand focus:bg-surface focus:outline-none focus:ring-2 focus:ring-brand/20"
        />
      </div>

      <div className="mt-6">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="font-display text-base font-bold text-ink">Photos</span>
          <span className="text-xs text-muted">Optional · up to {MAX_IMAGES} images, 5 MB each</span>
        </div>

        <input type="hidden" name="imageIds" value={JSON.stringify(images.map(image => image.id))} />
        <input
          ref={fileInputRef}
          id="post-images"
          type="file"
          accept="image/jpeg,image/png,image/webp,image/gif"
          multiple
          className="sr-only"
          onChange={event => {
            if (event.target.files) void uploadFiles(event.target.files)
          }}
        />

        <div className="mt-3 flex flex-wrap gap-3">
          {images.map(image => (
            <div key={image.id} className="relative size-24 overflow-hidden rounded-2xl border border-line bg-background">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={image.url} alt={`Attached: ${image.name}`} className="size-full object-cover" />
              <button
                type="button"
                onClick={() => removeImage(image.id)}
                aria-label={`Remove ${image.name}`}
                className="absolute right-1 top-1 inline-flex size-6 items-center justify-center rounded-full bg-pine/85 text-surface transition-colors hover:bg-danger"
              >
                <X className="size-3.5" aria-hidden="true" />
              </button>
            </div>
          ))}

          {images.length < MAX_IMAGES && (
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              disabled={uploading}
              className="flex size-24 flex-col items-center justify-center gap-1.5 rounded-2xl border border-dashed border-line bg-background/50 text-xs font-semibold text-ink-soft transition-colors hover:border-brand hover:text-brand disabled:opacity-60"
            >
              {uploading ? (
                <Loader2 className="size-5 animate-spin" aria-hidden="true" />
              ) : (
                <ImagePlus className="size-5" aria-hidden="true" />
              )}
              {uploading ? 'Uploading…' : 'Add photo'}
            </button>
          )}
        </div>

        {uploadError && (
          <p role="alert" className="mt-2 text-sm font-medium text-danger">
            {uploadError}
          </p>
        )}
        <p className="mt-2 text-xs text-muted">
          Blur or crop anything that shows your full name, phone number, account number, or home address.
        </p>
      </div>

      {state.error && (
        <p
          role="alert"
          className="mt-6 rounded-2xl border border-danger/20 bg-danger/5 px-4 py-3 text-sm font-medium text-danger"
        >
          {state.error}
        </p>
      )}

      <div className="mt-8 flex flex-col-reverse gap-3 border-t border-line pt-6 sm:flex-row sm:items-center sm:justify-end">
        <Link
          href="/community"
          className="inline-flex h-11 items-center justify-center rounded-full px-5 text-sm font-semibold text-ink-soft transition-colors hover:bg-brand-soft hover:text-ink"
        >
          Cancel
        </Link>
        <Button type="submit" size="lg" disabled={busy} aria-busy={pending}>
          {pending ? <Loader2 className="animate-spin" aria-hidden="true" /> : <Send aria-hidden="true" />}
          {pending ? 'Publishing…' : 'Publish question'}
        </Button>
      </div>
    </form>
  )
}
