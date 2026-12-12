import { betterAuth } from "better-auth";
import { mongodbAdapter } from "@better-auth/mongo-adapter";
import { jwt } from "better-auth/plugins";
import { connectDB } from "./db.js";

const { db, client } = await connectDB();

const clientUrl = process.env.CLIENT_URL?.trim().replace(/\/$/, "");
const authUrl = process.env.BETTER_AUTH_URL?.trim().replace(/\/$/, "");
const isProd =
  process.env.NODE_ENV === "production" || Boolean(authUrl?.startsWith("https://"));

const trustedOrigins = [
  "http://localhost:3000",
  "https://pizzapalace-chi.vercel.app",
  clientUrl,
].filter(Boolean);

export const auth = betterAuth({
  database: mongodbAdapter(db, { client }),
  baseURL: authUrl,
  secret: process.env.BETTER_AUTH_SECRET,
  trustedOrigins,
  account: {
    skipStateCookieCheck: true,
  },
  emailAndPassword: {
    enabled: true,
    minPasswordLength: 6,
  },
  socialProviders: {
    google: {
      clientId: process.env.GOOGLE_CLIENT_ID,
      clientSecret: process.env.GOOGLE_CLIENT_SECRET,
    },
  },
  user: {
    additionalFields: {
      role: {
        type: "string",
        defaultValue: "customer",
        input: true,
      },
      isBlocked: {
        type: "boolean",
        defaultValue: false,
        input: false,
      },
      subscriptionPlan: {
        type: "string",
        defaultValue: "free",
        input: false,
      },
    },
  },
  databaseHooks: {
    user: {
      create: {
        before: async (user) => {
          const safeRole = user.role === "vendor" ? "vendor" : "customer";
          return {
            data: {
              ...user,
              role: safeRole,
              isBlocked: false,
              subscriptionPlan: "free",
            },
          };
        },
      },
    },
  },
  plugins: [jwt()],
  advanced: {
    useSecureCookies: isProd,
    defaultCookieAttributes: {
      sameSite: isProd ? "none" : "lax",
      secure: isProd,
      httpOnly: true,
    },
  },
});