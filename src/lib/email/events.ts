import { accountCreatedTemplate } from "@/lib/email/templates/account-created";
import { chefInterestAcceptedTemplate } from "@/lib/email/templates/chef-interest-accepted";
import { chefInterestRejectedTemplate } from "@/lib/email/templates/chef-interest-rejected";
import { chefInterestSubmittedTemplate } from "@/lib/email/templates/chef-interest-submitted";
import { createEmailTemplate, type EmailTemplate } from "@/lib/email/templates";
import { dealAgreedTemplate } from "@/lib/email/templates/deal-agreed";
import { eventCompletedTemplate } from "@/lib/email/templates/event-completed";
import { eventInviteTemplate } from "@/lib/email/templates/event-invite";
import { ratingSubmittedTemplate } from "@/lib/email/templates/rating-submitted";

type EventInput = {
  actionUrl?: string;
  actorName?: string;
  email?: string | null;
  eventTitle?: string;
  role?: string;
};

export const emailEvents = {
  accountCreated(input: EventInput) {
    sendNotification(input.email, accountCreatedTemplate(toAppUrl(input.actionUrl)));
  },
  verifyAccount(input: EventInput) {
    sendNotification(
      input.email,
      createEmailTemplate({
        actionUrl: toAppUrl(input.actionUrl),
        body: "Confirm your email address to create events, submit chef interests, send invites, and rate events.",
        title: "Verify your ChefHosts account",
      }),
    );
  },
  roleAdded(input: EventInput) {
    sendNotification(
      input.email,
      createEmailTemplate({
        actionUrl: toAppUrl(input.actionUrl),
        body: `The ${input.role ?? "new"} role was added to your ChefHosts account.`,
        title: "Role added to account",
      }),
    );
  },
  newChefInterest(input: EventInput) {
    sendNotification(
      input.email,
      chefInterestSubmittedTemplate(
        input.eventTitle,
        input.actorName ?? "A chef",
        toAppUrl(input.actionUrl),
      ),
    );
  },
  guestAcceptedInvite(input: EventInput) {
    sendNotification(
      input.email,
      createEmailTemplate({
        actionUrl: toAppUrl(input.actionUrl),
        body: `${input.actorName ?? "A guest"} accepted the invitation for ${input.eventTitle ?? "your event"}.`,
        title: "Guest accepted event invitation",
      }),
    );
  },
  guestDeclinedInvite(input: EventInput) {
    sendNotification(
      input.email,
      createEmailTemplate({
        actionUrl: toAppUrl(input.actionUrl),
        body: `${input.actorName ?? "A guest"} declined the invitation for ${input.eventTitle ?? "your event"}.`,
        title: "Guest declined event invitation",
      }),
    );
  },
  eventRatingSubmitted(input: EventInput) {
    sendNotification(
      input.email,
      ratingSubmittedTemplate(input.eventTitle, toAppUrl(input.actionUrl)),
    );
  },
  dealAgreed(input: EventInput) {
    sendNotification(
      input.email,
      dealAgreedTemplate(input.eventTitle, toAppUrl(input.actionUrl)),
    );
  },
  eventCompleted(input: EventInput) {
    sendNotification(
      input.email,
      eventCompletedTemplate(input.eventTitle, toAppUrl(input.actionUrl)),
    );
  },
  interestSubmittedConfirmation(input: EventInput) {
    sendNotification(
      input.email,
      createEmailTemplate({
        actionUrl: toAppUrl(input.actionUrl),
        body: `Your interest was submitted for ${input.eventTitle ?? "the host event"}.`,
        title: "Interest submitted confirmation",
      }),
    );
  },
  interestAccepted(input: EventInput) {
    sendNotification(
      input.email,
      chefInterestAcceptedTemplate(input.eventTitle, toAppUrl(input.actionUrl)),
    );
  },
  interestRejected(input: EventInput) {
    sendNotification(
      input.email,
      chefInterestRejectedTemplate(input.eventTitle, toAppUrl(input.actionUrl)),
    );
  },
  anonymousGuestRatingsAvailable(input: EventInput) {
    sendNotification(
      input.email,
      createEmailTemplate({
        actionUrl: toAppUrl(input.actionUrl),
        body: `New anonymous guest ratings are available for ${input.eventTitle ?? "an event you cooked"}.`,
        title: "New anonymous guest ratings available",
      }),
    );
  },
  eventInvitationReceived(input: EventInput) {
    sendNotification(
      input.email,
      eventInviteTemplate(input.eventTitle, toAppUrl(input.actionUrl)),
    );
  },
  inviteAcceptedConfirmation(input: EventInput) {
    sendNotification(
      input.email,
      createEmailTemplate({
        actionUrl: toAppUrl(input.actionUrl),
        body: `Your invite for ${input.eventTitle ?? "the event"} was accepted. You can rate anonymously after attending.`,
        title: "Invite accepted confirmation",
      }),
    );
  },
  ratingReminderPlaceholder(input: EventInput) {
    sendNotification(
      input.email,
      createEmailTemplate({
        actionUrl: toAppUrl(input.actionUrl),
        body: `Reminder placeholder: rate ${input.eventTitle ?? "your ChefHosts event"} after attending.`,
        title: "Rating reminder",
      }),
    );
  },
  ratingSubmittedConfirmation(input: EventInput) {
    sendNotification(
      input.email,
      createEmailTemplate({
        actionUrl: toAppUrl(input.actionUrl),
        body: "Thanks. Your guest ratings and comments were submitted anonymously.",
        title: "Rating submitted confirmation",
      }),
    );
  },
  adminNewUser(input: EventInput) {
    sendNotification(
      input.email,
      createEmailTemplate({
        actionUrl: toAppUrl(input.actionUrl),
        body: `${input.actorName ?? "A user"} created a ChefHosts account.`,
        title: "Admin: new user created",
      }),
    );
  },
  adminNewEvent(input: EventInput) {
    sendNotification(
      input.email,
      createEmailTemplate({
        actionUrl: toAppUrl(input.actionUrl),
        body: `${input.actorName ?? "A user"} created ${input.eventTitle ?? "a new event"}.`,
        title: "Admin: new event created",
      }),
    );
  },
  adminFlaggedContentPlaceholder(input: EventInput) {
    sendNotification(
      input.email,
      createEmailTemplate({
        actionUrl: toAppUrl(input.actionUrl),
        body: "Flagged content placeholder notification for future moderation workflows.",
        title: "Admin: flagged content placeholder",
      }),
    );
  },
};

function sendNotification(
  to: string | null | undefined,
  template: EmailTemplate,
) {
  if (!to) {
    return;
  }

  if (typeof window !== "undefined") {
    if (process.env.NODE_ENV !== "production") {
      console.info("[chefhosts:email:client-skip]", {
        subject: template.subject,
        to,
      });
    }
    return;
  }

  void import("@/lib/email/send-email")
    .then(({ sendEmailSafely }) => {
      sendEmailSafely({
        html: template.html,
        subject: template.subject,
        text: template.text,
        to,
      });
    })
    .catch((error) => {
      console.warn("[chefhosts:email:error]", {
        error: error instanceof Error ? error.message : "Unknown email error",
        subject: template.subject,
        to,
      });
    });
}

function toAppUrl(path?: string) {
  if (!path) {
    return undefined;
  }

  if (path.startsWith("http://") || path.startsWith("https://")) {
    return path;
  }

  const baseUrl =
    process.env.NEXT_PUBLIC_APP_URL?.replace(/\/$/, "") ||
    process.env.AUTH_URL?.replace(/\/$/, "") ||
    "http://localhost:3000";

  return `${baseUrl}${path.startsWith("/") ? "" : "/"}${path}`;
}
