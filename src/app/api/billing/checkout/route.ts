import { NextResponse } from "next/server";
import Stripe from "stripe";

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY!, { apiVersion: "2024-06-20" });

export async function POST(req: Request) {
  const { user_id } = await req.json();

  const session = await stripe.checkout.sessions.create({
    mode: "subscription",
    line_items: [{ price: process.env.NEXT_PUBLIC_STRIPE_PRICE_ID!, quantity: 1 }],
    success_url: "http://localhost:3000/billing/success",
    cancel_url: "http://localhost:3000/billing/cancel",
    client_reference_id: user_id,
  });

  return NextResponse.json({ url: session.url });
}
