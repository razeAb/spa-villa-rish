import { useEffect, useRef, useState } from "react";
import { FaChevronUp, FaFacebookF, FaGlobe, FaInstagram, FaWhatsapp } from "react-icons/fa";
import { LOCALES, useLocale } from "../context/LocaleContext.jsx";

const WHATSAPP_LINK = "https://wa.me/972506290202";
const INSTAGRAM_LINK = "https://www.instagram.com/sparish__";
const FACEBOOK_LINK = "https://www.facebook.com/share/17kXvw9eKh/";

export default function FloatingActions() {
  const { locale, setLocale } = useLocale();
  const [open, setOpen] = useState(false);
  const menuRef = useRef(null);
  const current = LOCALES.find((l) => l.code === locale) || LOCALES[0];

  useEffect(() => {
    if (!open) return undefined;
    const handleClick = (event) => {
      if (menuRef.current && !menuRef.current.contains(event.target)) setOpen(false);
    };
    const handleKey = (event) => {
      if (event.key === "Escape") setOpen(false);
    };
    document.addEventListener("mousedown", handleClick);
    document.addEventListener("keydown", handleKey);
    return () => {
      document.removeEventListener("mousedown", handleClick);
      document.removeEventListener("keydown", handleKey);
    };
  }, [open]);

  return (
    <>
      <div ref={menuRef} className="fixed bottom-6 left-6 z-40" dir="ltr">
        {open ? (
          <ul
            role="listbox"
            aria-label="Language"
            className="absolute bottom-full left-0 mb-2 min-w-[140px] overflow-hidden rounded-xl border border-white/20 bg-white/95 py-1 text-sm text-black shadow-lg shadow-black/30"
          >
            {LOCALES.map((l) => (
              <li key={l.code}>
                <button
                  type="button"
                  role="option"
                  aria-selected={l.code === locale}
                  lang={l.code}
                  onClick={() => {
                    setLocale(l.code);
                    setOpen(false);
                  }}
                  className={`block w-full px-4 py-2 text-start transition hover:bg-black/5 ${
                    l.code === locale ? "font-semibold" : ""
                  }`}
                >
                  {l.label}
                </button>
              </li>
            ))}
          </ul>
        ) : null}
        <button
          type="button"
          onClick={() => setOpen((prev) => !prev)}
          aria-haspopup="listbox"
          aria-expanded={open}
          aria-label="Language"
          className="flex items-center gap-2 rounded-full border border-white/30 bg-white/95 px-3 py-1.5 text-xs font-medium text-black shadow-lg shadow-black/30 transition hover:bg-white"
        >
          <FaGlobe className="text-[13px]" />
          <span lang={current.code}>{current.label}</span>
          <FaChevronUp className={`text-[10px] transition ${open ? "rotate-0" : "rotate-180"}`} />
        </button>
      </div>

      <a
        href={WHATSAPP_LINK}
        target="_blank"
        rel="noreferrer"
        aria-label="WhatsApp"
        className="fixed bottom-6 right-6 z-40 grid h-12 w-12 place-items-center rounded-full bg-black/80 text-white shadow-xl ring-1 ring-white/15 transition hover:scale-105"
      >
        <FaWhatsapp className="text-[18px]" />
        <span className="absolute bottom-[6px] right-[6px] h-3 w-3 rounded-full bg-emerald-500 ring-2 ring-black" />
      </a>

      <div className="fixed bottom-6 right-20 z-40 flex items-center gap-2">
        <a
          href={INSTAGRAM_LINK}
          target="_blank"
          rel="noreferrer"
          aria-label="Instagram"
          className="grid h-10 w-10 place-items-center rounded-full bg-white/90 text-black shadow-lg shadow-black/30 ring-1 ring-black/10 transition hover:scale-105"
        >
          <FaInstagram className="text-[16px]" />
        </a>
        <a
          href={FACEBOOK_LINK}
          target="_blank"
          rel="noreferrer"
          aria-label="Facebook"
          className="grid h-10 w-10 place-items-center rounded-full bg-white/90 text-black shadow-lg shadow-black/30 ring-1 ring-black/10 transition hover:scale-105"
        >
          <FaFacebookF className="text-[15px]" />
        </a>
      </div>
    </>
  );
}
