import "next-auth";

declare module "next-auth" {
  interface Session {
    user: {
      id: string;
      issuer: string;
      oidcEmailVerified: boolean;
      name?: string | null;
      email?: string | null;
      image?: string | null;
    };
  }
}
