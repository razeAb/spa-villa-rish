import { motion } from "framer-motion";
import { Link } from "react-router-dom";
import { useLocale, isRtlLocale, pick } from "../context/LocaleContext.jsx";
import { useServices } from "../hooks/useServices";
import { getFeaturedPackages } from "../utils/featuredPackages";

const COPY = {
  he: { kicker: "חבילות +", cta: "שריין מקום" },
  en: { kicker: "Packages +", cta: "Book Now" },
  ar: { kicker: "الباقات +", cta: "احجز الآن" },
  ru: { kicker: "Пакеты +", cta: "Забронировать" },
};

const sectionMotion = {
  initial: { opacity: 0, y: 35 },
  whileInView: { opacity: 1, y: 0 },
  viewport: { once: true, amount: 0.35 },
  transition: { duration: 0.6, ease: "easeOut" },
};

function FeaturedPackageSection({ service, locale, isRtl, copy }) {
  const title = service.translations?.[locale]?.title || service.title;
  const price = service.translations?.[locale]?.priceDisplay || service.priceDisplay;
  const description = service.translations?.[locale]?.description || service.description || "";
  const image = service.heroImage || "/photos/spa-home.jpg";

  return (
    <motion.section
      {...sectionMotion}
      data-section={`package-${service.slug}`}
      id={`package-${service.slug}`}
      className="relative isolate min-h-[100dvh] w-full overflow-hidden bg-cover bg-center bg-no-repeat text-white"
      style={{ backgroundImage: `url('${image}')`, scrollMarginTop: "120px" }}
    >
      <div className="absolute inset-0 bg-gradient-to-t from-black/65 via-black/20 to-transparent" />
      <div className="absolute inset-0 bg-gradient-to-br from-black/30 via-transparent to-black/20" />
      <div className="absolute inset-0 bg-lines opacity-20" />
      <div className="pointer-events-none absolute inset-y-8 left-[3.5%] w-px bg-white/15 sm:left-[6%]" />
      <div className="pointer-events-none absolute inset-y-8 right-[3.5%] w-px bg-white/15 sm:right-[6%]" />

      <div className="relative z-10 mx-auto flex min-h-[100dvh] w-full max-w-[1100px] items-center px-6 py-24 md:px-10">
        <div
          className={`max-w-[680px] drop-shadow-[0_2px_12px_rgba(0,0,0,0.35)] ${isRtl ? "text-right" : "text-left"}`}
          dir={isRtl ? "rtl" : "ltr"}
        >
          <p className={`mb-6 text-sm text-white/85 ${isRtl ? "tracking-[0.25em]" : "uppercase tracking-[0.35em]"}`}>
            {copy.kicker}
          </p>

          <h2 dir="auto" className="font-serif text-[42px] leading-[1.1] sm:text-[56px]">{title}</h2>

          {description ? (
            <p dir="auto" className="mt-6 text-lg leading-relaxed text-white/90 whitespace-pre-line drop-shadow-[0_2px_10px_rgba(0,0,0,0.6)]">
              {description}
            </p>
          ) : null}

          {price ? <p dir="auto" className="mt-8 text-lg italic">{price}</p> : null}

          <Link
            to={{ pathname: "/booking", search: `?serviceSlug=${encodeURIComponent(service.slug)}` }}
            state={{ serviceSlug: service.slug }}
            className={`mt-8 inline-flex items-center gap-2 rounded-md border border-white/30 bg-white/10 px-6 py-3 text-sm ring-1 ring-white/10 backdrop-blur transition hover:bg-white/15 ${
              isRtl ? "" : "tracking-widest"
            }`}
          >
            {copy.cta}
          </Link>
        </div>
      </div>
    </motion.section>
  );
}

export default function FeaturedPackages() {
  const { locale } = useLocale();
  const { services } = useServices();
  const isRtl = isRtlLocale(locale);
  const copy = pick(COPY, locale);

  const featured = getFeaturedPackages(services);

  return (
    <div id="packages" style={{ scrollMarginTop: "80px" }}>
      {featured.map((service) => (
        <FeaturedPackageSection key={service._id} service={service} locale={locale} isRtl={isRtl} copy={copy} />
      ))}
    </div>
  );
}
