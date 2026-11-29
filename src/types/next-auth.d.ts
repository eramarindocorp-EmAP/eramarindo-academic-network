import "next-auth";

declare module "next-auth" {
  interface Session {
    user: {
      id: string;
      issuer: string;
      emailVerified: boolean;
      name?: string | null;
      email?: string | null;
      image?: string | null;
    };
  }
}
