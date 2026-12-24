import type { Metadata } from "next";
import type { Lang } from "@/types/api";
import { AuthPortalView } from "@/components/shared/AuthPortalView";

export const metadata: Metadata = {
  title: "Create Account",
  description: "Register a free Sarkari Sathi citizen account.",
};

export default async function RegisterPage({
  params,
}: PageProps<"/[lang]/register">) {
  const { lang } = (await params) as { lang: Lang };

  return (
    <div className="w-full px-4 sm:px-8 lg:px-12 py-10 sm:py-14">
      <AuthPortalView lang={lang} initialMode="register" />
    </div>
  );
}
