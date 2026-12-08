import { motion, useReducedMotion } from "framer-motion";

export function ShinyText({ text, className = "" }) {
  return <span className={`inline-block tracking-tight2 ${className}`}>{text}</span>;
}

export function BlurText({ text, className = "", delay = 0 }) {
  const reduced = useReducedMotion();

  if (reduced) {
    return <span className={`inline-block ${className}`}>{text}</span>;
  }

  return (
    <motion.span
      initial={{ opacity: 0, filter: "blur(8px)", y: 10 }}
      animate={{ opacity: 1, filter: "blur(0px)", y: 0 }}
      transition={{ duration: 0.42, delay, ease: [0.22, 1, 0.36, 1] }}
      className={`inline-block ${className}`}
    >
      {text}
    </motion.span>
  );
}
