import { verifyWebhook } from "@clerk/nextjs/webhooks";
import { NextRequest } from "next/server";
import { prisma } from "@/lib/prisma";

export async function POST(req: NextRequest) {
  try {
    const evt = await verifyWebhook(req);

    if (evt.type === "user.created" || evt.type === "user.updated") {
      const userId = evt.data.id;

      const primaryEmail =
        evt.data.email_addresses?.find(
          (e) => e.id === evt.data.primary_email_address_id
        )?.email_address ?? null;

      const fullName =
        [evt.data.first_name, evt.data.last_name].filter(Boolean).join(" ") ||
        null;

      await prisma.user.upsert({
        where: { clerkUserId: userId },
        update: {
          email: primaryEmail,
          fullName,
          imageUrl: evt.data.image_url ?? null,
        },
        create: {
          clerkUserId: userId,
          email: primaryEmail ?? `${userId}@no-email.local`, // fallback if needed
          fullName,
          imageUrl: evt.data.image_url ?? null,
        },
      });
    }

    if (evt.type === "user.deleted") {
      const userId = evt.data.id;
      if (userId) {
        await prisma.user.deleteMany({ where: { clerkUserId: userId } });
      }
    }

    return new Response("OK", { status: 200 });
  } catch (err) {
    console.error("Webhook error:", err);
    return new Response("Invalid webhook", { status: 400 });
  }
}
