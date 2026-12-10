export default function MovingBorder({
  children,
  className = "",
  innerClassName = "",
  as: Component = "button",
  ...props
}) {
  return (
    <Component
      className={`inline-flex items-center justify-center gap-2 rounded-panel border border-accent px-5 py-2.5 text-sm font-medium text-accent transition-colors duration-200 ease-craft hover:bg-accentbright hover:border-accentbright hover:text-white disabled:cursor-not-allowed disabled:opacity-40 ${className} ${innerClassName}`}
      {...props}
    >
      {children}
    </Component>
  );
}
