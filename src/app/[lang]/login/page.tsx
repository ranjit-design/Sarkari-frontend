import type { Metadata } from "next";
import type { Lang } from "@/types/api";
import { AuthPortalView } from "@/components/shared/AuthPortalView";

export const metadata: Metadata = {
  title: "Sign In",
  description: "Sign in to your Sarkari Sathi citizen account.",
};

export default async function LoginPage({
  params,
}: PageProps<"/[lang]/login">) {
  const { lang } = (await params) as { lang: Lang };

  return (
    <div className="w-full px-4 sm:px-8 lg:px-12 py-10 sm:py-14">
      <AuthPortalView lang={lang} initialMode="login" />
    </div>
  );
}
