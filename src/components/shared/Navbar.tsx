"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  Bell,
  CheckCheck,
  Menu,
  X,
  UserCircle2,
  LogOut,
  WifiOff,
  Landmark,
  ExternalLink,
} from "lucide-react";
import { endpoints } from "@/lib/api";
import { getDict } from "@/lib/i18n";
import { useAppStore } from "@/lib/store";
import type { Lang } from "@/types/api";
import { LanguageToggle } from "./LanguageToggle";
import { AuthDialog } from "./AuthDialog";

export function Navbar({ lang }: { lang: Lang }) {
  const t = getDict(lang);
  const pathname = usePathname() || "";
  const user = useAppStore((s) => s.user);
  const logout = useAppStore((s) => s.logout);
  const [menuOpen, setMenuOpen] = useState(false);
  const [menuTick, setMenuTick] = useState(0);
  const [authOpen, setAuthOpen] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);
  const [offline, setOffline] = useState(false);

  useEffect(() => {
    if (!menuOpen) return;
    const timer = setTimeout(() => setMenuOpen(false), 5000);
    return () => clearTimeout(timer);
  }, [menuOpen, menuTick]);
  const queryClient = useQueryClient();

  const notifQ = useQuery({
    queryKey: ["notifications"],
    queryFn: endpoints.notifications,
    enabled: Boolean(user),
    refetchInterval: 60_000,
  });

  const markReadMut = useMutation({
    mutationFn: endpoints.markNotificationRead,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["notifications"] }),
  });

  const markAllMut = useMutation({
    mutationFn: endpoints.markAllNotificationsRead,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["notifications"] }),
  });

  useEffect(() => {
    const sync = () => setOffline(!navigator.onLine);
    sync();
    window.addEventListener("online", sync);
    window.addEventListener("offline", sync);
    return () => {
      window.removeEventListener("online", sync);
      window.removeEventListener("offline", sync);
    };
  }, []);

  const links = [
    { href: `/${lang}`, label: t.nav.home },
    {
      href: `/${lang}/procedures`,
      label: lang === "en" ? "Services & Checklists" : t.nav.procedures,
    },
    { href: `/${lang}/nibedan`, label: t.nav.nibedan },
    {
      href: `/${lang}/offices`,
      label: lang === "en" ? "Offices & Windows" : "कार्यालय र झ्याल",
    },
    {
      href: `/${lang}/troubleshooter`,
      label: lang === "en" ? "Portal Fixer" : t.nav.troubleshooter,
    },
    { href: `/${lang}/audit`, label: t.nav.audit },
    { href: `/${lang}/agents`, label: t.nav.agents },
    { href: `/${lang}/notices`, label: lang === "en" ? "Notices" : "सूचना पाटी" },
    { href: `/${lang}/grievances`, label: lang === "en" ? "Gunaso" : "गुनासो" },
    { href: `/${lang}/reminders`, label: lang === "en" ? "Reminders" : "म्याद सूची" },
    { href: `/${lang}/date-converter`, label: lang === "en" ? "B.S. Date" : "मिति रूपान्तरण" },
    { href: `/${lang}/tax-calculator`, label: lang === "en" ? "Tax Calc" : "आयकर गणक" },
  ];

  return (
    <>
      <header className="no-print relative z-40 shadow-xs">
        {offline && (
          <div className="bg-amber-600 text-white text-xs py-1 px-4 text-center flex items-center justify-center gap-1.5">
            <WifiOff className="h-3.5 w-3.5" />
            <span>
              {lang === "ne"
                ? "अफलाइन मोड: सुरक्षित गरिएका चेकलिस्टहरू उपलब्ध छन्।"
                : "Offline mode: your saved checklists remain available."}
            </span>
          </div>
        )}

        {/* Top Official Motto & Helpline Bar (matching nepalpassport.gov.np) */}
        <div className="bg-[#104e9e] text-white text-xs sm:text-sm">
          <div className="w-full flex flex-wrap items-center justify-between px-4 sm:px-8 lg:px-12 py-2 gap-3">
            <div className="flex items-center gap-2.5 min-w-0">
              <span className="inline-flex items-center rounded-full bg-white px-3 py-0.5 text-xs font-bold text-[#104e9e] shrink-0">
                {lang === "ne" ? "हाम्रो आदर्श:" : "Our Motto:"}
              </span>
              <span className="truncate font-medium text-blue-50">
                {lang === "ne"
                  ? "गुणस्तरीय, पारदर्शी एवं सेवाग्राहीमैत्री सेवा"
                  : "Quality, Transparent & Citizen-Friendly Service"}
              </span>
            </div>
            <div className="hidden md:flex items-center gap-4 shrink-0">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-white px-3.5 py-0.5 text-xs font-bold text-[#104e9e]">
                {lang === "ne"
                  ? "७ प्रदेश • ७७ जिल्ला • ७५२ पालिका"
                  : "7 Provinces • 77 Districts • 752 Palikas"}
              </span>
              <a
                href="https://nepalpassport.gov.np/"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 text-blue-100 hover:text-white font-medium"
              >
                <span>e-Passport</span>
                <ExternalLink className="h-3 w-3" />
              </a>
              <a
                href="https://nagarikapp.gov.np/"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 text-blue-100 hover:text-white font-medium"
              >
                <span>Nagarik App</span>
                <ExternalLink className="h-3 w-3" />
              </a>
            </div>
          </div>
        </div>

        {/* White Official Notice Ticker Bar */}
        <div className="bg-white border-b border-slate-200 text-xs sm:text-sm">
          <div className="w-full flex items-center gap-2.5 px-4 sm:px-8 lg:px-12 py-1.5">
            <span className="font-bold text-[#104e9e] shrink-0">
              {lang === "ne" ? "सूचना:" : "Notice:"}
            </span>
            <span className="font-semibold text-slate-800 tracking-wide truncate">
              {lang === "ne"
                ? "सरकारी कार्यालय समय : आइतबार – बिहीबार (बिहान १०:०० देखि साँझ ५:०० बजेसम्म), शुक्रबार दिउँसो ३:०० बजेसम्म"
                : "OFFICIAL WORKING HOURS : SUNDAY - FRIDAY (10 AM TO 5 PM, FRIDAY CLOSES AT 3 PM)"}
            </span>
          </div>
        </div>

        {/* Main Nepal Government Blue Header Banner */}
        <div className="bg-gradient-to-r from-[#2e63ad] via-[#3b72be] to-[#2e63ad] text-white border-b border-white/15">
          <div className="w-full flex items-center justify-between gap-2 sm:gap-4 px-3 sm:px-8 lg:px-12 py-3 sm:py-5">
            <Link href={`/${lang}`} className="flex items-center gap-2.5 sm:gap-4 min-w-0">
              <span className="inline-flex h-10 w-10 sm:h-16 sm:w-16 shrink-0 items-center justify-center rounded-xl sm:rounded-2xl bg-[#b91c1c] text-white shadow-md border-2 border-white/80">
                <Landmark className="h-5 w-5 sm:h-8 sm:w-8" />
              </span>
              <div className="leading-tight min-w-0">
                <div className="font-extrabold text-white text-base sm:text-3xl tracking-tight truncate">
                  Sarkari Sathi{" "}
                  <span className="text-blue-200 font-normal">|</span>{" "}
                  <span className="font-nepali text-amber-200">सरकारी साथी</span>
                </div>
                <div className="text-[11px] sm:text-base text-blue-100 font-medium truncate mt-0.5">
                  {lang === "ne"
                    ? "नेपाल नागरिक तथा सरकारी सेवा मार्गदर्शक पोर्टल"
                    : "Nepal Civic & Government Procedure Navigator Portal"}
                </div>
              </div>
            </Link>

            <div className="flex items-center gap-2 sm:gap-3 shrink-0">
              <LanguageToggle lang={lang} />
              {user && (
                <div className="relative">
                  <button
                    type="button"
                    onClick={() => setNotifOpen((o) => !o)}
                    aria-label="Notifications"
                    className="relative inline-flex items-center justify-center rounded-xl border border-slate-200 bg-slate-50 p-2.5 text-[#0f295c] hover:bg-slate-100 cursor-pointer"
                  >
                    <Bell className="h-5 w-5" />
                    {(notifQ.data?.unread_count ?? 0) > 0 && (
                      <span className="absolute -top-1 -right-1 inline-flex h-5 min-w-5 items-center justify-center rounded-full bg-[#b91c1c] px-1 text-[10px] font-bold text-white">
                        {notifQ.data?.unread_count}
                      </span>
                    )}
                  </button>
                  {notifOpen && (
                    <div className="absolute right-0 mt-2 w-80 sm:w-96 rounded-xl border border-slate-200 bg-white shadow-xl z-50 overflow-hidden">
                      <div className="flex items-center justify-between bg-[#0f295c] px-4 py-2.5 text-white">
                        <span className="text-xs font-bold uppercase tracking-wider">
                          {lang === "ne" ? "सूचनाहरू (Notifications)" : "Civic Alerts & Notices"}
                        </span>
                        {(notifQ.data?.unread_count ?? 0) > 0 && (
                          <button
                            type="button"
                            onClick={() => markAllMut.mutate()}
                            className="inline-flex items-center gap-1 text-[11px] font-semibold text-blue-200 hover:text-white cursor-pointer"
                          >
                            <CheckCheck className="h-3.5 w-3.5" />
                            <span>{lang === "ne" ? "सबै पढेको" : "Mark all read"}</span>
                          </button>
                        )}
                      </div>
                      <div className="max-h-72 overflow-y-auto divide-y divide-slate-100">
                        {!notifQ.data?.results.length ? (
                          <div className="p-4 text-xs text-slate-500 text-center">
                            {lang === "ne" ? "कुनै सूचना छैन।" : "No alerts or rule updates yet."}
                          </div>
                        ) : (
                          notifQ.data.results.slice(0, 8).map((n) => (
                            <button
                              key={n.id}
                              type="button"
                              onClick={() => !n.is_read && markReadMut.mutate(n.id)}
                              className={`w-full text-left px-4 py-3 hover:bg-slate-50 transition-colors cursor-pointer ${
                                n.is_read ? "opacity-75" : "bg-blue-50/50"
                              }`}
                            >
                              <div className="flex items-center justify-between gap-2">
                                <span className="text-xs font-bold text-[#0f295c]">{n.title}</span>
                                {!n.is_read && (
                                  <span className="h-2 w-2 rounded-full bg-[#b91c1c] shrink-0" />
                                )}
                              </div>
                              <p className="text-xs text-slate-600 mt-1 line-clamp-2">{n.message}</p>
                            </button>
                          ))
                        )}
                      </div>
                    </div>
                  )}
                </div>
              )}
              {user ? (
                <div className="hidden sm:flex items-center gap-2.5 rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2 text-sm">
                  <UserCircle2 className="h-5 w-5 text-[#1d4382]" />
                  <span className="font-semibold text-slate-800">{user.username}</span>
                  {user.is_staff && (
                    <Link
                      href={`/${lang}/official-dashboard`}
                      className="rounded-md bg-[#104e9e] px-2.5 py-0.5 text-xs font-bold text-white hover:bg-[#0d3f80]"
                    >
                      {lang === "ne" ? "कार्यालय ड्यासबोर्ड" : "Official Portal"}
                    </Link>
                  )}
                  <button
                    type="button"
                    onClick={logout}
                    title={t.auth.signOut}
                    className="text-slate-400 hover:text-red-700 cursor-pointer"
                  >
                    <LogOut className="h-4 w-4" />
                  </button>
                </div>
              ) : (
                <Link
                  href={`/${lang}/login`}
                  className="hidden sm:inline-flex items-center gap-2 rounded-xl bg-white px-5 py-2.5 text-sm sm:text-base font-bold text-[#104e9e] hover:bg-blue-50 transition-colors shadow-xs"
                >
                  <UserCircle2 className="h-4 w-4" />
                  <span>{lang === "ne" ? t.auth.signIn : "Sign In / दर्ता"}</span>
                </Link>
              )}

              <button
                type="button"
                onClick={() => setMenuOpen((o) => !o)}
                className="lg:hidden rounded-xl p-2 text-white hover:bg-white/15"
                aria-label="Toggle menu"
              >
                {menuOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
              </button>
            </div>
          </div>

          {/* Mobile Centered Sign In Button (only when logged out) */}
          {!user && (
            <div className="sm:hidden flex items-center justify-center px-3 pb-3">
              <Link
                href={`/${lang}/login`}
                className="inline-flex items-center justify-center gap-2 rounded-xl bg-white px-6 py-2 text-sm font-bold text-[#104e9e] hover:bg-blue-50 transition-colors shadow-xs"
              >
                <UserCircle2 className="h-4 w-4" />
                <span>{lang === "ne" ? t.auth.signIn : "Sign In / दर्ता"}</span>
              </Link>
            </div>
          )}
        </div>

        {/* Structured Government Portal Navigation Bar */}
        <nav className="hidden lg:block bg-[#104e9e] text-white border-b border-[#0c3c7a]">
          <div className="w-full flex items-center gap-1 px-4 sm:px-8 lg:px-12 overflow-x-auto">
            {links.map((item) => {
              const active =
                item.href === `/${lang}`
                  ? pathname === `/${lang}`
                  : pathname.startsWith(item.href);
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={`px-4 py-3.5 text-[15px] sm:text-base font-semibold transition-colors whitespace-nowrap border-b-[3px] ${
                    active
                      ? "border-amber-300 bg-white/15 text-white"
                      : "border-transparent text-blue-50 hover:bg-white/10 hover:text-white"
                  }`}
                >
                  {item.label}
                </Link>
              );
            })}
          </div>
        </nav>

        {menuOpen && (
          <div
            onTouchStart={() => setMenuTick((n) => n + 1)}
            onPointerDown={() => setMenuTick((n) => n + 1)}
            className="lg:hidden border-b border-slate-200 bg-white px-4 py-3 space-y-1 shadow-md"
          >
            {links.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setMenuOpen(false)}
                className="block rounded-lg px-3 py-2 text-sm font-medium text-slate-700 hover:bg-slate-100"
              >
                {item.label}
              </Link>
            ))}
            <div className="pt-3 mt-2 border-t border-slate-200 flex flex-col items-center gap-2.5 text-center">
              {user ? (
                <>
                  <div className="inline-flex flex-wrap items-center justify-center gap-2 rounded-xl border border-slate-200 bg-slate-50 px-4 py-2 text-sm">
                    <UserCircle2 className="h-4 w-4 text-[#1d4382]" />
                    <span className="font-bold text-slate-800">{user.username}</span>
                    {user.is_staff && (
                      <Link
                        href={`/${lang}/official-dashboard`}
                        onClick={() => setMenuOpen(false)}
                        className="rounded-md bg-[#104e9e] px-2.5 py-0.5 text-xs font-bold text-white hover:bg-[#0d3f80]"
                      >
                        {lang === "ne" ? "कार्यालय ड्यासबोर्ड" : "Official Portal"}
                      </Link>
                    )}
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      logout();
                      setMenuOpen(false);
                    }}
                    className="inline-flex items-center justify-center gap-1.5 rounded-lg px-4 py-1.5 text-xs font-semibold text-red-700 hover:bg-red-50 cursor-pointer"
                  >
                    <LogOut className="h-3.5 w-3.5" />
                    <span>{t.auth.signOut}</span>
                  </button>
                </>
              ) : (
                <Link
                  href={`/${lang}/login`}
                  onClick={() => setMenuOpen(false)}
                  className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#104e9e] px-6 py-2 text-sm font-bold text-white hover:bg-[#0d3f80]"
                >
                  <UserCircle2 className="h-4 w-4" />
                  <span>{lang === "ne" ? t.auth.signIn : "Sign In / दर्ता"}</span>
                </Link>
              )}
            </div>
          </div>
        )}
      </header>
      <AuthDialog lang={lang} open={authOpen} onClose={() => setAuthOpen(false)} />
    </>
  );
}
