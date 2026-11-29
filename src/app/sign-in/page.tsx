import Link from "next/link";
import { signIn } from "@/auth";
import { oidcConfigured } from "@/auth";

export const metadata = { title: "Sign in | EAN" };

async function beginSignIn() {
  "use server";
  await signIn("ean-oidc", { redirectTo: "/workspace" });
}

export default function SignInPage() {
  return (
    <main className="auth-shell">
      <section className="auth-card">
        <p className="eyebrow">ERAMARINDO ACADEMIC NETWORK</p>
        <h1>Secure sign in</h1>
        <p>Access EAN using the institution-approved identity provider.</p>
        {oidcConfigured ? (
          <form action={beginSignIn}>
            <button className="primary-button" type="submit">Continue with institutional identity</button>
          </form>
        ) : (
          <div className="notice" role="status">
            OIDC is not configured yet. Set AUTH_OIDC_ISSUER, AUTH_OIDC_CLIENT_ID,
            AUTH_OIDC_CLIENT_SECRET, and AUTH_SECRET in the development server environment.
            No sign-in provider is enabled until those values are supplied.
          </div>
        )}
        <Link href="/">Return to public overview</Link>
      </section>
    </main>
  );
}
