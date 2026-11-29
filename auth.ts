import NextAuth from "next-auth";

const issuer = process.env.AUTH_OIDC_ISSUER;
const clientId = process.env.AUTH_OIDC_CLIENT_ID;
const clientSecret = process.env.AUTH_OIDC_CLIENT_SECRET;

export const oidcConfigured = Boolean(issuer && clientId && clientSecret);

export const { handlers, auth, signIn, signOut } = NextAuth({
  secret: process.env.AUTH_SECRET,
  trustHost: process.env.AUTH_TRUST_HOST === "true",
  session: { strategy: "jwt", maxAge: 60 * 60 * 8 },
  providers: oidcConfigured
    ? [
        {
          id: "ean-oidc",
          name: "EAN Identity Provider",
          type: "oidc",
          issuer,
          clientId,
          clientSecret,
          authorization: { params: { scope: "openid email profile" } },
        },
      ]
    : [],
  callbacks: {
    async jwt({ token, account, profile }) {
      if (account && profile) {
        token.eanIssuer = issuer;
        token.eanSubject = profile.sub;
        token.eanEmailVerified = profile.email_verified === true;
      }
      return token;
    },
    async session({ session, token }) {
      if (session.user) {
        session.user.id = typeof token.eanSubject === "string" ? token.eanSubject : token.sub ?? "";
        session.user.issuer = typeof token.eanIssuer === "string" ? token.eanIssuer : "";
        session.user.emailVerified = token.eanEmailVerified === true;
      }
      return session;
    },
  },
});
