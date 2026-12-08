import { useState, useEffect, useCallback, memo } from "react"
import { Helmet } from "react-helmet-async"
import { Github, Linkedin, Instagram, Mail, ExternalLink } from "lucide-react"
import { useReducedMotion } from "framer-motion"
import { BlurText } from "../components/ui/ShinyText"

const MainTitle = memo(() => (
  <h1 className="text-5xl sm:text-6xl lg:text-7xl font-semibold tracking-tightest text-ink">
    <BlurText text="Frontend" />
    <span className="block mt-1 text-quiet font-light">Developer</span>
  </h1>
));
MainTitle.displayName = "MainTitle";

const TechStack = memo(({ tech }) => (
  <span className="hidden sm:inline-flex items-center rounded-chip border border-line px-3 py-1 text-xs uppercase tracking-[0.12em] text-muted">
    {tech}
  </span>
));
TechStack.displayName = "TechStack";

const CTAButton = memo(({ href, text, icon: Icon, variant = "line" }) =>
  variant === "accent" ? (
    <a
      href={href}
      className="inline-flex h-11 w-[160px] items-center justify-center gap-2 rounded-panel border border-accent text-sm font-medium text-accent transition-colors duration-200 ease-craft hover:border-accent-warm hover:text-accent-warm"
    >
      {Icon && <Icon className="w-4 h-4" />}
      <span>{text}</span>
    </a>
  ) : (
    <a
      href={href}
      className="inline-flex h-11 w-[160px] items-center justify-center gap-2 rounded-panel border border-line text-sm font-medium text-muted transition-colors duration-200 ease-craft hover:border-ink/40 hover:text-ink"
    >
      {Icon && <Icon className="w-4 h-4" />}
      <span>{text}</span>
    </a>
  )
);
CTAButton.displayName = "CTAButton";

const SocialLink = memo(({ icon: Icon, link, label }) => (
  <a
    href={link}
    target="_blank"
    rel="noopener noreferrer"
    aria-label={label}
    className="inline-flex h-11 w-11 items-center justify-center rounded-panel border border-line text-muted transition-colors duration-200 ease-craft hover:border-ink/40 hover:text-ink"
  >
    <Icon className="w-4 h-4" />
  </a>
));
SocialLink.displayName = "SocialLink";

const TYPING_SPEED = 100;
const ERASING_SPEED = 50;
const PAUSE_DURATION = 2000;
const WORDS = ["Network & Telecom Student", "Tech Enthusiast"];
const TECH_STACK = ["React", "Javascript", "Node.js", "Tailwind"];
const SOCIAL_LINKS = [
  { icon: Github, link: "https://discord.com/users/879164703878807612", label: "GitHub Profile" },
  { icon: Linkedin, link: "https://discord.com/users/879164703878807612", label: "LinkedIn Profile" },
  { icon: Instagram, link: "https://discord.com/users/879164703878807612", label: "Instagram Profile" },
];

const Home = () => {
  const reduced = useReducedMotion();
  const [text, setText] = useState("")
  const [isTyping, setIsTyping] = useState(true)
  const [wordIndex, setWordIndex] = useState(0)
  const [charIndex, setCharIndex] = useState(0)

  const handleTyping = useCallback(() => {
    if (isTyping) {
      if (charIndex < WORDS[wordIndex].length) {
        setText(prev => prev + WORDS[wordIndex][charIndex]);
        setCharIndex(prev => prev + 1);
      } else {
        setTimeout(() => setIsTyping(false), PAUSE_DURATION);
      }
    } else {
      if (charIndex > 0) {
        setText(prev => prev.slice(0, -1));
        setCharIndex(prev => prev - 1);
      } else {
        setWordIndex(prev => (prev + 1) % WORDS.length);
        setIsTyping(true);
      }
    }
  }, [charIndex, isTyping, wordIndex]);

  useEffect(() => {
    if (reduced) {
      setText(WORDS[0])
      return undefined
    }
    const timeout = setTimeout(handleTyping, isTyping ? TYPING_SPEED : ERASING_SPEED);
    return () => clearTimeout(timeout);
  }, [handleTyping, isTyping, reduced]);

  return (
    <>
      <Helmet>
        <title>Maceng | Frontend Web Developer</title>
        <meta name="description" content="Website resmi Maceng, Front-End Web Developer. Saya berfokus pada penciptaan pengalaman digital yang menarik dan selalu berupaya memberikan solusi terbaik dalam setiap proyek yang saya kerjakan." />
        <meta name="robots" content="index, follow" />
        <link rel="canonical" href="https://maceng.my.id" />
        <meta property="og:title" content="Maceng | Frontend Web Developer" />
        <meta property="og:description" content="Website resmi dan portofolio Maceng, Front-End Web Developer." />
        <meta property="og:url" content="https://maceng.my.id" />
        <meta property="og:type" content="website" />
        <script type="application/ld+json">{`
          {
            "@context": "https://schema.org",
            "@type": "Person",
            "name": "Maceng",
            "jobTitle": "Frontend Developer",
            "url": "https://maceng.my.id",
            "sameAs": [
              "https://discord.com/users/879164703878807612"
            ]
          }
        `}</script>
      </Helmet>

      <section
        className="min-h-screen bg-surface px-[5%] lg:px-[10%] flex items-center"
        id="Home"
      >
        <div className="mx-auto w-full max-w-6xl grid gap-12 lg:grid-cols-[minmax(0,1fr)_minmax(0,0.85fr)] lg:items-center py-24">
          <div className="space-y-8">
            <p className="text-xs uppercase tracking-[0.16em] text-quiet">
              Portfolio / 2026
            </p>

            <MainTitle />

            <div className="flex h-7 items-center border-l border-line pl-3">
              <span className="text-base text-muted">
                {text}
              </span>
            </div>

            <p className="max-w-xl text-base text-muted leading-relaxed">
              Menciptakan Website Yang Inovatif, Fungsional, dan User-Friendly untuk Solusi Digital.
            </p>

            <div className="flex flex-wrap gap-2">
              {TECH_STACK.map((tech) => (
                <TechStack key={tech} tech={tech} />
              ))}
            </div>

            <div className="flex flex-wrap gap-3">
              <CTAButton href="#Portofolio" text="Projects" icon={ExternalLink} variant="accent" />
              <CTAButton href="#Contact" text="Contact" icon={Mail} />
            </div>

            <div className="hidden sm:flex gap-3">
              {SOCIAL_LINKS.map((social) => (
                <SocialLink key={social.label} {...social} />
              ))}
            </div>
          </div>

          <div className="relative w-full border border-line rounded-panel overflow-hidden">
            <video
              poster="Animation1-poster.jpg"
              width={800}
              height={800}
              autoPlay={!reduced}
              muted
              loop
              playsInline
              preload="metadata"
              aria-label="Developer Animation"
              className="w-full h-auto object-cover"
            >
              <source src="Animation1.webm" type="video/webm" />
              <source src="Animation1.mp4" type="video/mp4" />
            </video>
          </div>
        </div>
      </section>
    </>
  );
};

export default memo(Home);
