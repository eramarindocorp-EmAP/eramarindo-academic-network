import Link from "next/link";
import { signIn } from "@/auth";
import { googleWorkspaceConfigured } from "@/auth";

export const metadata = { title: "Sign in | EAN" };

async function beginSignIn() {
  "use server";
  await signIn("google", { redirectTo: "/workspace" });
}

export default function SignInPage() {
  return (
    <main className="auth-shell">
      <section className="auth-card">
        <p className="eyebrow">ERAMARINDO ACADEMIC NETWORK</p>
        <h1>Secure sign in</h1>
        <p>Access EAN using your approved Google Workspace identity.</p>
        {googleWorkspaceConfigured ? (
          <form action={beginSignIn}>
            <button className="primary-button" type="submit">Continue with Google Workspace</button>
          </form>
        ) : (
          <div className="notice" role="status">
            Google Workspace sign-in is not active yet. Configure AUTH_GOOGLE_ID,
            AUTH_GOOGLE_SECRET, AUTH_GOOGLE_HD, and AUTH_SECRET in this environment.
            Access remains disabled until the Workspace domain is explicitly configured.
          </div>
        )}
        <Link href="/">Return to public overview</Link>
      </section>
    </main>
  );
}
