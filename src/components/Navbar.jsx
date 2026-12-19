import { useEffect, useRef, useState } from "react";
import { Menu, X } from "lucide-react";
import useSiteSettings from "../site/settingsStore";

const NAV_ITEMS = [
    { href: "#Home", label: "Home" },
    { href: "#About", label: "About" },
    { href: "#Portofolio", label: "Portfolio" },
    { href: "#Contact", label: "Contact" },
];

const Navbar = () => {
    const siteName = useSiteSettings().brand.siteName;
    const [isOpen, setIsOpen] = useState(false);
    const menuButtonRef = useRef(null);

    useEffect(() => {
        if (!isOpen) return undefined;
        const onKeyDown = (event) => {
            if (event.key !== "Escape") return;
            setIsOpen(false);
            menuButtonRef.current?.focus();
        };
        window.addEventListener("keydown", onKeyDown);
        return () => window.removeEventListener("keydown", onKeyDown);
    }, [isOpen]);

    // Di halaman lain (mis. /about, /cv) target #ID tidak ada, jadi tautan
    // diarahkan kembali ke beranda alih-alih berhenti diam.
    const scrollToSection = (e, href) => {
        e.preventDefault();
        const section = document.querySelector(href);
        if (section) {
            const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
            section.scrollIntoView({ behavior: reduced ? "auto" : "smooth", block: "start" });
        } else if (window.location.pathname !== "/") {
            window.location.assign(`/${href}`);
            return;
        }
        setIsOpen(false);
    };

    return (
        <nav
            aria-label="Main navigation"
            className="fixed inset-x-0 top-0 z-50 border-b border-line-soft bg-surface-deep px-[3%] lg:px-[14%]"
        >
            <div className="relative flex h-14 items-center justify-between pl-1 pr-2 text-ink">
                {siteName ? (
                    <a
                        href="#Home"
                        onClick={(e) => scrollToSection(e, "#Home")}
                        className="inline-flex h-11 min-w-11 items-center font-display text-base font-bold tracking-tight2 text-ink"
                    >
                        {siteName}
                    </a>
                ) : (
                    <span aria-hidden="true" />
                )}

                <div className="hidden items-center gap-1 md:flex">
                    {NAV_ITEMS.map((item) => (
                        <a
                            key={item.label}
                            href={item.href}
                            onClick={(e) => scrollToSection(e, item.href)}
                            className="inline-flex h-11 min-w-11 items-center justify-center px-3 font-display text-xs font-extrabold uppercase leading-none tracking-tight2 text-muted transition-colors duration-200 ease-craft hover:text-accent"
                        >
                            {item.label}
                        </a>
                    ))}
                    <a
                        href="/cv"
                        className="inline-flex h-11 min-w-11 items-center justify-center px-3 font-display text-xs font-extrabold uppercase leading-none tracking-tight2 text-accent transition-colors duration-200 ease-craft hover:text-accentbright"
                    >
                        CV
                    </a>
                </div>

                <button
                    ref={menuButtonRef}
                    type="button"
                    onClick={() => setIsOpen((v) => !v)}
                    aria-label={isOpen ? "Close menu" : "Open menu"}
                    aria-expanded={isOpen}
                    aria-controls="mobile-nav"
                    className="inline-flex h-11 w-11 items-center justify-center rounded-full border border-line-control text-ink transition-colors duration-200 ease-craft hover:border-accent hover:text-accent md:hidden"
                >
                    {isOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
                </button>
            </div>

            {isOpen && (
                <div
                    id="mobile-nav"
                    className="mt-2 rounded-panel border border-line bg-surface-deep px-5 py-2 text-ink shadow-card md:hidden"
                >
                    <div className="flex flex-col">
                        {NAV_ITEMS.map((item) => (
                            <a
                                key={item.label}
                                href={item.href}
                                onClick={(e) => scrollToSection(e, item.href)}
                                className="flex min-h-11 items-center border-b border-line-soft font-display text-sm font-bold uppercase tracking-tight2 text-muted transition-colors duration-200 ease-craft hover:text-accent"
                            >
                                {item.label}
                            </a>
                        ))}
                        <a
                            href="/cv"
                            onClick={() => setIsOpen(false)}
                            className="flex min-h-11 items-center font-display text-sm font-bold uppercase tracking-tight2 text-accent transition-colors duration-200 ease-craft hover:text-accentbright"
                        >
                            CV
                        </a>
                    </div>
                </div>
            )}
        </nav>
    );
};

export default Navbar;
