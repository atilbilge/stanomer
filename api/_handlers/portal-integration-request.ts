// api/portal-integration-request.ts
// Vercel Edge Function for Portal Integration & Module Upgrade requests
// Deployed automatically by Vercel under /api/portal-integration-request

export const config = {
  runtime: "edge",
};

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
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

export async function handler(req: Request): Promise<Response> {
  if (req.method === "OPTIONS") {
    return new Response(null, { status: 204, headers: corsHeaders });
  }

  if (req.method !== "POST") {
    return jsonResponse({ success: false, error: "Method not allowed" }, 405);
  }

  try {
    const body = await req.json();
    const agencyId = body?.agencyId ?? body?.agency_id ?? null;
    const agencyName = body?.agencyName ?? body?.agency_name ?? "Stanomer Agency";
    const portalName = body?.portalName ?? body?.portal_name ?? body?.portal_key ?? "";
    const contactPhone = body?.contactPhone ?? body?.contact_phone ?? "";
    const contactEmail = body?.contactEmail ?? body?.contact_email ?? "";
    const portalAccountRef = body?.portalAccountRef ?? body?.portal_account_ref ?? "";
    const notes = body?.notes ?? "";

    if (!portalName || typeof portalName !== "string" || !portalName.trim()) {
      return jsonResponse({ success: false, error: "Portal name is required." }, 400);
    }

    const cleanAgencyName = String(agencyName).trim();
    const cleanPortalName = String(portalName).trim();
    const cleanPhone = String(contactPhone || "").trim();
    const cleanEmail = String(contactEmail || "").trim();
    const cleanRef = String(portalAccountRef || "").trim();
    const cleanNotes = String(notes || "").trim();

    const supabaseUrl =
      process.env.NEXT_PUBLIC_SUPABASE_URL ||
      process.env.VERCEL_PROD_SUPABASE_URL ||
      "https://nbcbfmhztnnhfnapvaet.supabase.co";
    const supabaseKey =
      process.env.SUPABASE_SERVICE_ROLE_KEY ||
      process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ||
      "sb_publishable_kY2aoizXZkGz2DsG6-sg-Q_Vm2Ef2mq";

    // 1. Persist request in Supabase portal_integration_requests table
    let insertedId: string | null = null;
    try {
      const insertRes = await fetch(`${supabaseUrl}/rest/v1/portal_integration_requests`, {
        method: "POST",
        headers: {
          apikey: supabaseKey,
          Authorization: `Bearer ${supabaseKey}`,
          "Content-Type": "application/json",
          Prefer: "return=representation",
        },
        body: JSON.stringify({
          agency_id: agencyId || "demo",
          agency_name: cleanAgencyName,
          portal_name: cleanPortalName,
          contact_phone: cleanPhone || null,
          contact_email: cleanEmail || null,
          portal_account_ref: cleanRef || null,
          notes: cleanNotes || null,
          status: "pending",
        }),
      });
      if (insertRes.ok) {
        const rows = await insertRes.json().catch(() => []);
        if (Array.isArray(rows) && rows[0]?.id) {
          insertedId = rows[0].id;
        }
      } else {
        console.error("Could not insert to portal_integration_requests:", await insertRes.text().catch(() => ""));
      }
    } catch (dbErr) {
      console.error("DB error in portal-integration-request:", dbErr);
    }
    if (!insertedId) {
      return jsonResponse({ success: false, error: "Could not save request." }, 500);
    }

    // 2. Dispatch notification emails via Brevo SMTP API
    const apiKey = process.env.BREVO_API_KEY || process.env.NEXT_PUBLIC_BREVO_API_KEY || "";
    const senderEmail = process.env.BREVO_SENDER_EMAIL || "atilbilge@gmail.com";
    const senderName = process.env.BREVO_SENDER_NAME || "Stanomer";
    const adminNotificationEmail =
      process.env.ADMIN_NOTIFICATION_EMAIL || "atilbilge@gmail.com";

    if (apiKey) {
      const isModuleUpgrade =
        cleanPortalName.toLowerCase().includes("module upgrade") ||
        cleanNotes.toLowerCase().includes("module upgrade");
      const badgeLabel = isModuleUpgrade ? "Modül Yükseltme Talebi" : "Özel Portal Talebi";
      const adminSubject = isModuleUpgrade
        ? `[Stanomer] Yeni Modül Yükseltme Talebi: ${cleanPortalName} (${cleanAgencyName})`
        : `[Stanomer] Yeni Portal Entegrasyon Talebi: ${cleanPortalName} (${cleanAgencyName})`;

      const cleanPhoneDigits = cleanPhone.replace(/[^\d+]/g, "");
      const waLink = cleanPhoneDigits ? `https://wa.me/${cleanPhoneDigits.replace(/^\+/, "")}` : null;

      const adminHtmlContent = `<!DOCTYPE html>
<html>
<head><meta charset="utf-8"></head>
<body style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; background-color: #F8F7F5; margin: 0; padding: 24px; color: #1A1A1A;">
  <div style="max-width: 600px; margin: 0 auto; background: #FFFFFF; border-radius: 10px; border: 1px solid #E5E3DF; overflow: hidden;">
    <div style="background: #12406A; padding: 24px; color: #FFFFFF;">
      <span style="font-size: 11px; text-transform: uppercase; letter-spacing: 0.08em; background: rgba(255,255,255,0.18); padding: 4px 10px; border-radius: 6px; font-weight: 700;">
        ${escapeHtml(badgeLabel)}
      </span>
      <h1 style="margin: 12px 0 0 0; font-size: 20px; font-weight: 700;">
        ${escapeHtml(cleanPortalName)}
      </h1>
      <p style="margin: 4px 0 0 0; font-size: 13px; color: #D8E7F5;">
        Acente: ${escapeHtml(cleanAgencyName)}
      </p>
    </div>

    <div style="padding: 24px;">
      <table style="width: 100%; border-collapse: collapse; font-size: 13px;">
        <tr>
          <td style="padding: 10px 0; border-bottom: 1px solid #E5E3DF; color: #666666; width: 140px; font-weight: 600;">Talep</td>
          <td style="padding: 10px 0; border-bottom: 1px solid #E5E3DF; color: #1A1A1A; font-weight: 700;">${escapeHtml(cleanPortalName)}</td>
        </tr>
        <tr>
          <td style="padding: 10px 0; border-bottom: 1px solid #E5E3DF; color: #666666; font-weight: 600;">Acente Adı</td>
          <td style="padding: 10px 0; border-bottom: 1px solid #E5E3DF; color: #1A1A1A;">${escapeHtml(cleanAgencyName)}</td>
        </tr>
        <tr>
          <td style="padding: 10px 0; border-bottom: 1px solid #E5E3DF; color: #666666; font-weight: 600;">İletişim Telefonu</td>
          <td style="padding: 10px 0; border-bottom: 1px solid #E5E3DF; color: #1A1A1A;">
            <strong>${escapeHtml(cleanPhone || "Belirtilmedi")}</strong>
            ${waLink ? ` &bull; <a href="${waLink}" style="color: #1B5888; text-decoration: none; font-weight: 600;">WhatsApp Aç</a>` : ""}
          </td>
        </tr>
        <tr>
          <td style="padding: 10px 0; border-bottom: 1px solid #E5E3DF; color: #666666; font-weight: 600;">İletişim E-posta</td>
          <td style="padding: 10px 0; border-bottom: 1px solid #E5E3DF; color: #1A1A1A;">
            ${cleanEmail ? `<a href="mailto:${escapeHtml(cleanEmail)}" style="color: #1B5888; text-decoration: none;">${escapeHtml(cleanEmail)}</a>` : "Belirtilmedi"}
          </td>
        </tr>
        <tr>
          <td style="padding: 10px 0; border-bottom: 1px solid #E5E3DF; color: #666666; font-weight: 600;">Hesap No / Ref</td>
          <td style="padding: 10px 0; border-bottom: 1px solid #E5E3DF; color: #1A1A1A;">
            ${escapeHtml(cleanRef || "Belirtilmedi")}
          </td>
        </tr>
        <tr>
          <td style="padding: 10px 0; color: #666666; font-weight: 600; vertical-align: top;">Acente Notları</td>
          <td style="padding: 10px 0; color: #4A4A4A; line-height: 1.5;">
            ${escapeHtml(cleanNotes || "Not eklenmedi.")}
          </td>
        </tr>
      </table>
    </div>

    <div style="background-color: #F8F7F5; padding: 14px 24px; text-align: center; font-size: 12px; color: #666666; border-top: 1px solid #E5E3DF;">
      Stanomer Agency Panel &bull; stanomer.online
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
        console.error("Failed to send admin notification email:", mailErr);
      }

      if (cleanEmail && cleanEmail.includes("@")) {
        const agencySubject = `Potvrda prijema zahteva (${cleanPortalName}) - Stanomer`;
        const agencyHtmlContent = `<!DOCTYPE html>
<html>
<body style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; background-color: #F8F7F5; margin: 0; padding: 24px; color: #1A1A1A;">
  <div style="max-width: 600px; margin: 0 auto; background: #FFFFFF; border-radius: 10px; border: 1px solid #E5E3DF; padding: 24px;">
    <h2 style="color: #12406A; margin-top: 0;">Zahtev je uspešno primljen</h2>
    <p style="font-size: 14px; line-height: 1.6; color: #4A4A4A;">Poštovani,</p>
    <p style="font-size: 14px; line-height: 1.6; color: #4A4A4A;">
      Uspešno smo primili Vaš zahtev za <strong>${escapeHtml(cleanPortalName)}</strong>.
    </p>
    <p style="font-size: 14px; line-height: 1.6; color: #4A4A4A;">
      Naš tim će Vam se javiti u najkraćem roku kako bismo dovršili aktivaciju.
    </p>
    <p style="font-size: 13px; color: #666666; margin-top: 24px; border-top: 1px solid #E5E3DF; padding-top: 16px;">
      Stanomer Tim &bull; <a href="https://stanomer.online" style="color: #1B5888; text-decoration: none;">stanomer.online</a>
    </p>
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
              to: [{ email: cleanEmail, name: cleanAgencyName }],
              subject: agencySubject,
              htmlContent: agencyHtmlContent,
            }),
          });
        } catch (agencyMailErr) {
          console.error("Failed to send agency confirmation email:", agencyMailErr);
        }
      }
    }

    return jsonResponse({ success: true, id: insertedId }, 200);
  } catch (err: any) {
    console.error("portal-integration-request API error:", err);
    return jsonResponse(
      { success: false, error: err?.message || "Internal server error" },
      500
    );
  }
}

export { handler as POST };
export default handler;
