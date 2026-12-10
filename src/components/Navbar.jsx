import { useState, useEffect } from "react";
import { Menu, X } from "lucide-react";
import useSiteSettings from "../site/settingsStore";

const NAV_ITEMS = [
    { href: "#Home", label: "Home" },
    { href: "#About", label: "About" },
    { href: "#Portofolio", label: "Portofolio" },
    { href: "#Contact", label: "Contact" },
];

const Navbar = () => {
    const siteName = useSiteSettings().brand.siteName;
    const [isOpen, setIsOpen] = useState(false);
    const [scrolled, setScrolled] = useState(false);

    useEffect(() => {
        const onScroll = () => setScrolled(window.scrollY > 8);
        window.addEventListener("scroll", onScroll, { passive: true });
        onScroll();
        return () => window.removeEventListener("scroll", onScroll);
    }, []);

    const scrollToSection = (e, href) => {
        e.preventDefault();
        const section = document.querySelector(href);
        if (section) {
            section.scrollIntoView({ behavior: "smooth", block: "start" });
        }
        setIsOpen(false);
    };

    return (
        <nav
            className={`fixed inset-x-0 top-0 z-50 border-b transition-colors duration-200 ease-craft ${
                scrolled || isOpen
                    ? "border-line bg-surface-deep/95 backdrop-blur-sm"
                    : "border-transparent bg-transparent"
            }`}
        >
            <div className="flex h-16 items-center justify-between px-[3%] lg:px-[14%]">
                {siteName ? (
                    <a
                        href="#Home"
                        onClick={(e) => scrollToSection(e, "#Home")}
                        className="inline-flex h-11 min-w-11 items-center justify-center text-base font-medium tracking-tight2 text-ink"
                    >
                        {siteName}
                    </a>
                ) : (
                    <span aria-hidden="true" />
                )}

                <div className="hidden items-center gap-6 md:flex">
                    {NAV_ITEMS.map((item) => (
                        <a
                            key={item.label}
                            href={item.href}
                            onClick={(e) => scrollToSection(e, item.href)}
                            className="inline-flex h-11 min-w-11 items-center justify-center text-xs uppercase font-medium leading-none tracking-tighter text-muted transition-colors duration-200 ease-craft hover:text-ink"
                        >
                            {item.label}
                        </a>
                    ))}
                    <a
                        href="/cv"
                        className="inline-flex h-11 min-w-11 items-center justify-center text-xs uppercase font-medium leading-none tracking-tighter text-accent transition-colors duration-200 ease-craft hover:text-accent-warm"
                    >
                        CV
                    </a>
                </div>

                <button
                    type="button"
                    onClick={() => setIsOpen((v) => !v)}
                    aria-label={isOpen ? "Tutup menu" : "Buka menu"}
                    aria-expanded={isOpen}
                    aria-controls="mobile-nav"
                    className="inline-flex h-11 w-11 items-center justify-center border border-line text-muted transition-colors duration-200 hover:border-ink/40 hover:text-ink md:hidden"
                >
                    {isOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
                </button>
            </div>

            {isOpen && (
                <div id="mobile-nav" className="border-t border-line bg-surface-deep md:hidden">
                    <div className="flex flex-col px-[3%] py-1">
                        {NAV_ITEMS.map((item) => (
                            <a
                                key={item.label}
                                href={item.href}
                                onClick={(e) => scrollToSection(e, item.href)}
                                className="border-b border-line-soft py-3 text-sm uppercase tracking-tight2 text-muted transition-colors duration-200 hover:text-ink"
                            >
                                {item.label}
                            </a>
                        ))}
                        <a
                            href="/cv"
                            onClick={() => setIsOpen(false)}
                            className="py-3 text-sm uppercase tracking-tight2 text-accent transition-colors duration-200 hover:text-accent-warm"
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
