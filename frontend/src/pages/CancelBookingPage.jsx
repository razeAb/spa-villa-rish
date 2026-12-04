import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { NavLink, useParams } from "react-router-dom";
import { api } from "../api/client";
import { useLocale, isRtlLocale, intlLocale, pick } from "../context/LocaleContext.jsx";
import { BUSINESS } from "../data/legal";

// Opened from the "Cancel booking" link in the confirmation email.
// The backend decides whether the booking can still be cancelled with a refund.

const COPY = {
  he: {
    loading: "טוענים את ההזמנה…",
    title: "ביטול הזמנה",
    hello: (name) => (name ? `שלום ${name},` : "שלום,"),
    service: "טיפול",
    when: "מועד",
    paid: "שולם",
    reference: "מספר הזמנה",
    cancelableBody: (deadline) => `אפשר לבטל עד ${deadline} ולקבל החזר מלא לכרטיס שבו שילמת.`,
    confirmQuestion: "לבטל את ההזמנה?",
    cancelButton: "כן, לבטל את ההזמנה",
    canceling: "מבטלים ומחזירים את הכסף…",
    keep: "לא, להשאיר את ההזמנה",
    canceledTitle: "ההזמנה בוטלה",
    canceledRefund: (amount) => `החזר של ${amount} נשלח לכרטיס שבו שילמת. לרוב הוא מופיע תוך כמה ימי עסקים. שלחנו לך גם אישור במייל.`,
    canceledNoRefund: "שלחנו לך אישור במייל.",
    tooLateTitle: "כבר אי אפשר לבטל באתר",
    tooLateBody: (days) => `ביטול עם החזר אפשרי עד ${days} ימים לפני המועד. אם משהו השתנה, דברו איתנו ונראה מה אפשר לעשות.`,
    pastTitle: "מועד ההזמנה עבר",
    pastBody: "את ההזמנה הזו כבר אי אפשר לבטל.",
    notFoundTitle: "לא מצאנו את ההזמנה",
    notFoundBody: "ייתכן שהקישור לא הועתק במלואו. פתחו אותו שוב מהמייל, או דברו איתנו.",
    refundFailed: "לא הצלחנו להחזיר את הכסף כרגע, ולכן ההזמנה לא בוטלה. נסו שוב בעוד כמה דקות, או דברו איתנו.",
    inProgress: "הביטול כבר בתהליך. רעננו את הדף בעוד רגע.",
    genericError: "משהו השתבש. נסו שוב, או דברו איתנו.",
    whatsapp: "וואטסאפ",
    call: "טלפון",
    home: "חזרה לאתר",
  },
  en: {
    loading: "Loading your booking…",
    title: "Cancel booking",
    hello: (name) => (name ? `Hello ${name},` : "Hello,"),
    service: "Treatment",
    when: "When",
    paid: "Paid",
    reference: "Booking reference",
    cancelableBody: (deadline) => `You can cancel until ${deadline} and get a full refund to the card you paid with.`,
    confirmQuestion: "Cancel this booking?",
    cancelButton: "Yes, cancel my booking",
    canceling: "Cancelling and refunding…",
    keep: "No, keep my booking",
    canceledTitle: "Your booking is cancelled",
    canceledRefund: (amount) => `A refund of ${amount} was sent to the card you paid with. It usually shows up within a few business days. We've also emailed you a confirmation.`,
    canceledNoRefund: "We've emailed you a confirmation.",
    tooLateTitle: "It's too late to cancel online",
    tooLateBody: (days) => `Cancellations with a refund are possible up to ${days} days before the appointment. If something has changed, talk to us and we'll see what we can do.`,
    pastTitle: "This appointment has passed",
    pastBody: "This booking can no longer be cancelled.",
    notFoundTitle: "We couldn't find this booking",
    notFoundBody: "The link may not have been copied in full. Open it again from the email, or contact us.",
    refundFailed: "We couldn't refund your payment right now, so the booking was not cancelled. Please try again in a few minutes, or contact us.",
    inProgress: "Your cancellation is already being processed. Refresh the page in a moment.",
    genericError: "Something went wrong. Please try again, or contact us.",
    whatsapp: "WhatsApp",
    call: "Call",
    home: "Back to site",
  },
  ar: {
    loading: "جارٍ تحميل الحجز…",
    title: "إلغاء الحجز",
    hello: (name) => (name ? `مرحبًا ${name}،` : "مرحبًا،"),
    service: "العلاج",
    when: "الموعد",
    paid: "المبلغ المدفوع",
    reference: "رقم الحجز",
    cancelableBody: (deadline) => `يمكنك الإلغاء حتى ${deadline} واسترداد المبلغ كاملًا إلى البطاقة التي دفعت بها.`,
    confirmQuestion: "هل تريد إلغاء الحجز؟",
    cancelButton: "نعم، ألغِ الحجز",
    canceling: "جارٍ الإلغاء واسترداد المبلغ…",
    keep: "لا، أبقِ الحجز",
    canceledTitle: "تم إلغاء الحجز",
    canceledRefund: (amount) => `تم إرسال استرداد بقيمة ${amount} إلى البطاقة التي دفعت بها. يظهر عادةً خلال بضعة أيام عمل. أرسلنا لك أيضًا تأكيدًا بالبريد الإلكتروني.`,
    canceledNoRefund: "أرسلنا لك تأكيدًا بالبريد الإلكتروني.",
    tooLateTitle: "لم يعد الإلغاء عبر الموقع ممكنًا",
    tooLateBody: (days) => `الإلغاء مع استرداد المبلغ ممكن حتى ${days} أيام قبل الموعد. إذا تغيّر شيء، تواصل معنا وسنرى ما يمكن فعله.`,
    pastTitle: "موعد الحجز قد مضى",
    pastBody: "لم يعد بالإمكان إلغاء هذا الحجز.",
    notFoundTitle: "لم نجد هذا الحجز",
    notFoundBody: "ربما لم يُنسخ الرابط كاملًا. افتحه مرة أخرى من البريد الإلكتروني، أو تواصل معنا.",
    refundFailed: "لم نتمكن من استرداد المبلغ الآن، لذلك لم يُلغَ الحجز. حاول مرة أخرى بعد بضع دقائق، أو تواصل معنا.",
    inProgress: "الإلغاء قيد المعالجة. حدّث الصفحة بعد لحظة.",
    genericError: "حدث خطأ ما. حاول مرة أخرى، أو تواصل معنا.",
    whatsapp: "واتساب",
    call: "اتصال",
    home: "العودة إلى الموقع",
  },
  ru: {
    loading: "Загружаем бронь…",
    title: "Отмена брони",
    hello: (name) => (name ? `Здравствуйте, ${name}!` : "Здравствуйте!"),
    service: "Услуга",
    when: "Когда",
    paid: "Оплачено",
    reference: "Номер брони",
    cancelableBody: (deadline) => `Вы можете отменить бронь до ${deadline} и получить полный возврат на карту, с которой платили.`,
    confirmQuestion: "Отменить бронь?",
    cancelButton: "Да, отменить бронь",
    canceling: "Отменяем и возвращаем деньги…",
    keep: "Нет, оставить бронь",
    canceledTitle: "Бронь отменена",
    canceledRefund: (amount) => `Возврат ${amount} отправлен на карту, с которой вы платили. Обычно он приходит в течение нескольких рабочих дней. Мы также отправили подтверждение на почту.`,
    canceledNoRefund: "Мы отправили подтверждение на почту.",
    tooLateTitle: "Отменить на сайте уже нельзя",
    tooLateBody: (days) => `Отмена с возвратом возможна не позднее чем за ${days} дня до визита. Если планы изменились, свяжитесь с нами — посмотрим, что можно сделать.`,
    pastTitle: "Время брони уже прошло",
    pastBody: "Эту бронь уже нельзя отменить.",
    notFoundTitle: "Бронь не найдена",
    notFoundBody: "Возможно, ссылка скопирована не полностью. Откройте её снова из письма или свяжитесь с нами.",
    refundFailed: "Сейчас не удалось вернуть деньги, поэтому бронь не отменена. Попробуйте ещё раз через несколько минут или свяжитесь с нами.",
    inProgress: "Отмена уже обрабатывается. Обновите страницу через минуту.",
    genericError: "Что-то пошло не так. Попробуйте ещё раз или свяжитесь с нами.",
    whatsapp: "WhatsApp",
    call: "Позвонить",
    home: "Вернуться на сайт",
  },
};

