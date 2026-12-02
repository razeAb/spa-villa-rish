import { motion } from "framer-motion";
import { useLocale, isRtlLocale, pick } from "../context/LocaleContext.jsx";

const COPY = {
  he: {
    headingLine1: "ספא ריש",
    headingLine2: "חוויית חמאם יוקרתית, טיפולי ספא פרטיים ואירוח וילה מפנק",
    headingLine3:
      "מתחם ספא בוטיק סגור לפרטיות מלאה לזוגות, לקבוצות קטנות, אירועי כלה וימי גיבוש לארגונים (בשילוב הווילה).",
    cta: "לחבילות שלנו",
    scroll: "גלול להמשך",
  },
  en: {
    headingLine1: "SPA RISH",
    headingLine2: "HAMMAM & SPA",
    headingLine3:
      "A private boutique spa compound for couples, small groups, bridal events and corporate team days (with the villa).",
    cta: "View packages",
    scroll: "SCROLL  EXPLORE",
  },
  ar: {
    headingLine1: "سبا ريش",
    headingLine2: "تجربة حمّام فاخرة، علاجات سبا خاصة وإقامة مميّزة في الفيلا",
    headingLine3:
      "مجمّع سبا بوتيك مغلق بخصوصية تامة للأزواج، للمجموعات الصغيرة، لحفلات العرائس ولأيام الترابط للشركات (بالدمج مع الفيلا).",
    cta: "باقاتنا",
    scroll: "مرّر للمتابعة",
  },
  ru: {
    headingLine1: "SPA RISH",
    headingLine2: "ХАММАМ И СПА",
    headingLine3:
      "Закрытый бутик-спа с полной приватностью для пар, небольших компаний, девичников перед свадьбой и корпоративных тимбилдингов (вместе с виллой).",
    cta: "Наши пакеты",
    scroll: "ЛИСТАЙТЕ ВНИЗ",
  },
};
const sectionMotion = {
  initial: { opacity: 0, y: 35 },
  whileInView: { opacity: 1, y: 0 },
  viewport: { once: true, amount: 0.35 },
  transition: { duration: 0.6, ease: "easeOut" },
};

export default function HeroLanding() {
  const { locale } = useLocale();
  const isRtl = isRtlLocale(locale);
  const copy = pick(COPY, locale);

  return (
    <motion.section
      {...sectionMotion}
      data-section="hero"
      className="relative isolate flex min-h-[100dvh] w-full justify-center overflow-hidden bg-cover bg-center bg-no-repeat text-white"
      style={{ backgroundImage: "url('/photos/spa-home.jpg')" }}
    >
      {/* Overlays */}
      <div className="absolute inset-0 bg-gradient-to-t from-black/65 via-transparent to-black/20" />
      <div className="absolute inset-0 bg-gradient-to-br from-black/45 via-black/30 to-transparent" />
      <div className="absolute inset-0 bg-lines opacity-20" />

      {/* Edge lines */}
      <div className="pointer-events-none absolute inset-y-6 left-[3.5%] w-px bg-white/15 sm:left-[6%]" />
      <div className="pointer-events-none absolute inset-y-6 right-[3.5%] w-px bg-white/20 sm:right-[6%]" />

      {/* Content */}
      <div className="relative z-10 mx-auto flex h-[858px] w-full max-w-[768px] flex-col items-center justify-center px-6 pb-28 pt-36 text-center">
        <motion.div
          initial={{ opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.75, ease: "easeOut" }}
          className={isRtl ? "font-light text-white" : "uppercase"}
          dir={isRtl ? "rtl" : "ltr"}
        >
          <h1
            className={`text-[42px] font-light leading-[1.35] text-white drop-shadow-md sm:text-[52px] ${
              isRtl ? "tracking-[0.2em]" : "tracking-[0.62em]"
            }`}
          >
            {copy.headingLine1}
          </h1>
          <div className="mx-auto mt-6 max-w-[720px] rounded-full bg-[#f6ecd6]/55 px-6 py-3 shadow-lg backdrop-blur-sm">
            <p className="text-base font-normal leading-[1.9] text-[#4a3524] sm:text-lg">
              {copy.headingLine2}
            </p>
          </div>
          <p
            className={`mx-auto mt-5 max-w-[640px] text-[15px] font-light leading-[1.9] text-white drop-shadow-md sm:text-base ${
              isRtl ? "" : "normal-case tracking-normal"
            }`}
          >
            {copy.headingLine3}
          </p>
          <a
            href="#packages"
            onClick={(e) => {
              const target = document.getElementById("packages");
              if (target) {
                e.preventDefault();
                target.scrollIntoView({ behavior: "smooth", block: "start" });
              }
            }}
            className={`mt-8 inline-block rounded-full bg-[#c9a35c] px-8 py-3 text-base font-medium text-[#2b1d12] shadow-lg transition hover:bg-[#d8b56f] focus:outline-none focus-visible:ring-2 focus-visible:ring-white ${
              isRtl ? "" : "tracking-[0.2em]"
            }`}
          >
            {copy.cta}
          </a>
        </motion.div>
      </div>

      {/* Scroll indicator */}
      <div
        className={`absolute bottom-8 left-1/2 z-10 -translate-x-1/2 text-[11px] text-white/80 ${
          isRtl ? "tracking-[0.2em]" : "tracking-[0.7em]"
        }`}
      >
        {copy.scroll}
      </div>

    </motion.section>
  );
}
