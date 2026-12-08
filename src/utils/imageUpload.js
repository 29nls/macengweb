const loadImage = (file) =>
  new Promise((resolve, reject) => {
    if (typeof createImageBitmap === 'function') {
      createImageBitmap(file).then(resolve).catch(() => {
        const img = new Image()
        const url = URL.createObjectURL(file)
        img.onload = () => {
          URL.revokeObjectURL(url)
          resolve(img)
        }
        img.onerror = (err) => {
          URL.revokeObjectURL(url)
          reject(err)
        }
        img.src = url
      })
      return
    }
    const img = new Image()
    const url = URL.createObjectURL(file)
    img.onload = () => {
      URL.revokeObjectURL(url)
      resolve(img)
    }
    img.onerror = (err) => {
      URL.revokeObjectURL(url)
      reject(err)
    }
    img.src = url
  })

const renderWebpBlob = (source, maxWidth, quality) =>
  new Promise((resolve) => {
    const srcW = source.width || source.naturalWidth || 0
    const srcH = source.height || source.naturalHeight || 0
    if (!srcW || !srcH) {
      resolve(null)
      return
    }
    const scale = srcW > maxWidth ? maxWidth / srcW : 1
    const width = Math.max(1, Math.round(srcW * scale))
    const height = Math.max(1, Math.round(srcH * scale))

    const canvas = document.createElement('canvas')
    canvas.width = width
    canvas.height = height
    const ctx = canvas.getContext('2d')
    if (!ctx) {
      resolve(null)
      return
    }
    ctx.drawImage(source, 0, 0, width, height)
    canvas.toBlob(
      (blob) => {
        if (!blob || blob.type !== 'image/webp') {
          resolve(null)
          return
        }
        resolve(blob)
      },
      'image/webp',
      quality,
    )
  })

export const prepareImageUpload = async (file) => {
  if (!file) return { file: null, thumb: null }
  if (file.type === 'image/svg+xml' || file.type === 'image/gif') {
    return { file, thumb: null }
  }
  try {
    const source = await loadImage(file)
    const [mainBlob, thumbBlob] = await Promise.all([
      renderWebpBlob(source, 1280, 0.84),
      renderWebpBlob(source, 640, 0.8),
    ])
    if (typeof source.close === 'function') source.close()
    if (!mainBlob) return { file, thumb: null }

    const stem = (file.name || 'image').replace(/\.[^.]+$/, '') || 'image'
    const mainFile = new File([mainBlob], `${stem}.webp`, { type: 'image/webp' })
    const thumbFile = thumbBlob
      ? new File([thumbBlob], `${stem}-640w.webp`, { type: 'image/webp' })
      : null
    return { file: mainFile, thumb: thumbFile }
  } catch {
    return { file, thumb: null }
  }
}

export const responsiveImageProps = (src) => {
  if (typeof src === 'string' && src.startsWith('/uploads/') && src.endsWith('.webp')) {
    return {
      src,
      srcSet: `${src}?w=640 640w, ${src} 1280w`,
      sizes: '(max-width: 768px) 100vw, 640px',
    }
  }
  return { src }
}
