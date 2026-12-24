"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import {
  CheckCircle2,
  Eye,
  EyeOff,
  Landmark,
  Loader2,
  Lock,
  Mail,
  ShieldCheck,
  User,
} from "lucide-react";
import { apiErrorMessage, endpoints } from "@/lib/api";
import { getDict } from "@/lib/i18n";
import { useAppStore } from "@/lib/store";
import type { Lang } from "@/types/api";

export function AuthPortalView({
  lang,
  initialMode = "login",
  onSuccess,
  isModal = false,
}: {
  lang: Lang;
  initialMode?: "login" | "register";
  onSuccess?: () => void;
  isModal?: boolean;
}) {
  const t = getDict(lang);
  const isNe = lang === "ne";
  const router = useRouter();
  const setAuth = useAppStore((s) => s.setAuth);

  const [mode, setMode] = useState<"login" | "register">(initialMode);
  const [username, setUsername] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const switchMode = (next: "login" | "register") => {
    setMode(next);
    setError(null);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (mode === "register" && password !== confirmPassword) {
      setError(
        isNe ? "पासवर्ड र पुष्टि पासवर्ड मिलेनन्।" : "Passwords do not match.",
      );
      return;
    }

    setLoading(true);
    try {
      const res =
        mode === "login"
          ? await endpoints.login(username.trim(), password)
          : await endpoints.register(username.trim(), email.trim(), password);
      setAuth(res.token, res.user);
      if (onSuccess) {
        onSuccess();
      } else {
        router.push(`/${lang}`);
      }
    } catch (err) {
      setError(apiErrorMessage(err));
    } finally {
      setLoading(false);
    }
  };

  const benefits = isNe
    ? [
        "सुरक्षित गरिएका चेकलिस्टहरू सबै डिभाइसमा सिङ्क गर्नुहोस्",
        "कार्यालय जानुअघि कागजात जाँच (Doc Audit) को लागि पठाउनुहोस्",
        "eSewa र Khalti भुक्तानी तथा एस्क्रो स्थिति हेर्नुहोस्",
        "७ दिनपछि संवेदनशील कागजात स्वतः मेटिने गोपनीयता सुरक्षा",
      ]
    : [
        "Sync your saved ward checklists across mobile & desktop",
        "Submit watermarked documents for Pre-Visit Human Audit",
        "Track eSewa / Khalti payments and agent escrow milestones",
        "7-day automatic purge of sensitive citizenship & land files",
      ];

  return (
    <div
      className={`w-full overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-lg grid ${
        isModal ? "max-w-3xl lg:grid-cols-12" : "max-w-5xl mx-auto lg:grid-cols-12"
      }`}
    >
      {/* Left Civic Branding Panel */}
      <div className="lg:col-span-5 relative overflow-hidden bg-[#0f295c] text-white p-7 sm:p-9 flex flex-col justify-between">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src="/images/nepal-gov-hero.webp?v=2"
          alt="Government of Nepal"
          className="absolute inset-0 h-full w-full object-cover opacity-20"
        />
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-b from-[#0f295c]/85 via-[#1d4382]/85 to-[#0a1d42]/95"
        />

        <div className="relative z-10 space-y-5">
          <div className="flex items-center gap-3">
            <span className="inline-flex h-12 w-12 items-center justify-center rounded-xl bg-[#b91c1c] text-white border border-white/20 shadow-sm">
              <Landmark className="h-6 w-6" />
            </span>
            <div>
              <div className="font-extrabold text-lg leading-tight">
                Sarkari Sathi | सरकारी साथी
              </div>
              <div className="text-xs text-blue-200">{t.tagline}</div>
            </div>
          </div>

          <div className="space-y-2 pt-2">
            <h2 className="text-xl sm:text-2xl font-bold leading-snug">
              {isNe ? "नागरिक सेवा पोर्टल खाता" : "Citizen Portal Account"}
            </h2>
            <p className="text-xs sm:text-sm text-blue-100 leading-relaxed">
              {isNe
                ? "नेपालका सरकारी सेवा, निबेदन र कागजात जाँच एउटै सुरक्षित खाताबाट व्यवस्थापन गर्नुहोस्।"
                : "Manage your checklists, nibedan letters, pre-visit document audits, and escrow bookings in one place."}
            </p>
          </div>

          <ul className="space-y-2.5 pt-2">
            {benefits.map((item) => (
              <li key={item} className="flex items-start gap-2.5 text-xs sm:text-sm text-blue-50">
                <CheckCircle2 className="h-4 w-4 text-emerald-400 shrink-0 mt-0.5" />
                <span>{item}</span>
              </li>
            ))}
          </ul>
        </div>

        <div className="relative z-10 pt-6 mt-6 border-t border-white/15 flex items-center gap-2 text-xs text-emerald-300 font-medium">
          <ShieldCheck className="h-4 w-4 shrink-0" />
          <span>
            {isNe
              ? "एन्क्रिप्टेड टोकन सुरक्षा • निजी फाइल ७ दिनमा स्वतः मेटिन्छ"
              : "Encrypted Token Auth • Private IDs auto-purged in 7 days"}
          </span>
        </div>
      </div>

      {/* Right Form Panel */}
      <div className="lg:col-span-7 p-6 sm:p-10 flex flex-col justify-center">
        {/* Mode Switcher Tabs */}
        <div className="grid grid-cols-2 rounded-xl bg-slate-100 p-1 mb-6">
          <button
            type="button"
            onClick={() => switchMode("login")}
            className={`rounded-lg py-2.5 text-sm font-bold transition-all cursor-pointer ${
              mode === "login"
                ? "bg-white text-[#1d4382] shadow-xs"
                : "text-slate-600 hover:text-slate-900"
            }`}
          >
            {isNe ? "लग-इन (Sign In)" : "Sign In"}
          </button>
          <button
            type="button"
            onClick={() => switchMode("register")}
            className={`rounded-lg py-2.5 text-sm font-bold transition-all cursor-pointer ${
              mode === "register"
                ? "bg-white text-[#1d4382] shadow-xs"
                : "text-slate-600 hover:text-slate-900"
            }`}
          >
            {isNe ? "नयाँ खाता (Register)" : "Create Account"}
          </button>
        </div>

        <div className="mb-5">
          <h1 className="text-xl sm:text-2xl font-bold text-slate-900">
            {mode === "login"
              ? isNe
                ? "आफ्नो खातामा लग-इन गर्नुहोस्"
                : "Sign in to your account"
              : isNe
                ? "नयाँ नागरिक खाता खोल्नुहोस्"
                : "Create your citizen account"}
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 mt-1">
            {mode === "login"
              ? isNe
                ? "तपाईंको प्रयोगकर्ता नाम र पासवर्ड प्रविष्ट गर्नुहोस्।"
                : "Enter your username and password to continue."
              : isNe
                ? "निःशुल्क खाता बनाउन तलका विवरण भर्नुहोस्।"
                : "Fill in your details below to get started in under 30 seconds."}
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-bold uppercase tracking-wide text-slate-700 mb-1.5">
              {t.auth.username} <span className="text-red-600">*</span>
            </label>
            <div className="relative">
              <User className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
              <input
                required
                autoComplete="username"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                placeholder={isNe ? "जस्तै: ram_shrestha" : "e.g. ram_shrestha"}
                className="w-full rounded-xl border border-slate-300 bg-slate-50/50 pl-10 pr-4 py-3 text-sm sm:text-base text-slate-900 focus:border-[#1d4382] focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-100"
              />
            </div>
          </div>

          {mode === "register" && (
            <div>
              <label className="block text-xs font-bold uppercase tracking-wide text-slate-700 mb-1.5">
                {t.auth.email}
              </label>
              <div className="relative">
                <Mail className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
                <input
                  type="email"
                  autoComplete="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@example.com"
                  className="w-full rounded-xl border border-slate-300 bg-slate-50/50 pl-10 pr-4 py-3 text-sm sm:text-base text-slate-900 focus:border-[#1d4382] focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-100"
                />
              </div>
            </div>
          )}

          <div>
            <label className="block text-xs font-bold uppercase tracking-wide text-slate-700 mb-1.5">
              {t.auth.password} <span className="text-red-600">*</span>
            </label>
            <div className="relative">
              <Lock className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
              <input
                type={showPassword ? "text" : "password"}
                required
                minLength={8}
                autoComplete={mode === "login" ? "current-password" : "new-password"}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full rounded-xl border border-slate-300 bg-slate-50/50 pl-10 pr-11 py-3 text-sm sm:text-base text-slate-900 focus:border-[#1d4382] focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-100"
              />
              <button
                type="button"
                onClick={() => setShowPassword((s) => !s)}
                aria-label={showPassword ? "Hide password" : "Show password"}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700 cursor-pointer"
              >
                {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
              </button>
            </div>
          </div>

          {mode === "register" && (
            <div>
              <label className="block text-xs font-bold uppercase tracking-wide text-slate-700 mb-1.5">
                {isNe ? "पासवर्ड पुष्टि गर्नुहोस्" : "Confirm Password"}{" "}
                <span className="text-red-600">*</span>
              </label>
              <div className="relative">
                <Lock className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
                <input
                  type={showPassword ? "text" : "password"}
                  required
                  minLength={8}
                  autoComplete="new-password"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full rounded-xl border border-slate-300 bg-slate-50/50 pl-10 pr-4 py-3 text-sm sm:text-base text-slate-900 focus:border-[#1d4382] focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-100"
                />
              </div>
            </div>
          )}

          {error && (
            <p className="rounded-xl bg-red-50 px-4 py-2.5 text-xs sm:text-sm text-red-700 border border-red-200 font-medium">
              {error}
            </p>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full inline-flex items-center justify-center gap-2 rounded-xl bg-[#1d4382] px-5 py-3.5 text-sm sm:text-base font-bold text-white hover:bg-[#163569] disabled:opacity-60 shadow-xs cursor-pointer transition-colors"
          >
            {loading && <Loader2 className="h-4 w-4 animate-spin" />}
            <span>{mode === "login" ? t.auth.signIn : t.auth.register}</span>
          </button>
        </form>
      </div>
    </div>
  );
}
