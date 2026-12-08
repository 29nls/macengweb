const TechStackIcon = ({ TechStackIcon: IconSrc, Language }) => {
  return (
    <div className="group flex flex-col items-center justify-center gap-3 border border-line bg-surface p-6 transition-colors duration-200 ease-craft hover:border-ink/40">
      <img
        src={IconSrc}
        alt={`${Language} icon`}
        loading="lazy"
        decoding="async"
        width={64}
        height={64}
        className="h-14 w-14 md:h-16 md:w-16 object-contain"
      />
      <span className="text-xs uppercase tracking-[0.12em] text-muted group-hover:text-ink transition-colors duration-200">
        {Language}
      </span>
    </div>
  );
};

export default TechStackIcon;
