import { Suspense } from "react";
import { redirect } from "next/navigation";
import { getSessionUser } from "@/lib/auth";
import { sanitizeRedirectPath } from "@/lib/api";
import RegisterForm from "./RegisterForm";

export const dynamic = "force-dynamic";

export default async function RegisterPage({
  searchParams,
}: {
  searchParams: Promise<{ redirect?: string | string[] }>;
}) {
  const user = await getSessionUser();
  if (user) {
    const sp = await searchParams;
    const rawRedirect = Array.isArray(sp.redirect) ? sp.redirect[0] : sp.redirect;
    redirect(sanitizeRedirectPath(rawRedirect, "/"));
  }

  return (
    <Suspense>
      <RegisterForm />
    </Suspense>
  );
}
