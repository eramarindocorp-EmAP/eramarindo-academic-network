export const appConfig = {
  name:"Eramarindo Academic Network", shortName:"EAN",
  domain:process.env.NEXT_PUBLIC_APP_DOMAIN ?? "eracademic.id",
  environment:process.env.NEXT_PUBLIC_APP_ENV ?? "development",
  pilotInstitutionTarget:25, releaseChannel:"staging",
} as const;
