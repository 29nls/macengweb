import { useEffect, useRef, useState } from 'react'
import { api } from "../../api";
import { responsiveImageProps } from "../../utils/imageUpload";
import { uploadImage } from "../../utils/uploadImage";
import { Award, Upload, Trash2, ImageIcon, Plus } from 'lucide-react'

const Card = ({ children, className = '' }) => (
  <div className={`border border-line bg-surface ${className}`}>{children}</div>
)

const SkeletonCard = () => (
  <div className="border border-line bg-surface p-4 space-y-3">
    <div className="w-full aspect-[16/11.5] bg-line-soft animate-pulse" />
    <div className="h-3 w-2/3 bg-line-soft animate-pulse" />
  </div>
)

const CertCard = ({ cert, onDelete }) => {
  const [imgLoaded, setImgLoaded] = useState(false)
  const [imgOk, setImgOk] = useState(true)

  if (!imgOk) {
    return (
      <div className="flex aspect-[16/11.5] flex-col items-center justify-center gap-2 border border-dashed border-line text-quiet">
        <ImageIcon className="h-5 w-5" aria-hidden="true" />
        <p className="text-[11px] uppercase tracking-tight2">Image missing</p>
        <button
          type="button"
          onClick={() => onDelete(cert.id)}
          className="inline-flex h-11 items-center gap-1.5 border border-accent px-2.5 text-[11px] text-accent transition-colors duration-200 hover:bg-accentbright hover:border-accentbright hover:text-white"
        >
          <Trash2 className="h-3 w-3" aria-hidden="true" /> Delete
        </button>
      </div>
    )
  }

  return (
    <div className="group relative border border-line bg-surface transition-colors duration-200 ease-craft hover:border-ink/40">
      {!imgLoaded && <div className="w-full aspect-[16/11.5] bg-line-soft animate-pulse" />}
      <img
        {...responsiveImageProps(cert.Img)}
        alt="Certificate"
        width={1280}
        height={920}
        loading="lazy"
        decoding="async"
        onLoad={() => setImgLoaded(true)}
        onError={() => setImgOk(false)}
        className={`w-full aspect-[16/11.5] object-cover ${imgLoaded ? 'block' : 'hidden'}`}
      />
      {imgLoaded && (
        <div className="absolute inset-0 flex items-end bg-surface-deep/85 p-3 opacity-0 transition-opacity duration-200 group-hover:opacity-100">
          <button
            type="button"
            onClick={() => onDelete(cert.id)}
            className="flex w-full items-center justify-center gap-1.5 border border-accent py-1.5 text-xs text-accent transition-colors duration-200 hover:bg-accentbright hover:border-accentbright hover:text-white"
          >
            <Trash2 className="w-3 h-3" aria-hidden="true" /> Delete
          </button>
        </div>
      )}
    </div>
  )
}

