import { NextResponse } from "next/server";
import Stripe from "stripe";
import { supabaseAdmin } from "@/lib/supabaseAdmin";

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY!, { apiVersion: "2024-06-20" });

export async function POST(req: Request) {
  const sig = req.headers.get("stripe-signature")!;
  const body = await req.text();

  let event: Stripe.Event;
  event = stripe.webhooks.constructEvent(body, sig, process.env.STRIPE_WEBHOOK_SECRET!);

  if (event.type === "checkout.session.completed") {
    const session = event.data.object as Stripe.Checkout.Session;
    const user_id = session.client_reference_id!;
    const customer = String(session.customer);

    await supabaseAdmin.from("user_plans").upsert({
      user_id,
      plan: "pro",
      stripe_customer_id: customer,
      updated_at: new Date().toISOString(),
    });
  }

  return NextResponse.json({ received: true });
}
