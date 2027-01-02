import { after } from "next/server";
import { betterAuth } from "better-auth";
import { APIError } from "better-auth/api";
import { organization } from "better-auth/plugins/organization";
import { getAssistantForOffice } from "@/lib/assistants";
import { getAccount } from "@/lib/billing/accounts";
import { deleteConnectionOf } from "@/lib/calendar/store";
import { makePool } from "@/lib/demo/db";
import { plainName, sendAccountMail } from "./mail";

const baseURL = process.env.BETTER_AUTH_URL;
/** The return address Google and Microsoft already approved for the calendar; that route passes logins on. */
const redirectURI = (provider: "google" | "microsoft") => `${baseURL}/api/calendar/callback/${provider}`;

export const googleLogin = () => Boolean(process.env.GOOGLE_CLIENT_ID && process.env.GOOGLE_CLIENT_SECRET);
/** Off until Microsoft has approved the publisher. */
export const microsoftLogin = () => process.env.MICROSOFT_LOGIN === "1" && Boolean(process.env.MICROSOFT_CLIENT_ID && process.env.MICROSOFT_CLIENT_SECRET);

/** Someone who already has a Klerk of their own would lose sight of it by joining another office. */
export async function hasOwnKlerk(officeId: string): Promise<boolean> {
  const [assistant, account] = await Promise.all([getAssistantForOffice(officeId), getAccount(officeId)]);
  return Boolean(assistant || account?.subscriptionId);
}

export const auth = betterAuth({
  appName: "Klerk AI",
  baseURL,
  database: makePool(3),
  user: { modelName: "klerk_users" },
  session: { modelName: "klerk_sessions" },
  account: { modelName: "klerk_logins", encryptOAuthTokens: true },
  verification: { modelName: "klerk_verifications" },
  rateLimit: { storage: "database", modelName: "klerk_rate_limits" },
  advanced: {
    ipAddress: { ipAddressHeaders: ["x-vercel-forwarded-for", "x-forwarded-for"] },
    // Mails go out after the answer, so the response time does not tell whether an address is known.
    backgroundTasks: { handler: (promise) => after(() => promise) },
  },
  emailAndPassword: {
    enabled: true,
    requireEmailVerification: true,
    revokeSessionsOnPasswordReset: true,
    sendResetPassword: ({ user, url }) =>
      sendAccountMail({
        to: user.email,
        subject: "Nieuw wachtwoord kiezen",
        lines: ["Klik op de knop om een nieuw wachtwoord te kiezen. De link werkt één uur."],
        button: { label: "Nieuw wachtwoord kiezen", url },
        after: "Heb je dit niet aangevraagd? Dan hoef je niets te doen.",
      }),
    // The sign-up screen never says that an address is already known; the owner of the address hears it by mail.
    onExistingUserSignUp: ({ user }) =>
      sendAccountMail({
        to: user.email,
        subject: "Je hebt al een account bij Klerk AI",
        lines: ["Je hebt je aangemeld met dit e-mailadres, maar je hebt al een account. Je kunt gewoon inloggen."],
        button: { label: "Inloggen", url: `${baseURL}/inloggen` },
        after: "Weet je je wachtwoord niet meer? Kies op de inlogpagina voor Wachtwoord vergeten.",
      }),
  },
  emailVerification: {
    sendOnSignUp: true,
    sendOnSignIn: true,
    autoSignInAfterVerification: true,
    expiresIn: 60 * 60 * 24,
    sendVerificationEmail: ({ user, url }) =>
      sendAccountMail({
        to: user.email,
        subject: "Bevestig je e-mailadres",
        lines: ["Welkom bij Klerk AI. Klik op de knop om je e-mailadres te bevestigen. De link werkt 24 uur."],
        button: { label: "E-mailadres bevestigen", url },
        after: "Heb jij je niet aangemeld? Klik dan niet op de knop.",
      }),
  },
  socialProviders: {
    ...(googleLogin() && {
      google: { clientId: process.env.GOOGLE_CLIENT_ID!, clientSecret: process.env.GOOGLE_CLIENT_SECRET!, redirectURI: redirectURI("google"), prompt: "select_account" as const },
    }),
    ...(microsoftLogin() && {
      // A company can put any address on a Microsoft account, so it has to be confirmed by mail first.
      microsoft: {
        clientId: process.env.MICROSOFT_CLIENT_ID!,
        clientSecret: process.env.MICROSOFT_CLIENT_SECRET!,
        redirectURI: redirectURI("microsoft"),
        prompt: "select_account" as const,
        disableProfilePhoto: true,
        requireEmailVerification: true,
      },
    }),
  },
  // Offices are made automatically (see session.ts); these plugin routes are not used by the site.
  disabledPaths: [
    "/organization/create",
    "/organization/update",
    "/organization/delete",
    "/organization/leave",
    "/organization/set-active",
    "/organization/update-member-role",
  ],
  plugins: [
    organization({
      allowUserToCreateOrganization: false,
      disableOrganizationDeletion: true,
      requireEmailVerificationOnInvitation: true,
      invitationExpiresIn: 60 * 60 * 24 * 7,
      // As many colleagues as an office wants. Only open invitations have a limit, so nobody can use this to send bulk mail.
      membershipLimit: 100_000,
      invitationLimit: 100,
      schema: {
        organization: { modelName: "klerk_offices" },
        member: { modelName: "klerk_office_members" },
        invitation: { modelName: "klerk_office_invitations" },
      },
      sendInvitationEmail: async ({ email, inviter, organization: office }) => {
        const name = plainName(inviter.user.name) || "Een collega";
        const company = plainName((await getAssistantForOffice(office.id))?.data.site.name ?? "");
        return sendAccountMail({
          to: email,
          subject: `${name} nodigt je uit voor Klerk AI${company && ` van ${company}`}`,
          // No other e-mail addresses in the text: an address that is not the sender's looks like phishing to spam filters.
          lines: [`${name} wil samen met jou Klerk AI${company && ` van ${company}`} gebruiken. Je krijgt een eigen account en ziet dezelfde aanvragen.`],
          button: { label: "Uitnodiging bekijken", url: `${baseURL}/uitnodiging` },
          after: "Meld je aan met het e-mailadres waarop je deze mail kreeg. De uitnodiging is 7 dagen geldig.",
        });
      },
      organizationHooks: {
        beforeAcceptInvitation: async ({ user }) => {
          const { officeOf } = await import("./session");
          const own = await officeOf(user.id);
          if (own && (await hasOwnKlerk(own.officeId))) throw new APIError("CONFLICT", { code: "HAS_OWN_KLERK", message: "This user already has an assistant" });
        },
        afterRemoveMember: async ({ member }) => {
          await deleteConnectionOf(member.organizationId, member.userId);
        },
      },
    }),
  ],
});
