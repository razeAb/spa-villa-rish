// src/pages/VillaStayPage.jsx
import React from "react";
import { motion } from "framer-motion";
import { FaWhatsapp } from "react-icons/fa";
import { useLocale, isRtlLocale, pick } from "../context/LocaleContext.jsx";
import { useServices } from "../hooks/useServices";

const VILLA_SLUG = "villa-stay";

const sectionMotion = {
  initial: { opacity: 0, y: 35 },
  whileInView: { opacity: 1, y: 0 },
  viewport: { once: true, amount: 0.35 },
  transition: { duration: 0.6, ease: "easeOut" },
};

export default function VillaStayPage() {
  const WHATSAPP_LINK =
    "https://wa.me/972506290202?text=Hi%20Spa%20Rish%2C%20I%27m%20interested%20in%20the%20Villa%20overnight%20stay%20(₪1%2C300)%20for%20two.";

  const { locale } = useLocale();
  const { services, loading, error } = useServices();
  const isRtl = isRtlLocale(locale);
  const service = services.find((svc) => svc.slug === VILLA_SLUG);

  const copy = pick(
    {
      he: { eyebrow: "חבילות +", heading: "לינה בוילה", price: "₪1,300 — ללילה (לזוג)", cta: "שלחו וואטסאפ" },
      en: { eyebrow: "Packages +", heading: "Villa Overnight Stay", price: "₪1,300 — per night (for two)", cta: "WhatsApp Us" },
      ar: { eyebrow: "الباقات +", heading: "مبيت في الفيلا", price: "₪1,300 — لليلة (لشخصين)", cta: "راسلونا عبر واتساب" },
      ru: { eyebrow: "Пакеты +", heading: "Ночь на вилле", price: "₪1 300 — за ночь (на двоих)", cta: "Написать в WhatsApp" },
    },
    locale
  );

  if (!loading && !error && !service) return null;

  const heading = service?.translations?.[locale]?.title || service?.title || copy.heading;
  const price = service?.translations?.[locale]?.priceDisplay || service?.priceDisplay || copy.price;
  const description = service?.translations?.[locale]?.description || service?.description || "";
  const heroImage = service?.heroImage || "/spa-photos/villa-photo.jpeg";

  return (
    <motion.section
      {...sectionMotion}
      data-section="villa"
      id="villa-stay"
      className="relative isolate min-h-[100dvh] w-full overflow-hidden bg-cover bg-center bg-no-repeat text-white"
      style={{ backgroundImage: `url('${heroImage}')`, scrollMarginTop: "120px" }}
    >
      {/* Overlays */}
      <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/30 to-transparent" />
      <div className="absolute inset-0 bg-gradient-to-br from-black/30 via-transparent to-black/25" />
      <div className="absolute inset-0 bg-lines opacity-20" />

      {/* Edge lines */}
      <div className="pointer-events-none absolute inset-y-8 left-[3.5%] w-px bg-white/12 sm:left-[6%]" />
      <div className="pointer-events-none absolute inset-y-8 right-[3.5%] w-px bg-white/12 sm:right-[6%]" />

      {/* Content */}
      <div className="relative z-10 mx-auto flex min-h-[100dvh] w-full max-w-[1100px] items-center px-6 py-24 md:px-10">
        <div
          className={`max-w-[720px] drop-shadow-[0_2px_12px_rgba(0,0,0,0.35)] ${isRtl ? "text-right" : "text-left"}`}
          dir={isRtl ? "rtl" : "ltr"}
        >
          <p className={`mb-6 text-sm text-white/80 ${isRtl ? "tracking-[0.2em]" : "uppercase tracking-[0.35em]"}`}>{copy.eyebrow}</p>

          <h1 dir="auto" className="font-serif text-[42px] leading-[1.1] sm:text-[56px]">{heading}</h1>

          {description ? (
            <p dir="auto" className="mt-6 text-lg leading-relaxed text-white/90 whitespace-pre-line drop-shadow-[0_2px_10px_rgba(0,0,0,0.6)]">
              {description}
            </p>
          ) : null}

          <p dir="auto" className="mt-8 text-lg italic">{price}</p>

          {/* WhatsApp CTA (no standard booking button) */}
          <a
            href={WHATSAPP_LINK}
            target="_blank"
            rel="noreferrer"
            className={`mt-8 inline-flex items-center gap-3 rounded-full border border-white/25 bg-white/10 px-5 py-3 text-sm ring-1 ring-white/10 backdrop-blur transition hover:bg-white/15 ${
              isRtl ? "justify-center" : "tracking-widest"
            }`}
          >
            <FaWhatsapp className="text-base" />
            {copy.cta}
          </a>
        </div>
      </div>
    </motion.section>
  );
}
