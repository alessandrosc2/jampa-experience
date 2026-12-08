import crypto from "crypto";
import { NextResponse } from "next/server";
import { createSupabaseAdminClient } from "@/lib/supabase/admin";

function verifyMercadoPagoSignature(
  request: Request,
  dataId: string,
  secret: string
): boolean {
  const xSignature = request.headers.get("x-signature");
  const xRequestId = request.headers.get("x-request-id");
  if (!xSignature || !xRequestId) return false;

  const parts = Object.fromEntries(
    xSignature.split(",").map((part) => {
      const [k, v] = part.trim().split("=");
      return [k, v];
    })
  );

  const ts = parts.ts;
  const v1 = parts.v1;
  if (!ts || !v1) return false;

  const manifest = `id:${dataId};request-id:${xRequestId};ts:${ts};`;
  const hmac = crypto
    .createHmac("sha256", secret)
    .update(manifest)
    .digest("hex");

  return hmac === v1;
}

function mapMpStatus(
  mpStatus: string
): "pending" | "approved" | "rejected" | "chargeback" | "refunded" {
  switch (mpStatus) {
    case "approved":
      return "approved";
    case "rejected":
    case "cancelled":
      return "rejected";
    case "refunded":
      return "refunded";
    case "charged_back":
      return "chargeback";
    default:
      return "pending";
  }
}

export async function POST(request: Request) {
  const mpAccessToken = process.env.MERCADOPAGO_ACCESS_TOKEN?.trim();
  const webhookSecret = process.env.MERCADOPAGO_WEBHOOK_SECRET?.trim();
  const adminDb = createSupabaseAdminClient();

  if (!mpAccessToken || !adminDb) {
    return NextResponse.json(
      { error: "Webhook não configurado no servidor." },
      { status: 503 }
    );
  }

  const body = (await request.json().catch(() => null)) as {
    type?: string;
    data?: { id?: string | number };
  } | null;

  const paymentId = body?.data?.id ? String(body.data.id) : null;
  if (!paymentId) {
    return NextResponse.json({ received: true });
  }

  if (
    webhookSecret &&
    !verifyMercadoPagoSignature(request, paymentId, webhookSecret)
  ) {
    return NextResponse.json({ error: "Assinatura inválida." }, { status: 401 });
  }

  // Consulta o status real diretamente na API do Mercado Pago
  const mpRes = await fetch(
    `https://api.mercadopago.com/v1/payments/${paymentId}`,
    {
      headers: {
        Authorization: `Bearer ${mpAccessToken}`,
      },
    }
  );

  if (!mpRes.ok) {
    return NextResponse.json(
      { error: "Falha ao consultar pagamento no Mercado Pago." },
      { status: 502 }
    );
  }

  const paymentData = (await mpRes.json()) as {
    id: number;
    status: string;
    payment_method_id?: string;
    external_reference?: string;
  };

  const purchaseId = paymentData.external_reference;
  if (!purchaseId) {
    return NextResponse.json({ received: true });
  }

  const mappedStatus = mapMpStatus(paymentData.status);

  // Atualiza compra e registra transação
  const { data: purchase } = await adminDb
    .from("purchases")
    .update({ status: mappedStatus })
    .eq("id", purchaseId)
    .select("id, user_id")
    .maybeSingle();

  await adminDb.from("payments").upsert(
    {
      purchase_id: purchaseId,
      provider: "mercadopago",
      provider_payment_id: String(paymentData.id),
      payment_method: paymentData.payment_method_id ?? null,
      status: mappedStatus,
      raw_payload: paymentData,
    },
    { onConflict: "provider_payment_id" }
  );

  if (purchase?.user_id) {
    if (mappedStatus === "approved") {
      // Verifica duração configurável em site_settings
      const { data: pricingSetting } = await adminDb
        .from("site_settings")
        .select("value")
        .eq("key", "product_pricing")
        .maybeSingle();

      const durationDays = (
        pricingSetting?.value as { access_duration_days?: number | null } | null
      )?.access_duration_days;

      const now = new Date();
      const expiresAt =
        durationDays && durationDays > 0
          ? new Date(now.getTime() + durationDays * 86400000).toISOString()
          : null;

      await adminDb.from("user_access").upsert(
        {
          user_id: purchase.user_id,
          purchase_id: purchase.id,
          status: "active",
          granted_at: now.toISOString(),
          expires_at: expiresAt,
          revoked_reason: null,
        },
        { onConflict: "user_id" }
      );
    } else if (mappedStatus === "refunded" || mappedStatus === "chargeback") {
      await adminDb
        .from("user_access")
        .update({
          status: "revoked",
          revoked_reason: `Pagamento ${mappedStatus}`,
        })
        .eq("user_id", purchase.user_id);
    }
  }

  return NextResponse.json({ received: true, status: mappedStatus });
}
