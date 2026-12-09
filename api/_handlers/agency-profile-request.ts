// api/_handlers/agency-profile-request.ts
// Vercel Edge Handler for /real-estate-agencies profile update / removal requests.
// Routed via api/mail.ts (?action=agency-profile-request) <- POST /api/agency-profile-request.
// Never mutates public.agencies; stores PENDING rows in public.agency_profile_requests
// and notifies admin via Brevo.

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type, Authorization",
  "Content-Type": "application/json",
};

const RATE_LIMIT_WINDOW_MS = 60 * 60 * 1000; // 1 hour
const RATE_LIMIT_MAX = 5;
const ipHits = new Map<string, number[]>();

const VALID_REQUEST_TYPES = new Set(["UPDATE", "REMOVE"]);
const VALID_CHANNELS = new Set(["EMAIL", "VIBER", "WHATSAPP"]);
const VALID_LANGUAGE_CODES = new Set([
  "SR", "EN", "RU", "TR", "DE", "FR", "IT", "ES", "ZH", "HU", "HR", "BS",
]);

function jsonResponse(payload: Record<string, unknown>, status = 200): Response {
  return new Response(JSON.stringify(payload), { status, headers: corsHeaders });
}

function escapeHtml(str: string): string {
  return String(str || "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function getClientIp(req: Request): string {
  const xff = req.headers.get("x-forwarded-for");
  if (xff) {
    const first = xff.split(",")[0]?.trim();
    if (first) return first;
  }
  return (
    req.headers.get("x-real-ip")?.trim() ||
    req.headers.get("cf-connecting-ip")?.trim() ||
    "unknown"
  );
}

function checkRateLimit(ip: string): boolean {
  const now = Date.now();
  const recent = (ipHits.get(ip) || []).filter((ts) => now - ts < RATE_LIMIT_WINDOW_MS);
  if (recent.length >= RATE_LIMIT_MAX) {
    ipHits.set(ip, recent);
    return false;
  }
  recent.push(now);
  ipHits.set(ip, recent);
  return true;
}

export async function handler(req: Request): Promise<Response> {
  if (req.method === "OPTIONS") {
    return new Response(null, { status: 204, headers: corsHeaders });
  }

  if (req.method !== "POST") {
    return jsonResponse({ success: false, code: "method_not_allowed", error: "Method not allowed" }, 405);
  }

  try {
    const body = await req.json();

    // 1. Silent honeypot trap for bots
    const honeypot = String(body?.company_fax ?? "").trim();
    if (honeypot.length > 0) {
      return jsonResponse({ success: true }, 200);
    }

    // 2. Validate payload
    const rawAgencyId = body?.agency_id ?? body?.agencyId ?? null;
    const parsedAgencyId =
      rawAgencyId !== null && rawAgencyId !== "" && Number.isInteger(Number(rawAgencyId))
        ? Number(rawAgencyId)
        : null;

    const agencyName = String(body?.agency_name ?? body?.agencyName ?? "").trim().slice(0, 200);
    const requestType = String(body?.request_type ?? body?.requestType ?? "").trim().toUpperCase();
    const contactChannel = String(body?.contact_channel ?? body?.contactChannel ?? "").trim().toUpperCase();
    const contactInfo = String(body?.contact_info ?? body?.contactInfo ?? "").trim().slice(0, 200);
    const websiteUrl =
      requestType === "UPDATE"
        ? String(body?.website_url ?? body?.websiteUrl ?? "").trim().slice(0, 300)
        : "";
    const rawLanguages = Array.isArray(body?.languages_spoken ?? body?.languagesSpoken)
      ? (body?.languages_spoken ?? body?.languagesSpoken)
      : [];
    const languagesSpoken: string[] =
      requestType === "UPDATE"
        ? Array.from(
            new Set(
              rawLanguages
                .map((item: unknown) => String(item || "").trim().toUpperCase())
                .filter((code: string) => VALID_LANGUAGE_CODES.has(code))
            )
          ).slice(0, 12) as string[]
        : [];
    const message = String(body?.message ?? "").trim().slice(0, 2000);
    const persistedMessage =
      languagesSpoken.length > 0
        ? `[Languages: ${languagesSpoken.join(", ")}]${message ? `\n\n${message}` : ""}`.slice(0, 2000)
        : message || null;

    if (!agencyName) {
      return jsonResponse({ success: false, code: "invalid_agency", error: "Agency name is required." }, 400);
    }
    if (!VALID_REQUEST_TYPES.has(requestType)) {
      return jsonResponse({ success: false, code: "invalid_request_type", error: "Invalid request type." }, 400);
    }
    if (!VALID_CHANNELS.has(contactChannel)) {
      return jsonResponse({ success: false, code: "invalid_channel", error: "Invalid contact channel." }, 400);
    }
    if (!contactInfo) {
      return jsonResponse({ success: false, code: "contact_required", error: "Contact info is required." }, 400);
    }
    if (contactChannel === "EMAIL" && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(contactInfo)) {
      return jsonResponse({ success: false, code: "invalid_email", error: "Invalid email address." }, 400);
    }

    // 3. Per-IP rate limit (max 5 requests / hour)
    const ip = getClientIp(req);
    if (!checkRateLimit(ip)) {
      return jsonResponse(
        { success: false, code: "rate_limited", error: "Too many requests. Please try again later." },
        429
      );
    }

    // 4. Persist PENDING request in Supabase public.agency_profile_requests
    // Uses anon key (INSERT-only RLS policy) with return=minimal for least privilege.
    const supabaseUrl =
      process.env.NEXT_PUBLIC_SUPABASE_URL ||
      process.env.VERCEL_PROD_SUPABASE_URL ||
      "https://nbcbfmhztnnhfnapvaet.supabase.co";
    const anonKey =
      process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ||
      process.env.VERCEL_PROD_SUPABASE_ANON_KEY ||
      "sb_publishable_kY2aoizXZkGz2DsG6-sg-Q_Vm2Ef2mq";

    const insertRes = await fetch(`${supabaseUrl}/rest/v1/agency_profile_requests`, {
      method: "POST",
      headers: {
        apikey: anonKey,
        Authorization: `Bearer ${anonKey}`,
        "Content-Type": "application/json",
        Prefer: "return=minimal",
      },
      body: JSON.stringify({
        agency_id: parsedAgencyId,
        agency_name: agencyName,
        request_type: requestType,
        contact_channel: contactChannel,
        contact_info: contactInfo,
        website_url: websiteUrl || null,
        message: persistedMessage,
        status: "PENDING",
      }),
    });

    if (!insertRes.ok) {
      const errTxt = await insertRes.text().catch(() => "");
      console.error("Failed to insert agency_profile_requests:", insertRes.status, errTxt);
      return jsonResponse({ success: false, code: "save_failed", error: "Could not save request." }, 500);
    }

    const insertedId: string | null = null;

    // 5. Notify admin via Brevo (best-effort; DB insert already succeeded)
    const apiKey = process.env.BREVO_API_KEY || process.env.NEXT_PUBLIC_BREVO_API_KEY || "";
    const senderEmail = process.env.BREVO_SENDER_EMAIL || "atilbilge@gmail.com";
    const senderName = process.env.BREVO_SENDER_NAME || "Stanomer";
    const adminEmail = process.env.ADMIN_NOTIFICATION_EMAIL || "atilbilge@gmail.com";

    if (apiKey) {
      const actionLabel = requestType === "REMOVE" ? "Profil Kaldırma" : "Profil Güncelleme";
      const subject = `[Stanomer Dizin] ${actionLabel} Talebi: ${agencyName} (#${parsedAgencyId ?? "-"})`;
      const htmlContent = `
        <div style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; color: #1A1A1A; max-width: 560px; margin: 0 auto; border: 1px solid #E5E3DF; border-radius: 12px; overflow: hidden;">
          <div style="background: #12406A; color: #FFFFFF; padding: 16px 20px;">
            <strong style="font-size: 16px;">Yeni Dizin Profil Talebi (${escapeHtml(requestType)})</strong>
          </div>
          <div style="padding: 20px; font-size: 14px; line-height: 1.6;">
            <p style="margin: 0 0 8px;"><strong>Acente:</strong> ${escapeHtml(agencyName)} (ID: ${escapeHtml(String(parsedAgencyId ?? "-"))})</p>
            <p style="margin: 0 0 8px;"><strong>Talep Türü:</strong> ${escapeHtml(requestType)}</p>
            <p style="margin: 0 0 8px;"><strong>İletişim (${escapeHtml(contactChannel)}):</strong> ${escapeHtml(contactInfo)}</p>
            ${websiteUrl ? `<p style="margin: 0 0 8px;"><strong>Web Sitesi:</strong> ${escapeHtml(websiteUrl)}</p>` : ""}
            ${languagesSpoken.length > 0 ? `<p style="margin: 0 0 8px;"><strong>Hizmet Verilen Diller:</strong> ${escapeHtml(languagesSpoken.join(", "))}</p>` : ""}
            ${message ? `<p style="margin: 12px 0 0; padding: 12px; background: #F8F7F5; border-radius: 8px; border: 1px solid #E5E3DF;"><strong>Mesaj:</strong><br/>${escapeHtml(message)}</p>` : ""}
            <p style="margin: 16px 0 0; font-size: 12px; color: #666666;">Durum: PENDING · Kaynak: stanomer.online/real-estate-agencies</p>
          </div>
        </div>
      `;

      try {
        await fetch("https://api.brevo.com/v3/smtp/email", {
          method: "POST",
          headers: {
            "api-key": apiKey,
            "Content-Type": "application/json",
            accept: "application/json",
          },
          body: JSON.stringify({
            sender: { name: senderName, email: senderEmail },
            to: [{ email: adminEmail }],
            subject,
            htmlContent,
          }),
        });
      } catch (mailErr) {
        console.warn("Admin email notification failed in agency-profile-request:", mailErr);
      }
    }

    return jsonResponse({ success: true, id: insertedId }, 200);
  } catch (err: any) {
    console.error("agency-profile-request error:", err);
    return jsonResponse({ success: false, code: "server_error", error: "Internal server error" }, 500);
  }
}

export { handler as POST };
export default handler;
