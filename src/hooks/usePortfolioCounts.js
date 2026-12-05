import { useEffect, useState } from "react";
import { api } from "../api";

/**
 * Menghitung jumlah proyek (yang dipublikasikan) dan sertifikat dari API lokal.
 * Cache localStorage dipakai sebagai nilai awal agar angka tidak "berkedip"
 * dari 0 saat halaman dibuka, dan sebagai fallback ketika jaringan gagal.
 */
export default function usePortfolioCounts() {
  const readCachedNumber = (key) => {
    try {
      const parsed = JSON.parse(localStorage.getItem(key) || "[]");
      return Array.isArray(parsed) ? parsed.length : 0;
    } catch {
      return 0;
    }
  };

  const [projectCount, setProjectCount] = useState(() => readCachedNumber("projects"));
  const [certificateCount, setCertificateCount] = useState(() =>
    readCachedNumber("certificates")
  );
  const [isLive, setIsLive] = useState(false);

  useEffect(() => {
    let cancelled = false;

    const fetchCounts = async () => {
      try {
        const counts = await api.get("/api/counts");
        if (cancelled) return;
        setProjectCount(counts.projects ?? 0);
        setCertificateCount(counts.certificates ?? 0);
        setIsLive(true);
      } catch {
        // Fetch gagal (offline / server belum jalan): cache tetap dipakai.
        setIsLive(false);
      }
    };

    fetchCounts();

    const refreshFromCache = () => {
      setProjectCount(readCachedNumber("projects"));
      setCertificateCount(readCachedNumber("certificates"));
    };

    window.addEventListener("portfolioDataUpdated", refreshFromCache);
    // Sinkron antar-tab: tab lain yang memperbarui cache akan memicu event ini.
    window.addEventListener("storage", refreshFromCache);
    return () => {
      cancelled = true;
      window.removeEventListener("portfolioDataUpdated", refreshFromCache);
      window.removeEventListener("storage", refreshFromCache);
    };
  }, []);

  return { projectCount, certificateCount, isLive };
}
