import { api } from '../api'
import { prepareImageUpload } from './imageUpload'

// Konversi ke WebP (1280w + 640w) lalu unggah ke R2. Mengembalikan URL objek utama.
export async function uploadImage(file) {
  const { file: mainFile, thumb } = await prepareImageUpload(file)
  const form = new FormData()
  form.append('file', mainFile)
  if (thumb) form.append('thumb', thumb)
  const { url } = await api.post('/api/upload', form)
  return url
}
