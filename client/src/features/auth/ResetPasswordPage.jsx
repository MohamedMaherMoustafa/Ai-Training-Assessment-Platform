import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useTranslation } from "react-i18next";
import {
  AlertCircle,
  ArrowRight,
  CheckCircle2,
  Eye,
  EyeOff,
  KeyRound,
  Loader2,
  Lock,
  Moon,
  ShieldCheck,
  Sun,
} from "lucide-react";
import { useTheme } from "../../context/ThemeContext";
import { useLang } from "../../context/LangContext";
import {
  completePasswordReset,
  verifyResetOobCode,
} from "../../services/platformService";
import { playClickSound, playLoginSuccessSound } from "../../utils/soundEffects";
import LanguageDropdown from "../../components/common/LanguageDropdown";

function computePasswordStrength(pw) {
  if (!pw) return { score: 0, labelEn: "", labelAr: "", color: "bg-slate-400" };
  let pts = 0;
  if (pw.length >= 6) pts += 1;
  if (pw.length >= 10) pts += 1;
  if (/[A-Z]/.test(pw) && /[a-z]/.test(pw)) pts += 1;
  if (/\d/.test(pw) && /[^a-zA-Z0-9]/.test(pw)) pts += 1;

  if (pts <= 1) return { score: 1, labelEn: "Weak", labelAr: "ضعيفة", color: "bg-rose-500" };
  if (pts === 2) return { score: 2, labelEn: "Fair", labelAr: "متوسطة", color: "bg-amber-500" };
  if (pts === 3) return { score: 3, labelEn: "Good", labelAr: "جيدة", color: "bg-sky-500" };
  return { score: 4, labelEn: "Strong", labelAr: "قوية جداً", color: "bg-emerald-500" };
}

