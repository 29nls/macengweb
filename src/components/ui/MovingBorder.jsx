export default function MovingBorder({
  children,
  className = "",
  innerClassName = "",
  as: Component = "button",
  ...props
}) {
  return (
    <Component
      className={`group/mb relative inline-flex overflow-hidden rounded-xl p-[1px] transition-transform duration-300 active:scale-[0.98] ${className}`}
      {...props}
    >
      <span
        aria-hidden="true"
        className="pointer-events-none absolute inset-[-100%] animate-border-spin bg-[conic-gradient(from_90deg_at_50%_50%,#6366f1_0%,#a855f7_35%,transparent_60%,#6366f1_100%)] opacity-75 transition-opacity duration-300 group-hover/mb:opacity-100"
      />
      <span
        className={`relative z-10 inline-flex h-full w-full items-center justify-center gap-2 rounded-[11px] bg-[#06041a]/95 px-5 py-2.5 text-sm font-medium text-white backdrop-blur-xl transition-colors duration-300 group-hover/mb:bg-[#0b0828] ${innerClassName}`}
      >
        {children}
      </span>
    </Component>
  );
}
