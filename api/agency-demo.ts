// api/agency-demo.ts
// Vercel Edge Function for Agency Demo Sandbox launch (POST) and token verification (GET)
// Deployed automatically by Vercel under /api/agency-demo

export const config = {
  runtime: "edge",
};

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "GET, POST, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type, Authorization",
  "Content-Type": "application/json",
};

function jsonResponse(payload: Record<string, unknown>, status = 200): Response {
  return new Response(JSON.stringify(payload), {
    status,
    headers: corsHeaders,
  });
}

function escapeHtml(str: string): string {
  return String(str || "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function toBase64Url(input: string): string {
  const bytes = new TextEncoder().encode(input);
  let binary = "";
  for (let i = 0; i < bytes.length; i++) {
    binary += String.fromCharCode(bytes[i]);
  }
  return btoa(binary).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/g, "");
}

function fromBase64Url(b64url: string): string {
  const b64 = b64url.replace(/-/g, "+").replace(/_/g, "/");
  const pad = b64.length % 4 === 0 ? "" : "=".repeat(4 - (b64.length % 4));
  const binary = atob(b64 + pad);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) {
    bytes[i] = binary.charCodeAt(i);
  }
  return new TextDecoder().decode(bytes);
}

async function hmacSha256Hex(secret: string, message: string): Promise<string> {
  const enc = new TextEncoder();
  const key = await crypto.subtle.importKey(
    "raw",
    enc.encode(secret),
    { name: "HMAC", hash: "SHA-256" },
    false,
    ["sign"]
  );
  const sig = await crypto.subtle.sign("HMAC", key, enc.encode(message));
  return Array.from(new Uint8Array(sig))
    .map((b) => b.toString(16).padStart(2, "0"))
    .join("");
}

function randomHex(byteCount: number): string {
  const buf = new Uint8Array(byteCount);
  crypto.getRandomValues(buf);
  return Array.from(buf)
    .map((b) => b.toString(16).padStart(2, "0"))
    .join("");
}

const DISPOSABLE_DOMAINS = new Set([
  "mailinator.com",
  "tempmail.com",
  "10minutemail.com",
  "guerrillamail.com",
  "yopmail.com",
  "throwawaymail.com",
  "trashmail.com",
  "sharklasers.com",
  "dispostable.com",
  "fakeinbox.com",
  "getairmail.com",
  "temp-mail.org",
  "generator.email",
  "emailondeck.com",
  "mohmal.com",
  "tempail.com",
  "mytemp.email",
  "minuteinbox.com",
  "burnerdkim.com",
  "burnermail.io",
]);

