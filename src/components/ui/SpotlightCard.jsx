export default function SpotlightCard({
  children,
  className = "",
  as: Component = "div",
  ...props
}) {
  return (
    <Component
      className={`relative rounded-panel border border-line bg-surface transition-colors duration-200 ease-craft hover:border-ink/35 ${className}`}
      {...props}
    >
      {children}
    </Component>
  );
}