export default function Certificates() {
  const [certs, setCerts] = useState([])
  const [file, setFile] = useState(null)
  const [preview, setPreview] = useState(null)
  const previewUrlRef = useRef(null)

  const replacePreview = (nextUrl) => {
    if (previewUrlRef.current) URL.revokeObjectURL(previewUrlRef.current)
    previewUrlRef.current = nextUrl
    setPreview(nextUrl)
  }

  useEffect(() => () => {
    if (previewUrlRef.current) URL.revokeObjectURL(previewUrlRef.current)
  }, [])
  const [uploading, setUploading] = useState(false)
  const [dragOver, setDragOver] = useState(false)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  const fetchCerts = async () => {
    setLoading(true)
    try {
      const data = await api.get('/api/certificates')
      setCerts(data || [])
    } catch (error) {
      console.error('Failed to load certificates:', error.message)
      setError(`Failed to load certificates: ${error.message}`)
    }
    setLoading(false)
  }

  useEffect(() => { fetchCerts() }, [])

  const handleFile = (f) => {
    if (!f) return
    setFile(f)
    replacePreview(URL.createObjectURL(f))
  }

  const handleUpload = async () => {
    if (!file) return
    setUploading(true)
    setError('')
    try {
      const url = await uploadImage(file)
      await api.post('/api/certificates', { Img: url })

      setFile(null); replacePreview(null)
    } catch (error) {
      console.error('Failed to upload certificate:', error)
      setError(`Failed to upload certificate: ${error.message}`)
    } finally {
      setUploading(false)
      fetchCerts()
    }
  }

  const deleteCert = async (id) => {
    if (!confirm('Delete this certificate?')) return
    setError('')
    try {
      await api.del(`/api/certificates/${id}`)
    } catch (error) {
      console.error('Failed to delete certificate:', error)
      setError(`Failed to delete certificate: ${error.message}`)
    }
    fetchCerts()
  }

  return (
    <div className="space-y-6">
      <div className="border-b border-line pb-5">
        <h1 className="text-xl font-medium tracking-tight2 text-ink">Certificates</h1>
        <p className="mt-1 text-xs text-quiet tabular-nums">
          {loading ? 'Loading' : `${certs.length} certificates total`}
        </p>
      </div>

      {error && (
        <p role="alert" className="border border-accent p-3 text-xs text-accent">
          {error}
        </p>
      )}

      <Card>
        <div className="p-5 sm:p-6 space-y-4">
          <h2 className="flex items-center gap-2 text-xs uppercase font-medium leading-none tracking-tighter text-quiet">
            <Plus className="w-3.5 h-3.5" aria-hidden="true" /> Upload certificate
          </h2>

          <label
            onDragOver={e => { e.preventDefault(); setDragOver(true) }}
            onDragLeave={() => setDragOver(false)}
            onDrop={e => { e.preventDefault(); setDragOver(false); handleFile(e.dataTransfer.files[0]) }}
            className={`flex min-h-[160px] w-full cursor-pointer flex-col items-center justify-center border border-dashed transition-colors duration-200 ${
              dragOver ? 'border-accent bg-surface-deep' : 'border-line-control bg-surface-deep hover:border-ink/70'
            }`}
          >
            {preview ? (
              <img src={preview} alt="Certificate preview" width={1280} height={920} className="max-h-40 w-auto object-contain p-2" />
            ) : (
              <div className="space-y-2 p-6 text-center">
                <ImageIcon className="mx-auto h-5 w-5 text-quiet" aria-hidden="true" />
                <p className="text-sm text-muted">Drag and drop, or click to choose a file</p>
                <p className="text-xs text-quiet">PNG, JPG, WEBP supported</p>
              </div>
            )}
            <input type="file" accept="image/*" onChange={e => handleFile(e.target.files[0])} className="hidden" />
          </label>

          {file && (
            <div className="flex flex-wrap items-center justify-between gap-3">
              <p className="flex-1 truncate text-xs text-quiet">{file.name}</p>
              <div className="flex shrink-0 gap-2">
                <button
                  type="button"
                  onClick={() => { setFile(null); replacePreview(null) }}
                  className="inline-flex h-11 items-center border border-line-control px-3 text-xs text-muted transition-colors duration-200 hover:border-ink/70 hover:text-ink"
                >
                  Clear
                </button>
                <button
                  type="button"
                  onClick={handleUpload}
                  disabled={uploading}
                  className="inline-flex h-11 items-center gap-2 border border-accent px-3 text-xs text-accent transition-colors duration-200 hover:bg-accentbright hover:border-accentbright hover:text-white disabled:cursor-not-allowed disabled:opacity-40"
                >
                  {uploading ? (
                    <span className="h-3.5 w-3.5 animate-spin rounded-full border border-line border-t-accent" />
                  ) : (
                    <Upload className="w-3.5 h-3.5" aria-hidden="true" />
                  )}
                  <span>{uploading ? 'Uploading' : 'Upload'}</span>
                </button>
              </div>
            </div>
          )}
        </div>
      </Card>

      {loading ? (
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 xl:grid-cols-4">
          {Array.from({ length: 8 }).map((_, i) => (
            <SkeletonCard key={i} />
          ))}
        </div>
      ) : certs.length === 0 ? (
        <Card>
          <div className="p-14 text-center">
            <Award className="mx-auto mb-3 h-8 w-8 text-quiet" aria-hidden="true" />
            <p className="text-xs text-quiet">No certificates yet.</p>
          </div>
        </Card>
      ) : (
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 xl:grid-cols-4">
          {certs.map(cert => (
            <CertCard key={cert.id} cert={cert} onDelete={deleteCert} />
          ))}
        </div>
      )}
    </div>
  )
}
