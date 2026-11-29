import { redirect } from "next/navigation";
import { auth, signOut } from "@/auth";
import { dbQuery } from "@/lib/db";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

type EanUser = { id: string; email: string; display_name: string; status: string };

async function provisionEanUser(): Promise<EanUser> {
  const session = await auth();
  const issuer = session?.user?.issuer;
  const subject = session?.user?.id;
  const email = session?.user?.email;
  if (!issuer || !subject || !email) {
    throw new Error("Verified OIDC identity claims are incomplete.");
  }

  const displayName = session.user?.name ?? "";
  const emailVerified = session.user?.oidcEmailVerified === true;

  // EAN requires a verified email claim before provisioning or granting workspace access.
  if (!emailVerified) {
    throw new Error("The identity provider has not verified this email address.");
  }

  const lookup = () => dbQuery<EanUser>(
    `select id, email, display_name, status
       from public.ean_users
      where oidc_issuer = $1 and oidc_subject = $2
      limit 1`,
    [issuer, subject],
  );

  let user = (await lookup()).rows[0];

  // Invitation-only by default. Enable self-service only for a controlled test environment.
  if (!user) {
    if (process.env.EAN_ALLOW_SELF_SERVICE_SIGNUP !== "true") {
      throw new Error("EAN account has not been provisioned.");
    }

    await dbQuery(
      `insert into public.ean_users
        (oidc_issuer, oidc_subject, email, email_verified, display_name, locale)
       values ($1, $2, $3, $4, $5, 'id')
       on conflict (oidc_issuer, oidc_subject) do nothing`,
      [issuer, subject, email, emailVerified, displayName],
    );
    user = (await lookup()).rows[0];
  }
  if (!user || user.status !== "active") {
    throw new Error("EAN account is unavailable or suspended.");
  }

  await dbQuery(
    `insert into public.ean_profiles (user_id)
     values ($1)
     on conflict (user_id) do nothing`,
    [user.id],
  );

  return user;
}

export default async function WorkspacePage() {
  const session = await auth();
  if (!session?.user) redirect("/sign-in");

  let user: EanUser;
  try {
    user = await provisionEanUser();
  } catch {
    return (
      <main className="auth-shell">
        <section className="auth-card">
          <h1>Account setup unavailable</h1>
          <p>EAN could not complete account provisioning. No sensitive database details are displayed. Contact the platform administrator.</p>
          <form action={async () => { "use server"; await signOut({ redirectTo: "/sign-in" }); }}>
            <button className="secondary-button" type="submit">Sign out</button>
          </form>
        </section>
      </main>
    );
  }

  return (
    <main className="auth-shell">
      <section className="auth-card">
        <p className="eyebrow">AUTHENTICATED EAN WORKSPACE</p>
        <h1>Welcome, {user.display_name || user.email}</h1>
        <p>Your identity provider session is valid and your EAN account is active.</p>
        <dl>
          <dt>EAN account ID</dt><dd>{user.id}</dd>
          <dt>Email</dt><dd>{user.email}</dd>
          <dt>Account status</dt><dd>{user.status}</dd>
        </dl>
        <p className="notice">Academic identity and institution membership remain unverified until reviewed by authorized personnel.</p>
        <form action={async () => { "use server"; await signOut({ redirectTo: "/sign-in" }); }}>
          <button className="secondary-button" type="submit">Sign out</button>
        </form>
      </section>
    </main>
  );
}
