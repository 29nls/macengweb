import { motion } from "framer-motion";

export function ShinyText({ text, className = "" }) {
  return (
    <span
      className={`inline-block bg-[length:220%_100%] bg-clip-text text-transparent animate-shiny-sweep ${className}`}
      style={{
        backgroundImage:
          "linear-gradient(110deg, #818cf8 0%, #c084fc 35%, #ffffff 50%, #c084fc 65%, #818cf8 100%)",
      }}
    >
      {text}
    </span>
  );
}

export function BlurText({ text, className = "", delay = 0 }) {
  return (
    <motion.span
      initial={{ opacity: 0, filter: "blur(10px)", y: 12 }}
      animate={{ opacity: 1, filter: "blur(0px)", y: 0 }}
      transition={{ duration: 0.65, delay, ease: [0.22, 1, 0.36, 1] }}
      className={`inline-block ${className}`}
    >
      {text}
    </motion.span>
  );
}
