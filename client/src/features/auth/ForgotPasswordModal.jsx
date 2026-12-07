import { useEffect, useState } from "react";
import {
  AlertCircle,
  ArrowRight,
  CheckCircle2,
  ExternalLink,
  KeyRound,
  Loader2,
  Mail,
  RefreshCw,
  ShieldCheck,
  X,
} from "lucide-react";
import { useLang } from "../../context/LangContext";
import { useTheme } from "../../context/ThemeContext";
import { requestPasswordReset } from "../../services/platformService";
import { playClickSound, playLoginSuccessSound } from "../../utils/soundEffects";

export default function ForgotPasswordModal({ open, onClose, initialIdentifier = "" }) {
  const { lang } = useLang();
  const { theme } = useTheme();
  const isDark = theme === "dark";
  const isAr = lang === "ar";

  const [identifier, setIdentifier] = useState(initialIdentifier);
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");
  const [sentResult, setSentResult] = useState(null);
  const [cooldown, setCooldown] = useState(0);

  useEffect(() => {
    if (open) {
      setIdentifier(initialIdentifier || "");
      setErrorMsg("");
      setSentResult(null);
      setCooldown(0);
    }
  }, [open, initialIdentifier]);

  useEffect(() => {
    if (cooldown <= 0) return undefined;
    const id = setInterval(() => {
      setCooldown((prev) => (prev <= 1 ? 0 : prev - 1));
    }, 1000);
    return () => clearInterval(id);
  }, [cooldown]);

  if (!open) return null;

  const mapResetError = (err) => {
    const code = err?.code || "";
    const msg = err?.message || "";

    if (msg === "IDENTIFIER_REQUIRED") {
      return isAr
        ? "يرجى إدخال البريد الإلكتروني أو اسم المستخدم المسجّل."
        : "Please enter the email address or username you registered with.";
    }
    if (msg === "ADMIN_USE_PROFILE_SETTINGS") {
      return isAr
        ? "حساب مدير النظام (admin@123) لا يستخدم البريد الإلكتروني للاستعادة. يمكنك تغيير كلمة مروره من إعدادات الملف الشخصي بعد تسجيل الدخول."
        : "The built-in System Admin account (admin@123) does not use email recovery. You can update its password from Profile Settings after signing in.";
    }
    if (msg === "USER_NOT_FOUND" || code === "auth/user-not-found") {
      return isAr
        ? "لم يتم العثور على حساب مسجّل بهذا البريد الإلكتروني أو اسم المستخدم. تأكد من كتابة البريد الذي سجّلت به."
        : "No registered account was found with that email or username. Please verify the email you registered with.";
    }
    if (msg === "NO_REAL_EMAIL_REGISTERED") {
      return isAr
        ? "هذا الحساب غير مرتبط ببريد إلكتروني حقيقي. يرجى التواصل مع المحاضر أو مدير النظام لإعادة تعيين كلمة المرور."
        : "This account does not have a real email address on file. Please contact your instructor or administrator.";
    }
    if (msg === "ACCOUNT_DISABLED") {
      return isAr
        ? "هذا الحساب معطّل حالياً من قبل الإدارة ولا يمكن إعادة تعيين كلمة مروره."
        : "This account is currently disabled by the administrator.";
    }
    if (msg === "FIREBASE_NOT_CONFIGURED") {
      return isAr
        ? "مفتاح Firebase API غير مضبوط في الإعدادات. يتعذر إرسال بريد إعادة التعيين حالياً."
        : "Firebase API key is not configured. Password reset emails are unavailable in preview mode.";
    }
    if (code === "auth/invalid-email") {
      return isAr
        ? "صيغة البريد الإلكتروني المسجّل غير صالحة."
        : "The registered email address format appears invalid.";
    }
    if (code === "auth/too-many-requests") {
      return isAr
        ? "تم إرسال عدة طلبات متتالية. يرجى الانتظار بضع دقائق ثم المحاولة مرة أخرى."
        : "Too many reset requests were sent recently. Please wait a few minutes and try again.";
    }
    if (code === "auth/network-request-failed") {
      return isAr
        ? "تعذر الاتصال بالإنترنت. تحقق من الشبكة وحاول مجدداً."
        : "Network connection error. Please check your internet connection and try again.";
    }
    return isAr
      ? "تعذر إرسال رابط إعادة تعيين كلمة المرور. يرجى المحاولة مرة أخرى."
      : err?.message || "Failed to send password reset email. Please try again.";
  };

  const handleSendReset = async (e) => {
    if (e) e.preventDefault();
    if (submitting) return;

    playClickSound();
    setErrorMsg("");
    setSubmitting(true);
    try {
      const result = await requestPasswordReset(identifier, lang);
      setSentResult(result);
      setCooldown(60);
      playLoginSuccessSound();
    } catch (err) {
      console.error("Password reset request error:", err);
      setErrorMsg(mapResetError(err));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-[110] bg-slate-950/65 backdrop-blur-md flex items-center justify-center p-4 animate-fadeIn"
      onClick={onClose}
    >
      <div
        dir={isAr ? "rtl" : "ltr"}
        onClick={(e) => e.stopPropagation()}
        className={`relative w-full max-w-md rounded-[28px] border p-6 sm:p-7 shadow-2xl transition-all ${
          isDark
            ? "bg-slate-900/95 border-white/20 text-white shadow-[0_24px_80px_rgba(0,0,0,0.65)]"
            : "bg-white/95 border-slate-200/80 text-slate-900 shadow-[0_24px_80px_rgba(15,23,42,0.2)]"
        }`}
      >
        {/* Header */}
        <div className="flex items-start justify-between gap-3 mb-5">
          <div className="flex items-center gap-3">
            <div
              className={`h-11 w-11 rounded-2xl flex items-center justify-center shrink-0 border ${
                sentResult
                  ? "bg-emerald-500/15 border-emerald-400/40 text-emerald-500"
                  : isDark
                  ? "bg-teal-500/15 border-teal-400/35 text-teal-300"
                  : "bg-teal-50 border-teal-200 text-teal-600"
              }`}
            >
              {sentResult ? (
                <CheckCircle2 className="h-6 w-6" />
              ) : (
                <KeyRound className="h-5 w-5" />
              )}
            </div>
            <div>
              <h3 className="text-lg font-black tracking-tight">
                {sentResult
                  ? isAr
                    ? "تحقق من بريدك الإلكتروني"
                    : "Check Your Email Inbox"
                  : isAr
                  ? "استعادة كلمة المرور"
                  : "Reset Your Password"}
              </h3>
              <p
                className={`text-xs font-medium mt-0.5 ${
                  isDark ? "text-slate-300" : "text-slate-600"
                }`}
              >
                {sentResult
                  ? isAr
                    ? "تم إرسال رسالة إعادة التعيين بنجاح"
                    : "Recovery instructions dispatched securely"
                  : isAr
                  ? "سنرسل رابط تعيين كلمة مرور جديدة إلى بريدك المسجّل"
                  : "We'll send a secure reset link to your registered email"}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className={`p-1.5 rounded-xl transition-colors cursor-pointer ${
              isDark
                ? "hover:bg-white/10 text-slate-300"
                : "hover:bg-slate-100 text-slate-500"
            }`}
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {!sentResult ? (
          <form onSubmit={handleSendReset} className="space-y-4">
            <div>
              <label
                className={`block text-xs font-bold mb-1.5 ${
                  isDark ? "text-slate-200" : "text-slate-700"
                }`}
              >
                {isAr
                  ? "البريد الإلكتروني المسجّل أو اسم المستخدم"
                  : "Registered Email Address or Username"}
              </label>
              <div className="relative flex items-center">
                <Mail
                  className={`h-4 w-4 absolute start-3.5 pointer-events-none ${
                    isDark ? "text-slate-400" : "text-slate-500"
                  }`}
                />
                <input
                  type="text"
                  autoFocus
                  required
                  value={identifier}
                  onChange={(e) => {
                    setIdentifier(e.target.value);
                    if (errorMsg) setErrorMsg("");
                  }}
                  placeholder={
                    isAr
                      ? "مثال: student@gmail.com أو student_01"
                      : "e.g., student@gmail.com or student_01"
                  }
                  className={`w-full ps-10 pe-3.5 py-3 rounded-xl border text-xs sm:text-sm focus:outline-none focus:ring-2 transition-all ${
                    isDark
                      ? "bg-white/10 border-white/20 text-white placeholder-slate-400 focus:ring-teal-400/50 focus:border-teal-400"
                      : "bg-slate-50 border-slate-200 text-slate-900 placeholder-slate-400 focus:ring-teal-500/30 focus:border-teal-500"
                  }`}
                />
              </div>
              <p
                className={`mt-1.5 text-[11px] leading-relaxed ${
                  isDark ? "text-slate-400" : "text-slate-500"
                }`}
              >
                {isAr
                  ? "أدخل نفس البريد الإلكتروني أو اسم المستخدم الذي أنشأت به حسابك لنرسل الرابط إلى بريدك المسجّل."
                  : "Enter the email or username you used during registration — we'll send the reset link strictly to that registered address."}
              </p>
            </div>

            {errorMsg && (
              <div className="p-3 rounded-xl bg-rose-500/15 border border-rose-500/35 text-rose-700 dark:text-rose-200 text-xs font-semibold flex items-start gap-2">
                <AlertCircle className="h-4 w-4 shrink-0 mt-0.5 text-rose-500" />
                <span className="leading-relaxed">{errorMsg}</span>
              </div>
            )}

            <div className="flex items-center justify-end gap-2.5 pt-2">
              <button
                type="button"
                onClick={onClose}
                className={`px-4 py-2.5 rounded-xl text-xs font-bold border transition-colors cursor-pointer ${
                  isDark
                    ? "border-white/15 bg-white/5 hover:bg-white/10 text-slate-200"
                    : "border-slate-200 bg-slate-100 hover:bg-slate-200 text-slate-700"
                }`}
              >
                {isAr ? "إلغاء" : "Cancel"}
              </button>
              <button
                type="submit"
                disabled={submitting || !identifier.trim()}
                className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-teal-500 via-cyan-500 to-sky-600 hover:brightness-110 text-white text-xs sm:text-sm font-black shadow-lg shadow-cyan-500/25 flex items-center gap-2 disabled:opacity-55 cursor-pointer transition-all"
              >
                {submitting ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" />
                    <span>{isAr ? "جاري الإرسال..." : "Sending Reset Email..."}</span>
                  </>
                ) : (
                  <>
                    <span>{isAr ? "إرسال رابط الاستعادة" : "Send Reset Link"}</span>
                    <ArrowRight className="h-4 w-4 rtl:rotate-180" />
                  </>
                )}
              </button>
            </div>
          </form>
        ) : (
          <div className="space-y-4">
            {/* Recipient Confirmation Card */}
            <div
              className={`p-4 rounded-2xl border space-y-2 ${
                isDark
                  ? "bg-emerald-500/10 border-emerald-400/30"
                  : "bg-emerald-50 border-emerald-200"
              }`}
            >
              <div className="text-xs font-bold text-emerald-700 dark:text-emerald-300 flex items-center gap-1.5">
                <ShieldCheck className="h-4 w-4 shrink-0" />
                <span>
                  {isAr
                    ? `مرحباً ${sentResult.displayName}، تم إرسال رابط التعيين إلى:`
                    : `Hi ${sentResult.displayName}, a reset link was sent to:`}
                </span>
              </div>
              <div className="px-3 py-2 rounded-xl bg-white/80 dark:bg-slate-950/60 border border-emerald-500/25 text-xs sm:text-sm font-extrabold text-slate-900 dark:text-white tracking-wide text-center">
                {sentResult.maskedEmail}
              </div>
            </div>

            {/* Step-by-step instructions */}
            <div
              className={`p-3.5 rounded-2xl border text-xs space-y-2 ${
                isDark
                  ? "bg-white/5 border-white/10 text-slate-300"
                  : "bg-slate-50 border-slate-200 text-slate-700"
              }`}
            >
              <div className="font-bold text-slate-900 dark:text-white">
                {isAr ? "الخطوات التالية:" : "Next Steps:"}
              </div>
              <ol className="list-decimal list-inside space-y-1 leading-relaxed">
                <li>
                  {isAr
                    ? "افتح صندوق الوارد لبريدك المسجّل (وتحقق من مجلد الرسائل غير المرغوب فيها Spam إذا لم تجدها)."
                    : "Open your registered email inbox (check Spam or Junk if it doesn't arrive within 1 minute)."}
                </li>
                <li>
                  {isAr
                    ? "اضغط على رابط إعادة تعيين كلمة المرور داخل الرسالة."
                    : "Click the password reset link inside the email."}
                </li>
                <li>
                  {isAr
                    ? "أدخل كلمة المرور الجديدة، ثم ارجع وسجّل الدخول مباشرةً بكلمتك الجديدة."
                    : "Choose your new password, then return here and sign in with your new password."}
                </li>
              </ol>
            </div>

            {/* Quick Inbox Links */}
            <div className="grid grid-cols-2 gap-2">
              <a
                href="https://mail.google.com/"
                target="_blank"
                rel="noopener noreferrer"
                className={`py-2 px-3 rounded-xl border text-xs font-bold flex items-center justify-center gap-1.5 transition-colors ${
                  isDark
                    ? "border-white/15 bg-white/5 hover:bg-white/10 text-slate-200"
                    : "border-slate-200 bg-white hover:bg-slate-50 text-slate-700"
                }`}
              >
                <span>{isAr ? "فتح Gmail" : "Open Gmail"}</span>
                <ExternalLink className="h-3.5 w-3.5 opacity-75" />
              </a>
              <a
                href="https://outlook.live.com/mail/"
                target="_blank"
                rel="noopener noreferrer"
                className={`py-2 px-3 rounded-xl border text-xs font-bold flex items-center justify-center gap-1.5 transition-colors ${
                  isDark
                    ? "border-white/15 bg-white/5 hover:bg-white/10 text-slate-200"
                    : "border-slate-200 bg-white hover:bg-slate-50 text-slate-700"
                }`}
              >
                <span>{isAr ? "فتح Outlook" : "Open Outlook"}</span>
                <ExternalLink className="h-3.5 w-3.5 opacity-75" />
              </a>
            </div>

            {errorMsg && (
              <div className="p-2.5 rounded-xl bg-rose-500/15 border border-rose-500/35 text-rose-700 dark:text-rose-200 text-xs font-semibold flex items-start gap-2">
                <AlertCircle className="h-4 w-4 shrink-0 mt-0.5 text-rose-500" />
                <span>{errorMsg}</span>
              </div>
            )}

            {/* Footer Controls */}
            <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
              <button
                type="button"
                disabled={cooldown > 0 || submitting}
                onClick={handleSendReset}
                className={`px-3 py-2 rounded-xl text-xs font-bold flex items-center gap-1.5 border transition-colors cursor-pointer disabled:opacity-50 ${
                  isDark
                    ? "border-white/15 bg-white/5 hover:bg-white/10 text-cyan-300"
                    : "border-slate-200 bg-slate-50 hover:bg-slate-100 text-teal-700"
                }`}
              >
                <RefreshCw className={`h-3.5 w-3.5 ${submitting ? "animate-spin" : ""}`} />
                <span>
                  {cooldown > 0
                    ? isAr
                      ? `إعادة الإرسال بعد ${cooldown}ث`
                      : `Resend in ${cooldown}s`
                    : isAr
                    ? "إعادة إرسال الرابط"
                    : "Resend Email"}
                </span>
              </button>

              <div className="flex items-center gap-2 ms-auto">
                <button
                  type="button"
                  onClick={() => {
                    setSentResult(null);
                    setErrorMsg("");
                  }}
                  className={`px-3 py-2 rounded-xl text-xs font-semibold transition-colors cursor-pointer ${
                    isDark
                      ? "text-slate-300 hover:text-white"
                      : "text-slate-600 hover:text-slate-900"
                  }`}
                >
                  {isAr ? "تغيير البريد" : "Change Email"}
                </button>
                <button
                  type="button"
                  onClick={onClose}
                  className="px-4 py-2 rounded-xl bg-gradient-to-r from-teal-500 to-sky-600 hover:brightness-110 text-white text-xs font-black shadow-md cursor-pointer"
                >
                  {isAr ? "العودة للدخول" : "Back to Sign In"}
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