export default function ResetPasswordPage({ oobCode = "", onClearResetParams }) {
  const { t } = useTranslation();
  const { lang } = useLang();
  const { theme, toggleTheme, logoSrc } = useTheme();
  const navigate = useNavigate();
  const isDark = theme === "dark";
  const isAr = lang === "ar";

  const [verifying, setVerifying] = useState(true);
  const [verifiedEmail, setVerifiedEmail] = useState("");
  const [verifyError, setVerifyError] = useState("");

  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showNew, setShowNew] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState("");
  const [completed, setCompleted] = useState(false);

  useEffect(() => {
    let active = true;
    const verify = async () => {
      if (!oobCode) {
        if (active) {
          setVerifyError(
            isAr
              ? "رابط إعادة تعيين كلمة المرور غير مكتمل أو منتهي الصلاحية."
              : "This password reset link is incomplete or invalid."
          );
          setVerifying(false);
        }
        return;
      }
      try {
        const email = await verifyResetOobCode(oobCode);
        if (active) {
          setVerifiedEmail(email);
          setVerifying(false);
        }
      } catch (err) {
        console.error("Verify reset code error:", err);
        if (active) {
          setVerifyError(
            isAr
              ? "رابط إعادة تعيين كلمة المرور منتهي الصلاحية أو تم استخدامه مسبقاً. يرجى طلب رابط جديد."
              : "This password reset link has expired or has already been used. Please request a new reset email."
          );
          setVerifying(false);
        }
      }
    };
    verify();
    return () => {
      active = false;
    };
  }, [oobCode, isAr]);

  const strength = computePasswordStrength(newPassword);

  const goBackToLogin = (prefillEmail = "") => {
    playClickSound();
    if (onClearResetParams) onClearResetParams();
    navigate("/login", {
      replace: true,
      state: prefillEmail ? { prefillEmail } : undefined,
    });
  };

  const handleResetSubmit = async (e) => {
    e.preventDefault();
    setSubmitError("");

    if (newPassword.trim().length < 6) {
      setSubmitError(
        isAr
          ? "يجب أن تتكون كلمة المرور الجديدة من 6 أحرف على الأقل."
          : "New password must be at least 6 characters long."
      );
      return;
    }
    if (newPassword !== confirmPassword) {
      setSubmitError(
        isAr
          ? "كلمتا المرور غير متطابقتين."
          : "Passwords do not match. Please verify both fields."
      );
      return;
    }

    setSubmitting(true);
    try {
      await completePasswordReset(oobCode, newPassword, lang);
      playLoginSuccessSound();
      if (onClearResetParams) onClearResetParams();
      setCompleted(true);
    } catch (err) {
      console.error("Confirm password reset error:", err);
      const code = err?.code || "";
      if (code === "auth/weak-password") {
        setSubmitError(
          isAr
            ? "كلمة المرور ضعيفة جداً. يجب أن تكون 6 أحرف على الأقل."
            : "Password is too weak. Please enter at least 6 characters."
        );
      } else if (code === "auth/expired-action-code" || code === "auth/invalid-action-code") {
        setSubmitError(
          isAr
            ? "انتهت صلاحية رابط إعادة التعيين. يرجى طلب رابط جديد من صفحة الدخول."
            : "Reset link expired or already used. Please request a new one from the login page."
        );
      } else {
        setSubmitError(
          isAr
            ? "تعذر تحديث كلمة المرور. يرجى المحاولة مرة أخرى."
            : err?.message || "Failed to update password. Please try again."
        );
      }
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div
      dir={isAr ? "rtl" : "ltr"}
      className={`relative min-h-screen w-full overflow-hidden flex flex-col justify-between p-4 sm:p-6 transition-colors duration-300 ${
        isDark ? "bg-[#040d14] text-white" : "bg-[#f3f0e8] text-slate-900"
      }`}
    >
      {/* Library Backdrop */}
      <div aria-hidden="true" className="pointer-events-none fixed inset-0 overflow-hidden z-0">
        <img
          src={isDark ? "/login-library-dark-bg.jpg?v=clean" : "/login-library-bg.jpg?v=clean"}
          alt=""
          className="w-full h-full object-cover object-center"
        />
        <div className="absolute inset-0 bg-slate-950/35 backdrop-blur-[2px]" />
      </div>

      {/* Top Bar */}
      <header
        className={`relative z-20 max-w-5xl w-full mx-auto rounded-2xl backdrop-blur-2xl px-4 py-2.5 flex items-center justify-between border ${
          isDark
            ? "bg-[#0b1f2c]/60 border-white/25 text-white"
            : "bg-white/85 border-white/90 text-slate-900 shadow-lg"
        }`}
      >
        <div className="flex items-center gap-3">
          <div className="h-9 w-9 rounded-xl p-1 bg-white/80 dark:bg-white/15 border border-slate-900/10 dark:border-white/20 flex items-center justify-center">
            <img src={logoSrc} alt="Athar" className="w-full h-full object-contain" />
          </div>
          <div>
            <h1 className="font-extrabold text-xs sm:text-sm">{t("app.title")}</h1>
            <p className="text-[10px] opacity-75">{isAr ? "أمان الحساب" : "Account Security"}</p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <LanguageDropdown
            buttonClassName={
              isDark
                ? "!bg-white/10 hover:!bg-white/20 !border-white/20 !text-white !h-8"
                : "!bg-white hover:!bg-slate-100 !border-slate-200 !text-slate-800 !h-8"
            }
          />
          <button
            type="button"
            onClick={toggleTheme}
            className={`h-8 flex items-center gap-1.5 px-3 rounded-full border text-xs font-bold cursor-pointer ${
              isDark
                ? "border-white/20 bg-white/10 text-white"
                : "border-slate-200 bg-white text-slate-800"
            }`}
          >
            {isDark ? <Moon className="h-3.5 w-3.5 text-teal-300" /> : <Sun className="h-3.5 w-3.5 text-amber-500" />}
          </button>
        </div>
      </header>

      {/* Main Card */}
      <main className="relative z-10 flex-1 flex items-center justify-center py-8">
        <section
          className={`w-full max-w-md rounded-[28px] backdrop-blur-2xl border p-6 sm:p-8 shadow-2xl ${
            isDark
              ? "bg-slate-900/80 border-white/25 text-white"
              : "bg-white/90 border-white text-slate-900"
          }`}
        >
          {verifying ? (
            <div className="py-10 flex flex-col items-center justify-center text-center space-y-3">
              <Loader2 className="h-9 w-9 animate-spin text-teal-500" />
              <h2 className="text-base font-black">
                {isAr ? "جاري التحقق من رابط الأمان..." : "Verifying your security reset link..."}
              </h2>
              <p className="text-xs opacity-75">
                {isAr ? "لحظة واحدة من فضلك" : "Please wait a moment"}
              </p>
            </div>
          ) : verifyError ? (
            <div className="py-4 text-center space-y-4">
              <div className="mx-auto h-14 w-14 rounded-2xl bg-rose-500/15 border border-rose-500/35 flex items-center justify-center text-rose-500">
                <AlertCircle className="h-7 w-7" />
              </div>
              <div className="space-y-1.5">
                <h2 className="text-xl font-black">
                  {isAr ? "الرابط غير صالح أو منتهي" : "Link Invalid or Expired"}
                </h2>
                <p className="text-xs sm:text-sm opacity-80 leading-relaxed">{verifyError}</p>
              </div>
              <button
                type="button"
                onClick={() => goBackToLogin("")}
                className="w-full py-3 px-4 rounded-xl bg-gradient-to-r from-teal-500 to-sky-600 text-white font-black text-sm shadow-lg cursor-pointer"
              >
                {isAr ? "العودة إلى صفحة تسجيل الدخول" : "Return to Login"}
              </button>
            </div>
          ) : completed ? (
            <div className="py-4 text-center space-y-4">
              <div className="mx-auto h-14 w-14 rounded-2xl bg-emerald-500/15 border border-emerald-400/40 flex items-center justify-center text-emerald-500">
                <CheckCircle2 className="h-8 w-8" />
              </div>
              <div className="space-y-1.5">
                <h2 className="text-xl font-black">
                  {isAr ? "تم تحديث كلمة المرور بنجاح!" : "Password Reset Complete!"}
                </h2>
                <p className="text-xs sm:text-sm opacity-80 leading-relaxed">
                  {isAr
                    ? `تم تعيين كلمة مرور جديدة لحساب (${verifiedEmail}). يمكنك الآن تسجيل الدخول بكلمتك الجديدة.`
                    : `A new password has been saved for (${verifiedEmail}). You can now sign in with your new password.`}
                </p>
              </div>
              <button
                type="button"
                onClick={() => goBackToLogin(verifiedEmail)}
                className="w-full py-3 px-5 rounded-xl bg-gradient-to-r from-emerald-500 via-teal-500 to-sky-600 hover:brightness-110 text-white font-black text-sm shadow-lg flex items-center justify-center gap-2 cursor-pointer"
              >
                <span>{isAr ? "تسجيل الدخول بكلمة المرور الجديدة" : "Sign In with New Password"}</span>
                <ArrowRight className="h-4 w-4 rtl:rotate-180" />
              </button>
            </div>
          ) : (
            <form onSubmit={handleResetSubmit} className="space-y-4">
              <div className="text-center space-y-2 mb-4">
                <div className="mx-auto h-12 w-12 rounded-2xl bg-teal-500/15 border border-teal-400/35 flex items-center justify-center text-teal-500">
                  <KeyRound className="h-6 w-6" />
                </div>
                <h2 className="text-xl sm:text-2xl font-black">
                  {isAr ? "إنشاء كلمة مرور جديدة" : "Create New Password"}
                </h2>
                <p className="text-xs opacity-80">
                  {isAr ? "للحساب المسجّل:" : "For registered account:"}{" "}
                  <span className="font-bold text-teal-600 dark:text-teal-300">
                    {verifiedEmail}
                  </span>
                </p>
              </div>

              {/* New Password */}
              <div>
                <label className="block text-xs font-bold mb-1.5">
                  {isAr ? "كلمة المرور الجديدة" : "New Password"}
                </label>
                <div className="relative flex items-center">
                  <Lock className="h-4 w-4 absolute start-3.5 opacity-60 pointer-events-none" />
                  <input
                    type={showNew ? "text" : "password"}
                    required
                    minLength={6}
                    value={newPassword}
                    onChange={(e) => setNewPassword(e.target.value)}
                    placeholder={isAr ? "6 أحرف على الأقل" : "At least 6 characters"}
                    className={`w-full ps-10 pe-10 py-3 rounded-xl border text-xs sm:text-sm focus:outline-none focus:ring-2 ${
                      isDark
                        ? "bg-white/10 border-white/20 text-white focus:ring-teal-400/50"
                        : "bg-slate-50 border-slate-200 text-slate-900 focus:ring-teal-500/30"
                    }`}
                  />
                  <button
                    type="button"
                    onClick={() => setShowNew((v) => !v)}
                    className="absolute end-3 p-1 opacity-70 hover:opacity-100 cursor-pointer"
                  >
                    {showNew ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                  </button>
                </div>
                {newPassword && (
                  <div className="mt-2 space-y-1">
                    <div className="flex gap-1 h-1.5">
                      {[1, 2, 3, 4].map((lvl) => (
                        <div
                          key={lvl}
                          className={`flex-1 rounded-full transition-colors ${
                            strength.score >= lvl
                              ? strength.color
                              : isDark
                              ? "bg-white/10"
                              : "bg-slate-200"
                          }`}
                        />
                      ))}
                    </div>
                    <div className="text-[11px] font-semibold opacity-75">
                      {isAr ? `قوة كلمة المرور: ${strength.labelAr}` : `Password strength: ${strength.labelEn}`}
                    </div>
                  </div>
                )}
              </div>

              {/* Confirm Password */}
              <div>
                <label className="block text-xs font-bold mb-1.5">
                  {isAr ? "تأكيد كلمة المرور الجديدة" : "Confirm New Password"}
                </label>
                <div className="relative flex items-center">
                  <ShieldCheck className="h-4 w-4 absolute start-3.5 opacity-60 pointer-events-none" />
                  <input
                    type={showConfirm ? "text" : "password"}
                    required
                    minLength={6}
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    placeholder={isAr ? "أعد كتابة كلمة المرور الجديدة" : "Re-enter new password"}
                    className={`w-full ps-10 pe-10 py-3 rounded-xl border text-xs sm:text-sm focus:outline-none focus:ring-2 ${
                      isDark
                        ? "bg-white/10 border-white/20 text-white focus:ring-teal-400/50"
                        : "bg-slate-50 border-slate-200 text-slate-900 focus:ring-teal-500/30"
                    }`}
                  />
                  <button
                    type="button"
                    onClick={() => setShowConfirm((v) => !v)}
                    className="absolute end-3 p-1 opacity-70 hover:opacity-100 cursor-pointer"
                  >
                    {showConfirm ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                  </button>
                </div>
              </div>

              {submitError && (
                <div className="p-3 rounded-xl bg-rose-500/15 border border-rose-500/35 text-rose-700 dark:text-rose-200 text-xs font-semibold flex items-start gap-2">
                  <AlertCircle className="h-4 w-4 shrink-0 mt-0.5 text-rose-500" />
                  <span>{submitError}</span>
                </div>
              )}

              <button
                type="submit"
                disabled={submitting}
                className="w-full py-3.5 px-5 rounded-xl bg-gradient-to-r from-teal-500 via-cyan-500 to-sky-600 hover:brightness-110 text-white font-black text-sm shadow-lg shadow-cyan-500/25 flex items-center justify-center gap-2 disabled:opacity-60 cursor-pointer"
              >
                {submitting ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" />
                    <span>{isAr ? "جاري حفظ كلمة المرور..." : "Saving New Password..."}</span>
                  </>
                ) : (
                  <>
                    <span>{isAr ? "حفظ كلمة المرور الجديدة" : "Save New Password"}</span>
                    <ArrowRight className="h-4 w-4 rtl:rotate-180" />
                  </>
                )}
              </button>

              <button
                type="button"
                onClick={() => goBackToLogin("")}
                className="w-full text-center text-xs font-bold opacity-75 hover:opacity-100 pt-1 cursor-pointer"
              >
                {isAr ? "العودة إلى تسجيل الدخول" : "Back to Sign In"}
              </button>
            </form>
          )}
        </section>
      </main>

      <footer className="relative z-10 text-center text-[11px] opacity-70">
        {t("auth.trustBadge")}
      </footer>
    </div>
  );
}
