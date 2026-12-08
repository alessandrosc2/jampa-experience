import { NextResponse } from "next/server";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { createSupabaseAdminClient } from "@/lib/supabase/admin";
import { getAppUrl } from "@/lib/env";

export async function POST() {
  const mpAccessToken = process.env.MERCADOPAGO_ACCESS_TOKEN?.trim();
  if (!mpAccessToken) {
    return NextResponse.json(
      {
        error:
          "MERCADOPAGO_ACCESS_TOKEN não configurado no servidor. Adicione a credencial real no .env.local.",
      },
      { status: 503 }
    );
  }

  const supabase = await createSupabaseServerClient();
  const adminDb = createSupabaseAdminClient();
  if (!supabase || !adminDb) {
    return NextResponse.json(
      {
        error:
          "SUPABASE_SERVICE_ROLE_KEY ou URL do Supabase não configurados no servidor.",
      },
      { status: 503 }
    );
  }

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return NextResponse.json(
      { error: "Usuário não autenticado." },
      { status: 401 }
    );
  }

  // Busca preço oficial configurado em site_settings (padrão R$ 47,90)
  const { data: pricingSetting } = await adminDb
    .from("site_settings")
    .select("value")
    .eq("key", "product_pricing")
    .maybeSingle();

  const priceBrl =
    Number(
      (pricingSetting?.value as { price_brl?: number } | null)?.price_brl
    ) || 47.9;
  const amountCents = Math.round(priceBrl * 100);

  // Cria registro de compra pendente no PostgreSQL
  const { data: purchase, error: purchaseErr } = await adminDb
    .from("purchases")
    .insert({
      user_id: user.id,
      amount_cents: amountCents,
      currency: "BRL",
      status: "pending",
    })
    .select("id")
    .single();

  if (purchaseErr || !purchase) {
    return NextResponse.json(
      { error: "Não foi possível registrar o pedido." },
      { status: 500 }
    );
  }

  const appUrl = getAppUrl();
  const isHttps = appUrl.startsWith("https://");

  // Cria preferência real no Mercado Pago (Pix + Cartão)
  const mpRes = await fetch(
    "https://api.mercadopago.com/checkout/preferences",
    {
      method: "POST",
      headers: {
        Authorization: `Bearer ${mpAccessToken}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        items: [
          {
            id: "jampa-experience-acesso",
            title: "Jampa Experience — Guia Turístico Premium",
            description: "Acesso individual ao guia turístico completo de João Pessoa/PB",
            picture_url: `${appUrl}/images/logo-jampa-experience.jpg`,
            quantity: 1,
            currency_id: "BRL",
            unit_price: priceBrl,
          },
        ],
        statement_descriptor: "JAMPA EXPERIENCE",
        payer: {
          email: user.email,
        },
        external_reference: purchase.id,
        ...(isHttps
          ? {
              notification_url: `${appUrl}/api/webhooks/mercadopago`,
              auto_return: "approved",
            }
          : {}),
        back_urls: {
          success: `${appUrl}/guia`,
          pending: `${appUrl}/checkout`,
          failure: `${appUrl}/checkout`,
        },
      }),
    }
  );

  if (!mpRes.ok) {
    const errText = await mpRes.text();
    return NextResponse.json(
      { error: `Erro ao comunicar com Mercado Pago: ${errText}` },
      { status: 502 }
    );
  }

  const preference = (await mpRes.json()) as {
    id: string;
    init_point: string;
  };

  return NextResponse.json({
    purchaseId: purchase.id,
    preferenceId: preference.id,
    initPoint: preference.init_point,
  });
}
