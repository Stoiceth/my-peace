import { useCallback, useEffect, useState } from 'react'

const STORAGE_KEY = 'agenda-images'

function makeId() {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID()
  }
  return `img-${Date.now()}-${Math.random().toString(36).slice(2, 10)}`
}

function loadImages() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (!raw) return []
    const parsed = JSON.parse(raw)
    if (!Array.isArray(parsed)) return []
    return parsed.filter(
      (image) => image && typeof image.id === 'string' && typeof image.src === 'string'
    )
  } catch {
    return []
  }
}

// Shrink photos before storing them so a few pictures fit in localStorage.
export function prepareImage(file, maxSize = 1000, quality = 0.78) {
  return new Promise((resolve, reject) => {
    if (!file || !file.type.startsWith('image/')) {
      reject(new Error('That file is not an image.'))
      return
    }

    const url = URL.createObjectURL(file)
    const img = new Image()
    img.onload = () => {
      try {
        const scale = Math.min(1, maxSize / Math.max(img.width, img.height))
        const width = Math.round(img.width * scale)
        const height = Math.round(img.height * scale)
        const canvas = document.createElement('canvas')
        canvas.width = width
        canvas.height = height
        const context = canvas.getContext('2d')
        context.drawImage(img, 0, 0, width, height)
        resolve(canvas.toDataURL('image/jpeg', quality))
      } catch (error) {
        reject(error)
      } finally {
        URL.revokeObjectURL(url)
      }
    }
    img.onerror = () => {
      URL.revokeObjectURL(url)
      reject(new Error('That image could not be read.'))
    }
    img.src = url
  })
}

export function useGallery() {
  const [images, setImages] = useState(loadImages)
  const [error, setError] = useState('')

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(images))
    } catch {
      setError('That picture was too large to keep. Try a smaller one.')
    }
  }, [images])

  const addImage = useCallback(async ({ file, caption = '' }) => {
    setError('')
    try {
      const src = await prepareImage(file)
      const image = {
        id: makeId(),
        src,
        caption: caption.trim(),
        createdAt: new Date().toISOString(),
      }
      setImages((prev) => [image, ...prev])
      return image
    } catch (err) {
      setError(err.message || 'That image could not be added.')
      return null
    }
  }, [])

  const updateCaption = useCallback((id, caption) => {
    setImages((prev) =>
      prev.map((image) =>
        image.id === id ? { ...image, caption: caption.trim() } : image
      )
    )
  }, [])

  const deleteImage = useCallback((id) => {
    setImages((prev) => prev.filter((image) => image.id !== id))
  }, [])

  return { images, addImage, updateCaption, deleteImage, error }
}