const formatCurrency = (amount, currency = "ILS", locale = "en") => {
  try {
    return new Intl.NumberFormat(intlLocale(locale), {
      style: "currency",
      currency,
      minimumFractionDigits: 0,
      maximumFractionDigits: 2,
    }).format(amount);
  } catch {
    return `${currency} ${amount}`;
  }
};

const formatWhen = (iso, locale) =>
  new Date(iso).toLocaleString(intlLocale(locale), {
    weekday: "long",
    month: "long",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
    timeZone: "Asia/Jerusalem",
  });

const whatsappHref = () => `https://wa.me/972${BUSINESS.phone.replace(/\D/g, "").replace(/^0/, "")}`;

export default function CancelBookingPage() {
  const { token } = useParams();
  const { locale } = useLocale();
  const copy = pick(COPY, locale);
  const isRtl = isRtlLocale(locale);
  const [booking, setBooking] = useState(null);
  const [phase, setPhase] = useState("loading"); // loading | ready | canceling | not_found | error
  const [error, setError] = useState("");

  useEffect(() => {
    let alive = true;
    api
      .getSelfCancel(token)
      .then((data) => {
        if (!alive) return;
        setBooking(data);
        setPhase("ready");
      })
      .catch((err) => {
        if (!alive) return;
        setPhase(err?.status === 404 ? "not_found" : "error");
      });
    return () => {
      alive = false;
    };
  }, [token]);

  const handleCancel = async () => {
    setPhase("canceling");
    setError("");
    try {
      const data = await api.selfCancel(token);
      setBooking(data);
    } catch (err) {
      const code = err?.payload?.error;
      if (code === "too_late" || code === "past") {
        setBooking((b) => (b ? { ...b, status: code } : b));
      } else {
        setError(code === "refund_failed" ? copy.refundFailed : code === "in_progress" ? copy.inProgress : copy.genericError);
      }
    }
    setPhase("ready");
  };

  const contactButtons = (
    <div className="flex flex-wrap items-center justify-center gap-3">
      <a
        href={whatsappHref()}
        target="_blank"
        rel="noopener noreferrer"
        className="rounded-full bg-[#25d366] px-6 py-2 text-sm font-semibold text-black hover:bg-[#25d366]/85"
      >
        {copy.whatsapp}
      </a>
      <a href={`tel:${BUSINESS.phone}`} className="rounded-full border border-white/20 px-6 py-2 text-sm text-white hover:border-white/60" dir="ltr">
        {copy.call} · {BUSINESS.phone}
      </a>
    </div>
  );

  const homeLink = (
    <NavLink to="/" className="rounded-full border border-white/20 px-6 py-2 text-sm text-white hover:border-white/60">
      {copy.home}
    </NavLink>
  );

  const renderBody = () => {
    if (phase === "loading") return <p className="text-center text-white/70">{copy.loading}</p>;

    if (phase === "not_found" || phase === "error" || !booking) {
      return (
        <div className="space-y-6 text-center">
          <div>
            <h2 className="text-2xl font-semibold text-white">{phase === "not_found" ? copy.notFoundTitle : copy.genericError}</h2>
            {phase === "not_found" && <p className="mx-auto mt-2 max-w-md text-sm text-white/70">{copy.notFoundBody}</p>}
          </div>
          {contactButtons}
        </div>
      );
    }

    const summary = (
      <div className="mx-auto max-w-md space-y-3 rounded-2xl border border-white/15 bg-white/5 p-5 text-sm text-white/80">
        <div className="flex items-center justify-between gap-4">
          <span className="text-white/50">{copy.service}</span>
          <span className="font-medium text-white">{pick(booking.serviceTitle, locale)}</span>
        </div>
        <div className="flex items-center justify-between gap-4">
          <span className="text-white/50">{copy.when}</span>
          <span className="font-medium text-white">{formatWhen(booking.startUtc, locale)}</span>
        </div>
        {booking.total > 0 && (
          <div className="flex items-center justify-between gap-4">
            <span className="text-white/50">{copy.paid}</span>
            <span className="font-medium text-white">{formatCurrency(booking.total, booking.currency, locale)}</span>
          </div>
        )}
        <div className="flex items-center justify-between gap-4 border-t border-white/10 pt-3">
          <span className="text-white/50">{copy.reference}</span>
          <span className="font-mono text-xs text-white/60">{booking.reference}</span>
        </div>
      </div>
    );

    if (booking.status === "canceled") {
      return (
        <div className="space-y-6 text-center">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full border border-emerald-300/40 bg-emerald-500/10 text-2xl text-emerald-300">
            ✓
          </div>
          <div>
            <h2 className="text-2xl font-semibold text-white">{copy.canceledTitle}</h2>
            <p className="mx-auto mt-2 max-w-md text-sm text-white/70">
              {booking.refunded && booking.total > 0
                ? copy.canceledRefund(formatCurrency(booking.total, booking.currency, locale))
                : copy.canceledNoRefund}
            </p>
          </div>
          {summary}
          <div className="flex justify-center">{homeLink}</div>
        </div>
      );
    }

    if (booking.status === "too_late" || booking.status === "past") {
      const late = booking.status === "too_late";
      return (
        <div className="space-y-6 text-center">
          <div>
            <h2 className="text-2xl font-semibold text-white">{late ? copy.tooLateTitle : copy.pastTitle}</h2>
            <p className="mx-auto mt-2 max-w-md text-sm text-white/70">{late ? copy.tooLateBody(booking.cancellationDays) : copy.pastBody}</p>
          </div>
          {summary}
          {late ? contactButtons : <div className="flex justify-center">{homeLink}</div>}
        </div>
      );
    }

    const busy = phase === "canceling";
    return (
      <div className="space-y-6 text-center">
        <div>
          <h2 className="text-2xl font-semibold text-white">{copy.title}</h2>
          <p className="mt-2 text-sm text-white/70">{copy.hello(booking.firstName)}</p>
          <p className="mx-auto mt-1 max-w-md text-sm text-white/70">{copy.cancelableBody(formatWhen(booking.deadlineUtc, locale))}</p>
        </div>
        {summary}
        <p className="font-medium text-white">{copy.confirmQuestion}</p>
        {error && (
          <p className="mx-auto max-w-md text-sm text-red-400" role="alert">
            {error}
          </p>
        )}
        <div className="flex flex-wrap items-center justify-center gap-3">
          <button
            type="button"
            onClick={handleCancel}
            disabled={busy}
            className="rounded-full bg-red-500 px-6 py-2 text-sm font-semibold text-white hover:bg-red-500/85 disabled:cursor-wait disabled:bg-red-500/60"
          >
            {busy ? copy.canceling : copy.cancelButton}
          </button>
          {!busy && (
            <NavLink to="/" className="rounded-full border border-white/20 px-6 py-2 text-sm text-white hover:border-white/60">
              {copy.keep}
            </NavLink>
          )}
        </div>
      </div>
    );
  };

  return (
    <motion.section
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, ease: "easeOut" }}
      className="min-h-[100dvh] bg-gradient-to-b from-black via-black to-[#050505] px-6 py-20 text-white"
      dir={isRtl ? "rtl" : "ltr"}
    >
      <div className="mx-auto w-full max-w-3xl rounded-3xl border border-white/10 bg-white/5 p-8 shadow-2xl shadow-black/40">
        {renderBody()}
      </div>
    </motion.section>
  );
}
