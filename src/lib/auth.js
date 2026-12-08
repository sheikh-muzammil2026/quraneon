import { betterAuth } from "better-auth";
import { MongoClient } from "mongodb";
import { mongodbAdapter } from "better-auth/adapters/mongodb";
import { emailOTP } from "better-auth/plugins";
import { sendVerificationOtpEmail } from "@/lib/mailer";
import { verifyEmailServer } from "@/lib/email-verify-server";

const uri = process.env.MONGODB_URI;

// Global singleton pattern to prevent multiple open connection pools
let client;
if (!global._mongoClientInstance) {
  client = new MongoClient(uri, {
    serverSelectionTimeoutMS: 5000,
    connectTimeoutMS: 5000,
  });
  global._mongoClientInstance = client;
} else {
  client = global._mongoClientInstance;
}

const db = client.db("imadrasah");

// Public social OAuth sign-in/sign-up is disabled; accounts are provisioned on enrollment/teacher approval.
const socialProviders = {};

const trustedOrigins = [
  process.env.BETTER_AUTH_URL,
  process.env.NEXT_PUBLIC_BETTER_AUTH_URL,
  "http://localhost:3000",
  "http://127.0.0.1:3000",
].filter(Boolean);

export const auth = betterAuth({
  baseURL: process.env.BETTER_AUTH_URL || "http://localhost:3000",
  secret: process.env.BETTER_AUTH_SECRET,
  trustedOrigins,
  database: mongodbAdapter(db, {
    client,
  }),
  emailAndPassword: {
    enabled: true,
    autoSignIn: false,
  },
  socialProviders,
  user: {
    modelName: "users",
    additionalFields: {
      role: {
        type: "string",
        defaultValue: "student",
      },
      status: {
        type: "string",
        defaultValue: "active",
      },
    },
  },
  databaseHooks: {
    user: {
      create: {
        before: async (user) => {
          const normalizedEmail = String(user?.email || "").trim().toLowerCase();
          return {
            data: {
              ...user,
              email: normalizedEmail || user.email,
              role: user.role || "student",
              status: user.status || "active",
            },
          };
        },
      },
    },
  },
  plugins: [
    emailOTP({
      otpLength: 6,
      expiresIn: 600, // 10 minutes
      allowedAttempts: 5,
      storeOTP: "hashed",
      overrideDefaultEmailVerification: true,
      sendVerificationOTP: async ({ email, otp, type }) => {
        const check = await verifyEmailServer(email);
        if (!check.isValid) {
          throw new Error(
            check.message ||
              "অনুগ্রহ করে একটি সঠিক ও বৈধ জিমেইল/ইমেইল ঠিকানা দিন।"
          );
        }

        const existingUser = await db
          .collection("users")
          .findOne({ email: check.normalized })
          .catch(() => null);

        await sendVerificationOtpEmail({
          toEmail: check.normalized,
          otp,
          userName: existingUser?.name || "",
          purpose: type || "sign-in",
          expiryMinutes: 10,
        });
      },
    }),
  ],
});
