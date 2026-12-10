const TechStackIcon = ({ TechStackIcon: IconSrc, Language, count }) => {
  const label = (
    <span className="text-xs uppercase font-medium leading-none tracking-tighter text-muted group-hover:text-ink transition-colors duration-200">
      {Language}
    </span>
  );

  // Bahasa tanpa aset ikon tampil sebagai chip teks, bukan kotak kosong.
  if (!IconSrc) {
    return (
      <div className="group flex flex-col items-center justify-center gap-2 border border-line bg-surface px-4 py-6 transition-colors duration-200 ease-craft hover:border-ink/40">
        {label}
        {typeof count === "number" && (
          <span className="text-[11px] tabular-nums text-quiet">{count} repos</span>
        )}
      </div>
    );
  }

  return (
    <div className="group flex flex-col items-center justify-center gap-3 border border-line bg-surface p-6 transition-colors duration-200 ease-craft hover:border-ink/40">
      <img
        src={IconSrc}
        alt=""
        loading="lazy"
        decoding="async"
        width={64}
        height={64}
        className="h-14 w-14 object-contain md:h-16 md:w-16"
      />
      {label}
      {typeof count === "number" && (
        <span className="text-[11px] tabular-nums text-quiet">{count} repos</span>
      )}
    </div>
  );
};

export default TechStackIcon;
