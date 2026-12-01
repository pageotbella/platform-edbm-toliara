import "dotenv/config";
import { z } from "zod";

const schema = z.object({
  NODE_ENV: z.enum(["development", "production", "test"]).default("development"),
  PORT: z.coerce.number().default(3000),
  // Nombre de reverse proxies devant l'API (prod Docker : Caddy → nginx = 2), pour que req.ip soit l'IP du visiteur
  TRUST_PROXY: z.coerce.number().int().min(0).default(0),
  DATABASE_URL: z.string().min(1),
  BETTER_AUTH_SECRET: z.string().min(32),
  BETTER_AUTH_URL: z.url(),
  CLIENT_URL: z.url(),
  // E-mails transactionnels (Resend) : sans clé, les e-mails sont seulement affichés dans la console
  RESEND_API_KEY: z.string().optional(),
  // L'expéditeur doit appartenir à un domaine vérifié dans Resend
  MAIL_FROM: z.string().min(3).default("EDBM Toliara <onboarding@resend.dev>"),
});

export const env = schema.parse(process.env);
