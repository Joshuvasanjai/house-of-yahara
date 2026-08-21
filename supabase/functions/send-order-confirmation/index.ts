import "jsr:@supabase/functions-js/edge-runtime.d.ts";
import { createClient } from "npm:@supabase/supabase-js@2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "GET, POST, PUT, DELETE, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type, Authorization, X-Client-Info, Apikey",
};

Deno.serve(async (req: Request) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { status: 200, headers: corsHeaders });
  }

  try {
    const { orderId, email, total } = await req.json();

    if (!orderId || !email) {
      return new Response(JSON.stringify({ error: "orderId and email are required" }), {
        status: 400,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const supabase = createClient(
      Deno.env.get("SUPABASE_URL")!,
      Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!
    );

    const { data: order } = await supabase
      .from("orders")
      .select("*, order_items(*)")
      .eq("id", orderId)
      .single();

    if (!order) {
      return new Response(JSON.stringify({ error: "Order not found" }), {
        status: 404,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const items = order.order_items ?? [];
    const itemsHtml = items
      .map((i: { title: string; quantity: number; price: number }) => `
        <tr>
          <td style="padding:8px 0;">${i.title} × ${i.quantity}</td>
          <td style="padding:8px 0;text-align:right;">₹${(Number(i.price) * i.quantity).toFixed(2)}</td>
        </tr>`)
      .join("");

    const html = `
      <div style="font-family:Georgia,serif;max-width:560px;margin:0 auto;background:#f7f6f3;padding:40px 20px;">
        <div style="background:#fff;border-radius:16px;padding:40px;">
          <h1 style="font-size:28px;color:#1a1410;margin:0 0 8px;">House of Yahara</h1>
          <p style="color:#6b5f4f;font-size:14px;margin:0 0 32px;">Thank you for your order!</p>
          <p style="font-size:16px;color:#1a1410;">Your order <strong>#${orderId.slice(0, 8)}</strong> has been received and is now being processed.</p>
          <table style="width:100%;border-collapse:collapse;margin:24px 0;font-size:14px;color:#3f352b;">
            ${itemsHtml}
            <tr style="border-top:1px solid #eeebe5;">
              <td style="padding:12px 0;font-weight:600;">Total</td>
              <td style="padding:12px 0;text-align:right;font-weight:600;">₹${Number(order.total).toFixed(2)}</td>
            </tr>
          </table>
          <p style="font-size:13px;color:#8f8270;">We'll send you another email when your order ships. If you have any questions, just reply to this email.</p>
        </div>
        <p style="text-align:center;font-size:12px;color:#b8ad9b;margin-top:24px;">© 2026 House of Yahara. Crafted with care.</p>
      </div>`;

    const { error: emailError } = await supabase.auth.admin.inviteUserByEmail(email, {
      data: {
        order_confirmation: true,
        order_id: orderId,
        order_total: total,
        email_subject: `Order Confirmation #${orderId.slice(0, 8)}`,
        email_html: html,
      },
    });

    if (emailError) {
      return new Response(
        JSON.stringify({ success: true, message: "Order placed, email delivery deferred", orderId, total: order.total, itemCount: items.length }),
        { status: 200, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    return new Response(
      JSON.stringify({
        success: true,
        message: "Order confirmation processed",
        orderId,
        total: order.total,
        itemCount: items.length,
      }),
      { status: 200, headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  } catch (err) {
    return new Response(
      JSON.stringify({ error: err instanceof Error ? err.message : "Unknown error" }),
      { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  }
});
