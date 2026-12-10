import { Code, Award, RefreshCw, CloudOff } from "lucide-react";

/**
 * State UI untuk panel Projects & Certificates di Portofolio.
 * Skeleton saat memuat, error state saat fetch gagal, empty state saat
 * fetch sukses tapi tidak ada data (R-27).
 */

function PanelHeading({ icon, title, message }) {
  return (
    <div className="border border-line bg-surface px-6 py-10 text-center">
      <div className="mx-auto mb-4 flex h-10 w-10 items-center justify-center border border-line text-quiet">
        {icon}
      </div>
      <h3 className="mb-1 text-base font-medium tracking-tight2 text-ink">{title}</h3>
      <p className="mx-auto max-w-md text-sm text-quiet">{message}</p>
    </div>
  );
}

function RetryButton({ onRetry }) {
  if (!onRetry) return null;
  return (
    <div className="mt-4 flex justify-center">
      <button
        type="button"
        onClick={onRetry}
        className="inline-flex h-11 items-center gap-2 border border-line px-4 text-xs uppercase font-medium leading-none tracking-tighter text-muted transition-colors duration-200 ease-craft hover:border-ink/40 hover:text-ink"
      >
        <RefreshCw className="w-3.5 h-3.5" aria-hidden="true" />
        Coba Lagi
      </button>
    </div>
  );
}

export function PortfolioSkeleton({ variant = "projects" }) {
  const isCertificates = variant === "certificates";
  return (
    <div className="w-full" role="status" aria-live="polite" aria-label="Memuat data">
      <div className={`grid gap-4 ${isCertificates ? "md:grid-cols-3" : "md:grid-cols-2 2xl:grid-cols-3"}`}>
        {Array.from({ length: isCertificates ? 3 : 4 }).map((_, i) => (
          <div key={i} className="border border-line bg-surface p-5">
            <div
              className={`w-full bg-line-soft animate-pulse ${
                isCertificates ? "aspect-[16/11.5]" : "aspect-[16/8]"
              }`}
            />
            <div className="mt-4 h-4 w-3/4 bg-line-soft animate-pulse" />
            <div className="mt-2 h-3 w-11/12 bg-line-soft animate-pulse" />
            <div className="mt-1.5 h-3 w-5/12 bg-line-soft animate-pulse" />
          </div>
        ))}
      </div>
    </div>
  );
}

export function PortfolioEmpty({ variant = "projects" }) {
  const isCertificates = variant === "certificates";
  return (
    <PanelHeading
      icon={
        isCertificates ? (
          <Award className="w-5 h-5" aria-hidden="true" />
        ) : (
          <Code className="w-5 h-5" aria-hidden="true" />
        )
      }
      title={isCertificates ? "Belum Ada Sertifikat" : "Belum Ada Proyek"}
      message={
        isCertificates
          ? "Sertifikat akan ditampilkan di sini begitu tersedia. Silakan cek kembali nanti."
          : "Proyek akan ditampilkan di sini begitu tersedia. Silakan cek kembali nanti."
      }
    />
  );
}

export function PortfolioError({ variant = "projects", onRetry }) {
  const isCertificates = variant === "certificates";
  return (
    <div>
      <PanelHeading
        icon={<CloudOff className="w-5 h-5" aria-hidden="true" />}
        title={isCertificates ? "Gagal Memuat Sertifikat" : "Gagal Memuat Proyek"}
        message="Terjadi kendala saat mengambil data. Periksa koneksi internet Anda lalu coba lagi."
      />
      <RetryButton onRetry={onRetry} />
    </div>
  );
}
