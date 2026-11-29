import NextAuth from "next-auth";
import Google from "next-auth/providers/google";

const clientId = process.env.AUTH_GOOGLE_ID;
const clientSecret = process.env.AUTH_GOOGLE_SECRET;
const workspaceDomain = process.env.AUTH_GOOGLE_HD?.trim().toLowerCase();
const authSecret = process.env.AUTH_SECRET;

export const googleWorkspaceConfigured = Boolean(
  clientId && clientSecret && workspaceDomain && authSecret,
);

const providers = googleWorkspaceConfigured
  ? [
      Google({
        clientId: clientId!,
        clientSecret: clientSecret!,
        authorization: {
          params: {
            hd: workspaceDomain!,
            prompt: "select_account",
          },
        },
      }),
    ]
  : [];

export const { handlers, auth, signIn, signOut } = NextAuth({
  secret: authSecret,
  trustHost: process.env.AUTH_TRUST_HOST === "true" ? true : undefined,
  session: { strategy: "jwt", maxAge: 60 * 60 * 8 },
  providers,
  callbacks: {
    async signIn({ account, profile }) {
      // Fail closed: only verified Google Workspace identities from the
      // explicitly configured hosted domain may enter the EAN session.
      if (account?.provider !== "google" || !profile || !workspaceDomain) {
        return false;
      }
      const googleProfile = profile as {
        email_verified?: boolean;
        hd?: string;
      };
      return (
        googleProfile.email_verified === true &&
        typeof googleProfile.hd === "string" &&
        googleProfile.hd.toLowerCase() === workspaceDomain
      );
    },
    async jwt({ token, account, profile }) {
      if (account?.provider === "google" && profile) {
        const googleProfile = profile as {
          sub?: string;
          email_verified?: boolean;
          hd?: string;
        };
        token.eanIssuer = "https://accounts.google.com";
        token.eanSubject = googleProfile.sub;
        token.eanEmailVerified = googleProfile.email_verified === true;
        token.eanWorkspaceDomain = googleProfile.hd ?? "";
      }
      return token;
    },
    async session({ session, token }) {
      if (session.user) {
        session.user.id =
          typeof token.eanSubject === "string" ? token.eanSubject : token.sub ?? "";
        session.user.issuer =
          typeof token.eanIssuer === "string" ? token.eanIssuer : "";
        session.user.oidcEmailVerified = token.eanEmailVerified === true;
      }
      return session;
    },
  },
});
