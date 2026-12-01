// api/send-agency-lead.ts
// Vercel Edge Function for Agency Storefront lead / viewing request submissions
// Deployed automatically by Vercel under /api/send-agency-lead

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

const rateLimitMap = new Map<string, { count: number; resetAt: number }>();

function checkRateLimit(ip: string): boolean {
  const now = Date.now();
  const record = rateLimitMap.get(ip);
  if (!record || now > record.resetAt) {
    rateLimitMap.set(ip, { count: 1, resetAt: now + 60 * 60 * 1000 });
    return false;
  }
  if (record.count >= 10) return true;
  record.count += 1;
  return false;
}

export async function handler(req: Request): Promise<Response> {
  if (req.method === "OPTIONS") {
    return new Response(null, { status: 204, headers: corsHeaders });
  }
  if (req.method !== "POST") {
    return jsonResponse({ success: false, message: "Method not allowed" }, 405);
  }

  try {
    const body = await req.json();
    const {
      agencyEmail,
      agencyName,
      ownerName,
      ownerEmail,
      transactionType,
      propertyType,
      location,
      areaSqm,
      expectedPrice,
      notes,
      lang,
      honeypot,
    } = body || {};

    const rawName = String(body?.clientName || body?.ownerName || "").trim();
    const rawPhone = String(body?.clientPhone || body?.ownerPhone || "").trim();
    const rawEmail = String(body?.clientEmail || body?.ownerEmail || "").trim();
    const isViewing = body?.leadType === "viewing_request";

    if (honeypot && typeof honeypot === "string" && honeypot.trim().length > 0) {
      return jsonResponse({ success: true });
    }

    const clientIp =
      req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ||
      req.headers.get("x-real-ip")?.trim() ||
      "127.0.0.1";
    if (checkRateLimit(clientIp)) {
      return jsonResponse(
        {
          success: false,
          message:
            lang === "TR"
              ? "Çok fazla talep gönderildi. Lütfen daha sonra tekrar deneyin."
              : "Too many requests. Please try again later.",
        },
        429
      );
    }

    if (!rawName || !rawPhone) {
      return jsonResponse(
        {
          success: false,
          message:
            lang === "TR"
              ? "Ad Soyad ve Telefon alanları zorunludur."
              : "Name and Phone are required.",
        },
        400
      );
    }

    const targetEmail = String(agencyEmail || "").trim();
    if (!targetEmail || !targetEmail.includes("@")) {
      return jsonResponse(
        {
          success: false,
          message:
            lang === "TR"
              ? "Acente e-posta adresi tanımlı değil."
              : "Agency email address is not configured.",
        },
        400
      );
    }

    const supabaseUrl =
      process.env.NEXT_PUBLIC_SUPABASE_URL ||
      process.env.VERCEL_PROD_SUPABASE_URL ||
      "https://nbcbfmhztnnhfnapvaet.supabase.co";
    const supabaseKey =
      process.env.SUPABASE_SERVICE_ROLE_KEY ||
      process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ||
      "sb_publishable_kY2aoizXZkGz2DsG6-sg-Q_Vm2Ef2mq";

    try {
      const cleanAgencyId = String(body?.agencyId || "").trim() || "demo";
      const normalizedLang = String(lang || "SR_LAT").toUpperCase();
      const systemAuthorMap: Record<string, string> = {
        SR_LAT: "Sistem",
        SR_CYR: "Систем",
        EN: "System",
        TR: "Sistem",
        RU: "Система",
      };
      const viewingCommentMap: Record<string, string> = {
        SR_LAT: "Zahtev za razgledanje poslat sa sajta",
        SR_CYR: "Захтев за разгледање послат са сајта",
        EN: "Viewing request submitted via website",
        TR: "Vitrin sitesinden yer görme randevu talebi gönderildi",
        RU: "Запрос на просмотр отправлен с сайта",
      };
      const ownerCommentMap: Record<string, string> = {
        SR_LAT: "Prijava vlasnika nekretnine poslata sa sajta",
        SR_CYR: "Пријава власника некретнине послата са сајта",
        EN: "Property owner inquiry submitted via website",
        TR: "Vitrin sitesinden mülk sahibi başvurusu yapıldı",
        RU: "Заявка собственника отправлена с сайта",
      };
      const authorName = systemAuthorMap[normalizedLang] || systemAuthorMap.SR_LAT;
      const commentText = isViewing
        ? viewingCommentMap[normalizedLang] || viewingCommentMap.SR_LAT
        : ownerCommentMap[normalizedLang] || ownerCommentMap.SR_LAT;
      const isUuid = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(
        String(body?.listingId || "")
      );

      await fetch(`${supabaseUrl}/rest/v1/agency_leads`, {
        method: "POST",
        headers: {
          apikey: supabaseKey,
          Authorization: `Bearer ${supabaseKey}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          agency_id: cleanAgencyId,
          lead_type: isViewing ? "viewing_request" : "owner_consignment",
          status: "new",
          client_name: rawName,
          client_phone: rawPhone,
          client_email: rawEmail || null,
          transaction_type: transactionType === "izdavanje" ? "izdavanje" : "prodaja",
          property_type: propertyType || "apartment",
          location: location && typeof location === "string" ? location.trim() : null,
          area_sqm: areaSqm && !Number.isNaN(Number(areaSqm)) ? Number(areaSqm) : null,
          expected_price:
            expectedPrice && !Number.isNaN(Number(expectedPrice)) ? Number(expectedPrice) : null,
          currency: "EUR",
          notes: notes && typeof notes === "string" ? notes.trim() : null,
          listing_id: isUuid ? body.listingId : null,
          listing_title: body?.listingTitle || null,
          comments: [
            {
              id: `cmt-${Date.now()}`,
              author_name: authorName,
              text: commentText,
              created_at: new Date().toISOString(),
            },
          ],
        }),
      });
    } catch (dbErr) {
      console.warn("Could not insert agency lead into database:", dbErr);
    }

    const txLabel =
      transactionType === "prodaja"
        ? "Prodaja / Satılık / For Sale"
        : "Izdavanje / Kiralık / For Rent";

    const safeAgencyName = escapeHtml(agencyName || "Partner Agencija");
    const safeOwnerName = escapeHtml(rawName);
    const safeOwnerPhone = escapeHtml(rawPhone);
    const safeOwnerEmail = escapeHtml(rawEmail || "-");
    const safePropertyType = escapeHtml(propertyType || "-");
    const safeLocation = escapeHtml(location || "-");
    const safeArea = escapeHtml(areaSqm ? `${areaSqm} m²` : "-");
    const safePrice = escapeHtml(expectedPrice ? `€${expectedPrice}` : "-");
    const safeNotes = escapeHtml(notes || "-");
    const safeListingTitle = escapeHtml(body?.listingTitle || "-");

    const subject = isViewing
      ? `Zahtev za Razgledanje Nekretnine: ${safeOwnerName} - ${safeListingTitle}`
      : `Nova Ponuda Vlasnika Nekretnine (${txLabel.split(" / ")[0]}): ${safeOwnerName} - ${safeLocation}`;

    const htmlContent = `<!DOCTYPE html>
<html>
<head><meta charset="utf-8"><title>${subject}</title></head>
<body style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; background-color: #F8F7F5; color: #1A1A1A; margin: 0; padding: 24px;">
  <div style="max-width: 600px; margin: 0 auto; background: #FFFFFF; border-radius: 10px; overflow: hidden; border: 1px solid #E5E3DF;">
    <div style="background-color: #12406A; padding: 24px 32px; color: #FFFFFF;">
      <p style="margin: 0 0 6px 0; font-size: 11px; text-transform: uppercase; letter-spacing: 1.2px; color: #D8E7F5;">
        ${safeAgencyName} &bull; Stanomer Vitrin Formu
      </p>
      <h1 style="margin: 0; font-size: 20px; font-weight: 700;">
        ${isViewing ? "Yeni İlan Yer Görme / Randevu Talebi" : "Yeni Mülk Sahibi Yetkilendirme / İlan Talebi"}
      </h1>
    </div>
    <div style="padding: 28px 32px;">
      <table style="width: 100%; border-collapse: collapse; font-size: 14px;">
        ${
          isViewing
            ? `<tr style="border-bottom: 1px solid #E5E3DF; background: #F8F7F5;"><td style="padding: 10px 8px; color: #1B5888; width: 40%;"><strong>İlgili İlan:</strong></td><td style="padding: 10px 8px; font-weight: 700; color: #12406A;">${safeListingTitle}</td></tr>`
            : ""
        }
        <tr style="border-bottom: 1px solid #E5E3DF;"><td style="padding: 10px 0; color: #666666; width: 40%;"><strong>Müşteri / Klijent:</strong></td><td style="padding: 10px 0; font-weight: 600;">${safeOwnerName}</td></tr>
        <tr style="border-bottom: 1px solid #E5E3DF;"><td style="padding: 10px 0; color: #666666;"><strong>Telefon:</strong></td><td style="padding: 10px 0; font-weight: 600;"><a href="tel:${safeOwnerPhone}" style="color: #1B5888; text-decoration: none;">${safeOwnerPhone}</a></td></tr>
        <tr style="border-bottom: 1px solid #E5E3DF;"><td style="padding: 10px 0; color: #666666;"><strong>E-posta:</strong></td><td style="padding: 10px 0;">${safeOwnerEmail}</td></tr>
        <tr style="border-bottom: 1px solid #E5E3DF;"><td style="padding: 10px 0; color: #666666;"><strong>İşlem Türü:</strong></td><td style="padding: 10px 0; font-weight: 600;">${escapeHtml(txLabel)}</td></tr>
        <tr style="border-bottom: 1px solid #E5E3DF;"><td style="padding: 10px 0; color: #666666;"><strong>Emlak Tipi:</strong></td><td style="padding: 10px 0;">${safePropertyType}</td></tr>
        <tr style="border-bottom: 1px solid #E5E3DF;"><td style="padding: 10px 0; color: #666666;"><strong>Konum:</strong></td><td style="padding: 10px 0;">${safeLocation}</td></tr>
        <tr style="border-bottom: 1px solid #E5E3DF;"><td style="padding: 10px 0; color: #666666;"><strong>Alan:</strong></td><td style="padding: 10px 0;">${safeArea}</td></tr>
        <tr style="border-bottom: 1px solid #E5E3DF;"><td style="padding: 10px 0; color: #666666;"><strong>Fiyat:</strong></td><td style="padding: 10px 0; font-weight: 600; color: #2A6E43;">${safePrice}</td></tr>
      </table>
      <div style="margin-top: 20px; padding: 16px; background: #F8F7F5; border-radius: 10px; border: 1px solid #E5E3DF;">
        <p style="margin: 0 0 6px 0; font-size: 12px; font-weight: 700; text-transform: uppercase; color: #666666;">Notlar:</p>
        <p style="margin: 0; font-size: 14px; color: #1A1A1A; white-space: pre-line;">${safeNotes}</p>
      </div>
    </div>
    <div style="background-color: #F8F7F5; padding: 14px 32px; text-align: center; font-size: 12px; color: #666666; border-top: 1px solid #E5E3DF;">
      &copy; ${new Date().getFullYear()} ${safeAgencyName} &bull; Powered by Stanomer Agency Panel
    </div>
  </div>
</body>
</html>`;

    const apiKey = process.env.BREVO_API_KEY || "";
    const senderEmail = process.env.BREVO_SENDER_EMAIL || "atilbilge@gmail.com";
    const senderName = process.env.BREVO_SENDER_NAME || "Stanomer Agency Panel";

    if (!apiKey) {
      return jsonResponse({ success: true, simulated: true });
    }

    const payload: Record<string, unknown> = {
      sender: {
        name: `${agencyName || senderName} (via Stanomer)`,
        email: senderEmail,
      },
      to: [{ email: targetEmail, name: agencyName || targetEmail }],
      subject,
      htmlContent,
    };

    if (ownerEmail && typeof ownerEmail === "string" && ownerEmail.includes("@")) {
      payload.replyTo = {
        email: ownerEmail.trim(),
        name: String(ownerName || ownerEmail).trim(),
      };
    }

    const brevoRes = await fetch("https://api.brevo.com/v3/smtp/email", {
      method: "POST",
      headers: {
        accept: "application/json",
        "content-type": "application/json",
        "api-key": apiKey,
      },
      body: JSON.stringify(payload),
    });

    if (!brevoRes.ok) {
      const errData = await brevoRes.json().catch(() => ({}));
      console.error("Brevo error in send-agency-lead:", errData);
      return jsonResponse(
        { success: false, message: (errData as any)?.message || "Email send error" },
        brevoRes.status
      );
    }

    return jsonResponse({ success: true });
  } catch (err: any) {
    console.error("send-agency-lead error:", err);
    return jsonResponse(
      { success: false, message: err?.message || "Server error" },
      500
    );
  }
}

export { handler as POST };
export default handler;
