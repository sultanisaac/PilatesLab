export interface XenditCreateInvoiceParams {
  externalId: string;
  amountIDR: number;
  payerEmail: string;
  payerName: string;
  description: string;
  successRedirectUrl: string;
  failureRedirectUrl: string;
}

export interface XenditInvoiceResult {
  mode: "xendit_live" | "sandbox";
  xenditInvoiceId: string;
  invoiceUrl?: string;
  status: "PENDING" | "PAID" | "EXPIRED";
  paymentChannel?: string;
}

export function isXenditConfigured(): boolean {
  return Boolean(process.env.XENDIT_SECRET_KEY && process.env.XENDIT_SECRET_KEY.trim().length > 8);
}

export function getAppBaseUrl(requestHeaders?: Headers): string {
  if (process.env.APP_BASE_URL && process.env.APP_BASE_URL.trim()) {
    return process.env.APP_BASE_URL.trim().replace(/\/+$/, "");
  }
  if (process.env.VERCEL_URL && process.env.VERCEL_URL.trim()) {
    return `https://${process.env.VERCEL_URL.trim().replace(/\/+$/, "")}`;
  }
  if (requestHeaders) {
    const host = requestHeaders.get("x-forwarded-host") || requestHeaders.get("host");
    const proto = requestHeaders.get("x-forwarded-proto") || "http";
    if (host) {
      return `${proto}://${host}`;
    }
  }
  return "http://localhost:3000";
}

export async function createXenditInvoice(
  params: XenditCreateInvoiceParams
): Promise<XenditInvoiceResult> {
  const secretKey = process.env.XENDIT_SECRET_KEY?.trim();

  if (!secretKey) {
    return {
      mode: "sandbox",
      xenditInvoiceId: `XND${Date.now().toString().slice(-8)}`,
      status: "PENDING",
    };
  }

  const basicAuth = Buffer.from(`${secretKey}:`).toString("base64");
  const response = await fetch("https://api.xendit.co/v2/invoices", {
    method: "POST",
    headers: {
      Authorization: `Basic ${basicAuth}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      external_id: params.externalId,
      amount: Math.round(params.amountIDR),
      currency: "IDR",
      payer_email: params.payerEmail,
      description: params.description,
      customer: {
        given_names: params.payerName,
        email: params.payerEmail,
      },
      success_redirect_url: params.successRedirectUrl,
      failure_redirect_url: params.failureRedirectUrl,
      invoice_duration: 3600,
    }),
  });

  if (!response.ok) {
    const errText = await response.text();
    throw new Error(`Xendit API error (${response.status}): ${errText}`);
  }

  const data = (await response.json()) as {
    id: string;
    invoice_url: string;
    status: string;
    payment_channel?: string;
  };

  return {
    mode: "xendit_live",
    xenditInvoiceId: data.id,
    invoiceUrl: data.invoice_url,
    status:
      data.status === "PAID" || data.status === "SETTLED"
        ? "PAID"
        : data.status === "EXPIRED"
          ? "EXPIRED"
          : "PENDING",
    paymentChannel: data.payment_channel,
  };
}

export async function fetchXenditInvoiceStatus(xenditInvoiceId: string): Promise<{
  status: "PENDING" | "PAID" | "EXPIRED";
  paymentChannel?: string;
} | null> {
  const secretKey = process.env.XENDIT_SECRET_KEY?.trim();
  if (!secretKey || !xenditInvoiceId) return null;

  const basicAuth = Buffer.from(`${secretKey}:`).toString("base64");
  const response = await fetch(
    `https://api.xendit.co/v2/invoices/${encodeURIComponent(xenditInvoiceId)}`,
    {
      method: "GET",
      headers: {
        Authorization: `Basic ${basicAuth}`,
      },
    }
  );

  if (!response.ok) return null;

  const data = (await response.json()) as {
    status: string;
    payment_channel?: string;
    payment_method?: string;
  };

  const normalized: "PENDING" | "PAID" | "EXPIRED" =
    data.status === "PAID" || data.status === "SETTLED"
      ? "PAID"
      : data.status === "EXPIRED"
        ? "EXPIRED"
        : "PENDING";

  return {
    status: normalized,
    paymentChannel: data.payment_channel || data.payment_method,
  };
}

export function verifyXenditWebhookToken(headerToken: string | null): boolean {
  const configured = process.env.XENDIT_WEBHOOK_TOKEN?.trim();
  if (!configured) return true; // Sandbox / unconfigured local test
  return Boolean(headerToken && headerToken.trim() === configured);
}