const EMAIL_REGEX =
  /^[a-zA-Z0-9.!#$%&'*+/=?^_`{|}~-]+@[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?(?:\.[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?)+$/;

const rateLimitMap = new Map<string, { count: number; expiresAt: number }>();

function isRateLimited(key: string): boolean {
  const now = Date.now();
  const entry = rateLimitMap.get(key);
  if (!entry || now > entry.expiresAt) {
    rateLimitMap.set(key, { count: 1, expiresAt: now + 10 * 60 * 1000 });
    return false;
  }
  if (entry.count >= 5) return true;
  entry.count += 1;
  return false;
}

function getTokenSecret(): string {
  return (
    process.env.BREVO_API_KEY ||
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ||
    "stanomer-agency-demo-token-secret-2026"
  );
}

function getSupabaseConfig() {
  const supabaseUrl =
    process.env.NEXT_PUBLIC_SUPABASE_URL ||
    process.env.VERCEL_PROD_SUPABASE_URL ||
    "https://nbcbfmhztnnhfnapvaet.supabase.co";
  const supabaseKey =
    process.env.SUPABASE_SERVICE_ROLE_KEY ||
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ||
    "sb_publishable_kY2aoizXZkGz2DsG6-sg-Q_Vm2Ef2mq";
  return {
    supabaseUrl,
    headers: {
      apikey: supabaseKey,
      Authorization: `Bearer ${supabaseKey}`,
      "Content-Type": "application/json",
    },
  };
}

async function handlePost(req: Request): Promise<Response> {
  try {
    const ip =
      req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ||
      req.headers.get("x-real-ip") ||
      "127.0.0.1";
    const userAgent = req.headers.get("user-agent") || "";

    const body = await req.json();
    const {
      agencyName,
      email,
      phone,
      city = "Beograd",
      focus = "both",
      modules,
      locale = "sr",
      marketingConsent = false,
    } = body || {};

    const validFocus = ["presales", "aftersales", "both"].includes(focus) ? focus : "both";
    const validModules =
      Array.isArray(modules) && modules.length > 0
        ? modules
        : validFocus === "presales"
        ? ["portfolio_distribution"]
        : validFocus === "aftersales"
        ? ["property_lease_management"]
        : ["portfolio_distribution", "property_lease_management"];

    if (!agencyName || typeof agencyName !== "string" || !agencyName.trim()) {
      return jsonResponse(
        { error: "agency_required", key: "agency_demo_err_agency_required" },
        400
      );
    }

    if (!email || typeof email !== "string" || !EMAIL_REGEX.test(email.trim())) {
      return jsonResponse(
        { error: "invalid_email", key: "agency_demo_err_email_invalid" },
        400
      );
    }

    const cleanEmail = String(email).trim().toLowerCase();
    const emailDomain = cleanEmail.split("@")[1] || "";

    if (DISPOSABLE_DOMAINS.has(emailDomain)) {
      return jsonResponse(
        { error: "disposable_email", key: "agency_demo_err_disposable" },
        400
      );
    }

    if (isRateLimited(`ip:${ip}`) || isRateLimited(`email:${cleanEmail}`)) {
      return jsonResponse(
        { error: "rate_limit_exceeded", key: "agency_demo_err_rate_limit" },
        429
      );
    }

    const cleanAgencyName = String(agencyName).trim();
    const cleanPhone = String(phone || "").trim();
    const cleanCity = String(city || "Beograd").trim();
    const cleanLocale = ["sr", "sr-Cyrl", "en", "ru", "tr"].includes(locale)
      ? locale
      : "sr";

    const expTime = Date.now() + 7 * 24 * 60 * 60 * 1000;
    const expiresAt = new Date(expTime).toISOString();
    const payload = {
      a: cleanAgencyName,
      e: cleanEmail,
      p: cleanPhone,
      c: cleanCity,
      exp: expTime,
      f: validFocus,
      m: validModules,
      l: cleanLocale,
      r: randomHex(6),
    };
    const payloadB64 = toBase64Url(JSON.stringify(payload));
    const signature = (await hmacSha256Hex(getTokenSecret(), payloadB64)).slice(0, 32);
    const token = `${payloadB64}.${signature}`;

    const { supabaseUrl, headers } = getSupabaseConfig();

    try {
      await fetch(`${supabaseUrl}/rest/v1/agency_demo_sessions`, {
        method: "POST",
        headers,
        body: JSON.stringify({
          token,
          agency_name: cleanAgencyName,
          email: cleanEmail,
          phone: cleanPhone || null,
          city: cleanCity,
          expires_at: expiresAt,
        }),
      });
    } catch (dbErr) {
      console.warn("DB error in agency-demo insert:", dbErr);
    }

    if (marketingConsent) {
      try {
        await fetch(`${supabaseUrl}/rest/v1/agency_demo_consents`, {
          method: "POST",
          headers,
          body: JSON.stringify({
            email: cleanEmail,
            agency_name: cleanAgencyName,
            phone: cleanPhone || null,
            city: cleanCity,
            marketing_consent: true,
            consent_text_key: "consent.marketing",
            consent_text_version: "v1.0",
            shown_locale: cleanLocale,
            ip_address: ip,
            user_agent: userAgent,
          }),
        });
      } catch (cErr) {
        console.warn("Consent insert failed:", cErr);
      }
    }

    const host =
      req.headers.get("x-forwarded-host") ||
      req.headers.get("host") ||
      "stanomer.online";
    const protocol = host.includes("localhost") ? "http" : "https";
    const magicLink = `${protocol}://${host}/agency-panel?demo_token=${token}&lang=${cleanLocale}`;

    const apiKey = process.env.BREVO_API_KEY || "";
    const senderEmail = process.env.BREVO_SENDER_EMAIL || "atilbilge@gmail.com";
    const senderName = process.env.BREVO_SENDER_NAME || "Stanomer";
    const adminNotificationEmail =
      process.env.ADMIN_NOTIFICATION_EMAIL || "atilbilge@gmail.com";

    if (apiKey) {
      const focusLabel =
        validFocus === "presales"
          ? "Oglasi i portali (Pre-sales)"
          : validFocus === "aftersales"
          ? "Upravljanje izdavanjem (After-sales)"
          : "Oba modula (Full Suite)";
      const adminSubject = `[Stanomer Lead] Yeni Acente Demo Başlattı: ${cleanAgencyName} (${cleanCity}) [${validFocus.toUpperCase()}]`;
      const cleanPhoneDigits = cleanPhone.replace(/[^\d+]/g, "");
      const waLink = cleanPhoneDigits
        ? `https://wa.me/${cleanPhoneDigits.replace(/^\+/, "")}`
        : null;

      const adminHtmlContent = `<!DOCTYPE html>
<html>
<body style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; background-color: #F8F7F5; padding: 24px; color: #1A1A1A;">
  <div style="max-width: 600px; margin: 0 auto; background: #FFFFFF; border-radius: 10px; border: 1px solid #E5E3DF; overflow: hidden;">
    <div style="background: #12406A; padding: 24px; color: #FFFFFF;">
      <span style="font-size: 11px; text-transform: uppercase; letter-spacing: 0.08em; background: rgba(255,255,255,0.18); padding: 4px 10px; border-radius: 6px; font-weight: 700;">
        Yeni Acente Demo Sandbox
      </span>
      <h1 style="margin: 12px 0 0 0; font-size: 20px; font-weight: 700;">${escapeHtml(cleanAgencyName)}</h1>
      <p style="margin: 4px 0 0 0; font-size: 13px; color: #D8E7F5;">
        Şehir: ${escapeHtml(cleanCity)} &bull; 7 Günlük Test &bull; Dil: ${escapeHtml(cleanLocale)}
      </p>
    </div>
    <div style="padding: 24px;">
      <table style="width: 100%; border-collapse: collapse; font-size: 13px;">
        <tr><td style="padding: 10px 0; border-bottom: 1px solid #E5E3DF; color: #666666; font-weight: 600; width: 140px;">E-posta</td><td style="padding: 10px 0; border-bottom: 1px solid #E5E3DF;"><a href="mailto:${escapeHtml(cleanEmail)}" style="color: #1B5888;">${escapeHtml(cleanEmail)}</a></td></tr>
        <tr><td style="padding: 10px 0; border-bottom: 1px solid #E5E3DF; color: #666666; font-weight: 600;">Telefon</td><td style="padding: 10px 0; border-bottom: 1px solid #E5E3DF;">${escapeHtml(cleanPhone || "Belirtilmedi")}${waLink ? ` &bull; <a href="${waLink}" style="color: #2A6E43; font-weight: 600;">WhatsApp</a>` : ""}</td></tr>
        <tr><td style="padding: 10px 0; border-bottom: 1px solid #E5E3DF; color: #666666; font-weight: 600;">Modül</td><td style="padding: 10px 0; border-bottom: 1px solid #E5E3DF;">${escapeHtml(focusLabel)}</td></tr>
        <tr><td style="padding: 10px 0; color: #666666; font-weight: 600;">Magic Link</td><td style="padding: 10px 0;"><a href="${magicLink}" style="color: #1B5888; word-break: break-all; font-size: 11px;">${magicLink}</a></td></tr>
      </table>
    </div>
  </div>
</body>
</html>`;

      try {
        await fetch("https://api.brevo.com/v3/smtp/email", {
          method: "POST",
          headers: {
            accept: "application/json",
            "content-type": "application/json",
            "api-key": apiKey,
          },
          body: JSON.stringify({
            sender: { name: senderName, email: senderEmail },
            to: [{ email: adminNotificationEmail, name: "Stanomer Ekibi" }],
            subject: adminSubject,
            htmlContent: adminHtmlContent,
          }),
        });
      } catch (mailErr) {
        console.error("Failed to send admin demo notification:", mailErr);
      }
    }

    return jsonResponse({
      success: true,
      token,
      expiresAt,
      magicLink,
      agencyName: cleanAgencyName,
      focus: validFocus,
      locale: cleanLocale,
    });
  } catch (err: any) {
    console.error("agency-demo POST error:", err);
    return jsonResponse({ error: err?.message || "Internal server error" }, 500);
  }
}

async function handleGet(req: Request): Promise<Response> {
  try {
    const { searchParams } = new URL(req.url);
    const token = searchParams.get("token");

    if (!token || !token.trim()) {
      return jsonResponse({ valid: false, error: "Missing token" }, 400);
    }

    const trimmed = token.trim();

    if (trimmed.includes(".")) {
      const [payloadB64, sig] = trimmed.split(".");
      if (payloadB64 && sig) {
        const expectedSig = (await hmacSha256Hex(getTokenSecret(), payloadB64)).slice(0, 32);
        if (sig === expectedSig) {
          try {
            const payload = JSON.parse(fromBase64Url(payloadB64));
            if (Date.now() > payload.exp) {
              return jsonResponse({
                valid: false,
                expired: true,
                agencyName: payload.a,
                expiresAt: new Date(payload.exp).toISOString(),
              });
            }
            return jsonResponse({
              valid: true,
              session: {
                agencyName: payload.a,
                email: payload.e,
                phone: payload.p,
                city: payload.c,
                expiresAt: new Date(payload.exp).toISOString(),
                focus: payload.f || "both",
                active_modules:
                  payload.m ||
                  (payload.f === "presales"
                    ? ["portfolio_distribution"]
                    : payload.f === "aftersales"
                    ? ["property_lease_management"]
                    : ["portfolio_distribution", "property_lease_management"]),
                locale: payload.l || "sr",
              },
            });
          } catch (parseErr) {
            console.warn("Invalid signed token JSON payload:", parseErr);
          }
        }
      }
    }

    const { supabaseUrl, headers } = getSupabaseConfig();
    try {
      const res = await fetch(
        `${supabaseUrl}/rest/v1/agency_demo_sessions?select=id,agency_name,email,phone,city,expires_at&token=eq.${encodeURIComponent(
          trimmed
        )}&limit=1`,
        { method: "GET", headers }
      );
      if (res.ok) {
        const rows = await res.json().catch(() => []);
        const data = Array.isArray(rows) ? rows[0] : null;
        if (data) {
          if (new Date() > new Date(data.expires_at)) {
            return jsonResponse({
              valid: false,
              expired: true,
              agencyName: data.agency_name,
              expiresAt: data.expires_at,
            });
          }
          return jsonResponse({
            valid: true,
            session: {
              agencyName: data.agency_name,
              email: data.email,
              phone: data.phone,
              city: data.city,
              expiresAt: data.expires_at,
            },
          });
        }
      }
    } catch (dbErr) {
      console.warn("DB lookup error in agency-demo GET:", dbErr);
    }

    return jsonResponse({ valid: false, notFound: true });
  } catch (err: any) {
    console.error("agency-demo GET error:", err);
    return jsonResponse({ valid: false, error: err?.message || "Internal server error" }, 500);
  }
}

export async function handler(req: Request): Promise<Response> {
  if (req.method === "OPTIONS") {
    return new Response(null, { status: 204, headers: corsHeaders });
  }
  if (req.method === "GET") return handleGet(req);
  if (req.method === "POST") return handlePost(req);
  return jsonResponse({ error: "Method not allowed" }, 405);
}

export { handler as GET, handler as POST };
export default handler;
