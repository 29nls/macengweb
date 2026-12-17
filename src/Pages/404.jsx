import { useNavigate, Link } from 'react-router-dom';
import { Home, ArrowLeft } from 'lucide-react';
import SeoHead from '../components/SeoHead';

export default function NotFoundPage() {
  const navigate = useNavigate();

  return (
    <>
      <SeoHead
        title="Halaman Tidak Ditemukan | Maceng"
        description="Halaman yang Anda cari tidak tersedia di Maceng. Kembali ke beranda atau lihat portofolio."
        canonical={null}
        robots="noindex, follow"
        jsonLd={null}
      />
      <main id="main-content" className="flex min-h-screen items-center justify-center bg-surface px-[3%]">
      <div className="w-full max-w-xl border border-line bg-surface p-8 space-y-6 text-center">
        <p className="text-xs uppercase font-medium leading-none tracking-tighter text-quiet">Error 404</p>
        <h1 className="text-3xl md:text-4xl font-medium tracking-tightest text-ink">
          Halaman tidak ditemukan
        </h1>
        <p className="text-sm text-muted leading-relaxed">
          Halaman yang Anda cari mungkin telah dipindahkan, dihapus, atau tidak pernah ada.
        </p>

        <div className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-2">
          <button
            type="button"
            onClick={() => (window.history.state?.idx > 0 ? navigate(-1) : navigate('/'))}
            className="inline-flex h-11 items-center justify-center gap-2 border border-line px-5 text-sm font-medium text-muted transition-colors duration-200 ease-craft hover:border-ink/40 hover:text-ink"
          >
            <ArrowLeft className="w-4 h-4" aria-hidden="true" />
            <span>Kembali</span>
          </button>

          <Link
            to="/"
            className="inline-flex h-11 items-center justify-center gap-2 border border-accent px-5 text-sm font-medium text-accent transition-colors duration-200 ease-craft hover:bg-accentbright hover:border-accentbright hover:text-white"
          >
            <Home className="w-4 h-4" aria-hidden="true" />
            <span>Beranda</span>
          </Link>
        </div>
      </div>
      </main>
    </>
  );
}
