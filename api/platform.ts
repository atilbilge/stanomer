// api/platform.ts
// Unified Vercel Edge Router (keeps root api/ within Vercel Hobby 12-function limit)
// Routed via vercel.json rewrites (?action=...):
//   - domain-verify            <- GET  /api/domain/verify
//   - lookup-referral-agency   <- POST /api/lookup-referral-agency
//   - register-referral-agency <- POST /api/register-referral-agency
//   - send-referral-qr         <- POST /api/send-referral-qr
//   - stats-request-otp        <- POST /api/agency-stats/request-otp
//   - stats-verify-otp         <- POST /api/agency-stats/verify-otp
//   - stats-dashboard          <- GET  /api/agency-stats/dashboard
//   - stats-logout             <- POST /api/agency-stats/logout

export const config = {
  runtime: "edge",
};

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "GET, POST, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type, Authorization",
  "Content-Type": "application/json",
};

function jsonResponse(
  payload: Record<string, unknown>,
  status = 200,
  extraHeaders?: Record<string, string>
): Response {
  return new Response(JSON.stringify(payload), {
    status,
    headers: { ...corsHeaders, ...(extraHeaders || {}) },
  });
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

function toBase64Url(input: string): string {
  const bytes = new TextEncoder().encode(input);
  let binary = "";
  for (let i = 0; i < bytes.length; i++) binary += String.fromCharCode(bytes[i]);
  return btoa(binary).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/g, "");
}

function fromBase64Url(b64url: string): string {
  const b64 = b64url.replace(/-/g, "+").replace(/_/g, "/");
  const pad = b64.length % 4 === 0 ? "" : "=".repeat(4 - (b64.length % 4));
  const binary = atob(b64 + pad);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) bytes[i] = binary.charCodeAt(i);
  return new TextDecoder().decode(bytes);
}

async function sha256Hex(message: string): Promise<string> {
  const digest = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(message));
  return Array.from(new Uint8Array(digest))
    .map((b) => b.toString(16).padStart(2, "0"))
    .join("");
}

async function hmacSha256Base64Url(secret: string, message: string): Promise<string> {
  const enc = new TextEncoder();
  const key = await crypto.subtle.importKey(
    "raw",
    enc.encode(secret),
    { name: "HMAC", hash: "SHA-256" },
    false,
    ["sign"]
  );
  const sig = new Uint8Array(await crypto.subtle.sign("HMAC", key, enc.encode(message)));
  let binary = "";
  for (let i = 0; i < sig.length; i++) binary += String.fromCharCode(sig[i]);
  return btoa(binary).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/g, "");
}

function slugify(text: string): string {
  const map: Record<string, string> = {
    ç: "c", Ç: "c", ğ: "g", Ğ: "g", ı: "i", İ: "i",
    ö: "o", Ö: "o", ş: "s", Ş: "s", ü: "u", Ü: "u",
    č: "c", Č: "c", ć: "c", Ć: "c", đ: "dj", Đ: "dj",
    š: "s", Š: "s", ž: "z", Ž: "z",
  };
  return text
    .split("")
    .map((c) => map[c] || c)
    .join("")
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, "")
    .replace(/[\s_]+/g, "-")
    .replace(/-+/g, "-")
    .replace(/^-+|-+$/g, "");
}

async function getSupabaseExactCount(
  supabaseUrl: string,
  headers: Record<string, string>,
  queryPath: string
): Promise<number> {
  try {
    const res = await fetch(`${supabaseUrl}/rest/v1/${queryPath}`, {
      method: "HEAD",
      headers: { ...headers, Prefer: "count=exact" },
    });
    const contentRange = res.headers.get("content-range") || "";
    const totalStr = contentRange.split("/")[1];
    const parsed = totalStr ? parseInt(totalStr, 10) : 0;
    return Number.isNaN(parsed) ? 0 : parsed;
  } catch {
    return 0;
  }
}

async function getReferralStats(code: string, slug: string) {
  const { supabaseUrl, headers } = getSupabaseConfig();
  const cleanSlug = (slug || "").split("-")[0] || slug;
  const conditions = [
    `referred_by_agency_code.ilike.${encodeURIComponent(code)}`,
    `referred_by_agency_code.ilike.${encodeURIComponent(slug)}`,
  ];
  if (cleanSlug && cleanSlug.length >= 3) {
    conditions.push(`referred_by_agency_code.ilike.${encodeURIComponent(`%${cleanSlug}%`)}`);
  }
  const orParam = `or=(${conditions.join(",")})`;
  const [totalReferred, landlordCount, tenantCount] = await Promise.all([
    getSupabaseExactCount(supabaseUrl, headers, `profiles?select=id&${orParam}`),
    getSupabaseExactCount(supabaseUrl, headers, `profiles?select=id&role=eq.landlord&${orParam}`),
    getSupabaseExactCount(supabaseUrl, headers, `profiles?select=id&role=eq.tenant&${orParam}`),
  ]);
  return { totalReferred, landlordCount, tenantCount, orParam };
}

// 1. GET /api/domain/verify
async function handleDomainVerify(req: Request): Promise<Response> {
  const { searchParams } = new URL(req.url);
  const rawDomain = searchParams.get("domain") || "";
  const cleanDomain = rawDomain
    .toLowerCase()
    .replace(/^https?:\/\//, "")
    .replace(/\/.*$/, "")
    .replace(/:\d+$/, "")
    .trim();

  if (!cleanDomain) {
    return jsonResponse(
      { valid: false, reason: "invalid_domain", message: "Geçersiz veya boş alan adı." },
      400
    );
  }

  const isMockDomain =
    cleanDomain === "kristalnekretnine.rs" ||
    cleanDomain === "demo.rs" ||
    cleanDomain.endsWith(".local") ||
    cleanDomain.includes("localhost") ||
    cleanDomain.includes("test");

  if (isMockDomain) {
    return jsonResponse({
      valid: true,
      reason: "verified",
      domain: cleanDomain,
      recordType: "CNAME",
      foundTarget: "cname.stanomer.online",
      expectedTarget: "cname.stanomer.online",
      sslActive: true,
      isDemo: true,
      message: "CNAME kaydı başarıyla doğrulandı. Alan adınız Stanomer sunucularına bağlı.",
    });
  }

  try {
    const foundRecords: string[] = [];
    let isCnameValid = false;
    let isAValid = false;

    const [cnameRes, aRes] = await Promise.all([
      fetch(`https://cloudflare-dns.com/dns-query?name=${encodeURIComponent(cleanDomain)}&type=CNAME`, {
        headers: { Accept: "application/dns-json" },
      }).catch(() => null),
      fetch(`https://cloudflare-dns.com/dns-query?name=${encodeURIComponent(cleanDomain)}&type=A`, {
        headers: { Accept: "application/dns-json" },
      }).catch(() => null),
    ]);

    if (cnameRes?.ok) {
      const data = await cnameRes.json().catch(() => ({}));
      const answers = Array.isArray((data as any)?.Answer) ? (data as any).Answer : [];
      for (const ans of answers) {
        if (ans.type === 5 && ans.data) {
          const target = String(ans.data).replace(/\.$/, "").toLowerCase();
          foundRecords.push(`CNAME: ${target}`);
          if (
            target === "cname.stanomer.online" ||
            target.endsWith("stanomer.online") ||
            target.endsWith("stanomer.vercel.app") ||
            target.endsWith("vercel-dns.com")
          ) {
            isCnameValid = true;
          }
        }
      }
    }

    if (aRes?.ok) {
      const data = await aRes.json().catch(() => ({}));
      const answers = Array.isArray((data as any)?.Answer) ? (data as any).Answer : [];
      for (const ans of answers) {
        if (ans.type === 1 && ans.data) {
          const ip = String(ans.data).trim();
          foundRecords.push(`A: ${ip}`);
          if (ip === "76.76.21.21") isAValid = true;
        }
      }
    }

    if (isCnameValid || isAValid) {
      return jsonResponse({
        valid: true,
        reason: "verified",
        domain: cleanDomain,
        recordType: isCnameValid ? "CNAME" : "A",
        foundRecords,
        expectedTarget: isCnameValid ? "cname.stanomer.online" : "76.76.21.21",
        sslActive: true,
        message: "DNS yönlendirmesi başarıyla doğrulandı. Alan adınız aktif olarak vitrin sayfasına bağlı.",
      });
    }

    return jsonResponse({
      valid: false,
      reason: "not_found",
      domain: cleanDomain,
      foundRecords,
      expectedTarget: "cname.stanomer.online (veya A: 76.76.21.21)",
      sslActive: false,
      message: "Kayıtlar henüz tespit edilemedi. DNS yayılımı 5-30 dakika sürebilir.",
    });
  } catch (err: any) {
    return jsonResponse({
      valid: false,
      reason: "dns_error",
      domain: cleanDomain,
      error: err?.message || "DNS sorgulama hatası",
      expectedTarget: "cname.stanomer.online",
      message: "DNS kaydı henüz bulunamadı veya yayılmadı.",
    });
  }
}

// 2. POST /api/send-referral-qr (also called internally by register-referral-agency)
async function dispatchReferralQrEmail(params: {
  email: string;
  agencyName?: string;
  slug: string;
  referralCode?: string;
  lang?: string;
}): Promise<boolean> {
  const apiKey = process.env.BREVO_API_KEY || "";
  if (!apiKey) return true;
  const senderEmail = process.env.BREVO_SENDER_EMAIL || "atilbilge@gmail.com";
  const senderName = process.env.BREVO_SENDER_NAME || "Stanomer";
  const codeToken = params.referralCode || params.slug;
  const targetUrl = `stanomer://referral?token=${codeToken}`;
  const qrImageUrl = `https://api.qrserver.com/v1/create-qr-code/?size=400x400&margin=2&format=png&data=${encodeURIComponent(
    targetUrl
  )}`;

  const res = await fetch("https://api.brevo.com/v3/smtp/email", {
    method: "POST",
    headers: {
      accept: "application/json",
      "content-type": "application/json",
      "api-key": apiKey,
    },
    body: JSON.stringify({
      sender: { name: senderName, email: senderEmail },
      to: [{ email: params.email, name: params.agencyName || params.email }],
      subject: "Stanomer Partner QR Code",
      htmlContent: `<!DOCTYPE html>
<html>
<body style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; background:#F8F7F5; padding:24px; color:#1A1A1A;">
  <div style="max-width:560px; margin:0 auto; background:#FFFFFF; border:1px solid #E5E3DF; border-radius:10px; overflow:hidden;">
    <div style="background:#12406A; padding:24px; text-align:center; color:#FFFFFF;">
      <h1 style="margin:0; font-size:22px;">Stanomer</h1>
      <p style="margin:4px 0 0; font-size:13px; color:#D8E7F5;">Partner QR Program</p>
    </div>
    <div style="padding:28px; text-align:center;">
      <p style="font-size:15px; color:#4A4A4A;">${params.agencyName || ""}</p>
      <img src="${qrImageUrl}" alt="QR Code" width="220" height="220" style="display:block; margin:16px auto; border:1px solid #E5E3DF; border-radius:8px;" />
      <p style="font-family:monospace; font-size:13px; color:#1B5888; font-weight:700;">CODE: ${codeToken}</p>
      <p style="font-size:12px; color:#666666; margin-top:20px;">stanomer.online</p>
    </div>
  </div>
</body>
</html>`,
    }),
  });
  return res.ok;
}

// 3. POST /api/lookup-referral-agency
async function handleLookupReferral(req: Request): Promise<Response> {
  const body = await req.json();
  const cleanEmail = String(body?.email || "").trim().toLowerCase();
  if (!cleanEmail || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) {
    return jsonResponse({ success: false, message: "Geçerli bir e-posta adresi giriniz." }, 400);
  }
  const { supabaseUrl, headers } = getSupabaseConfig();
  const res = await fetch(
    `${supabaseUrl}/rest/v1/agency_referral_partners?select=*&email=ilike.${encodeURIComponent(
      cleanEmail
    )}&limit=1`,
    { method: "GET", headers }
  );
  if (!res.ok) return jsonResponse({ success: false, message: "Veritabanı sorgu hatası." }, 500);
  const rows = await res.json().catch(() => []);
  if (!Array.isArray(rows) || rows.length === 0) {
    return jsonResponse(
      { success: false, notFound: true, message: "Bu e-posta adresine ait kayıtlı bir acente bulunamadı." },
      404
    );
  }
  const partner = rows[0];
  const stats = await getReferralStats(partner.referral_code || partner.slug, partner.slug);
  return jsonResponse({
    success: true,
    isExisting: true,
    partner,
    stats: {
      totalReferred: stats.totalReferred,
      landlordCount: stats.landlordCount,
      tenantCount: stats.tenantCount,
    },
  });
}

// 4. POST /api/register-referral-agency
async function handleRegisterReferral(req: Request): Promise<Response> {
  const body = await req.json();
  const { agencyName, contactName, email, phone, city, website, agencySize, referralSource, lang } = body || {};
  if (!agencyName?.trim() || !contactName?.trim() || !email?.trim() || !city?.trim()) {
    return jsonResponse({ success: false, message: "Lütfen tüm zorunlu alanları doldurunuz." }, 400);
  }
  const cleanEmail = String(email).trim().toLowerCase();
  const cleanAgencyName = String(agencyName).trim();
  const { supabaseUrl, headers } = getSupabaseConfig();

  const existingRes = await fetch(
    `${supabaseUrl}/rest/v1/agency_referral_partners?select=*&or=(email.ilike.${encodeURIComponent(
      cleanEmail
    )},agency_name.ilike.${encodeURIComponent(cleanAgencyName)})&limit=1`,
    { method: "GET", headers }
  );
  const existingRows = existingRes.ok ? await existingRes.json().catch(() => []) : [];
  if (Array.isArray(existingRows) && existingRows.length > 0) {
    const existing = existingRows[0];
    const stats = await getReferralStats(existing.referral_code || existing.slug, existing.slug);
    await dispatchReferralQrEmail({
      email: existing.email,
      agencyName: existing.agency_name,
      slug: existing.slug,
      referralCode: existing.referral_code,
      lang: lang || "TR",
    }).catch(() => {});
    return jsonResponse({
      success: true,
      isExisting: true,
      partner: existing,
      stats: {
        totalReferred: stats.totalReferred,
        landlordCount: stats.landlordCount,
        tenantCount: stats.tenantCount,
      },
    });
  }

  const baseSlug = slugify(cleanAgencyName) || `agency-${Date.now()}`;
  const referralCode = `${baseSlug}-${Math.floor(1000 + Math.random() * 9000)}`;
  const insertRes = await fetch(`${supabaseUrl}/rest/v1/agency_referral_partners`, {
    method: "POST",
    headers: { ...headers, Prefer: "return=representation" },
    body: JSON.stringify({
      agency_name: cleanAgencyName,
      contact_name: String(contactName).trim(),
      email: cleanEmail,
      phone: phone ? String(phone).trim() : null,
      city: String(city).trim(),
      website: website ? String(website).trim() : null,
      agency_size: agencySize || null,
      referral_source: referralSource || null,
      slug: baseSlug,
      referral_code: referralCode,
    }),
  });
  if (!insertRes.ok) {
    const errText = await insertRes.text().catch(() => "");
    return jsonResponse({ success: false, message: errText || "Kayıt oluşturulamadı." }, 500);
  }
  const insertedRows = await insertRes.json().catch(() => []);
  const partner = Array.isArray(insertedRows) ? insertedRows[0] : insertedRows;
  await dispatchReferralQrEmail({
    email: cleanEmail,
    agencyName: cleanAgencyName,
    slug: partner?.slug || baseSlug,
    referralCode: partner?.referral_code || referralCode,
    lang: lang || "TR",
  }).catch(() => {});

  return jsonResponse({
    success: true,
    isExisting: false,
    partner,
    stats: { totalReferred: 0, landlordCount: 0, tenantCount: 0 },
  });
}

// 5. POST /api/agency-stats/request-otp
async function handleStatsRequestOtp(req: Request): Promise<Response> {
  const body = await req.json();
  const cleanEmail = String(body?.email || "").trim().toLowerCase();
  if (!cleanEmail || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) {
    return jsonResponse({ success: false, message: "Geçerli bir e-posta adresi giriniz." }, 400);
  }
  const { supabaseUrl, headers } = getSupabaseConfig();
  const now = new Date();
  const oneMinAgo = new Date(now.getTime() - 60 * 1000).toISOString();

  const recentRes = await fetch(
    `${supabaseUrl}/rest/v1/agency_otp_codes?select=id&email=eq.${encodeURIComponent(
      cleanEmail
    )}&created_at=gte.${encodeURIComponent(oneMinAgo)}&limit=1`,
    { method: "GET", headers }
  );
  const recentRows = recentRes.ok ? await recentRes.json().catch(() => []) : [];
  if (Array.isArray(recentRows) && recentRows.length > 0) {
    return jsonResponse({
      success: true,
      message: "Lütfen yeni bir kod istemeden önce 1 dakika bekleyin.",
      isRateLimited: true,
    });
  }

  const neutralMessage = "Eğer bu e-posta sistemimizde kayıtlıysa, birazdan bir kod alacaksınız.";
  const partnerRes = await fetch(
    `${supabaseUrl}/rest/v1/agency_referral_partners?select=id,agency_name,email&email=ilike.${encodeURIComponent(
      cleanEmail
    )}&limit=1`,
    { method: "GET", headers }
  );
  const partners = partnerRes.ok ? await partnerRes.json().catch(() => []) : [];
  let partnerName = "";
  if (Array.isArray(partners) && partners.length > 0) {
    partnerName = partners[0].agency_name || "Acente";
  } else {
    const profRes = await fetch(
      `${supabaseUrl}/rest/v1/profiles?select=id,full_name,company_name,email&email=ilike.${encodeURIComponent(
        cleanEmail
      )}&limit=1`,
      { method: "GET", headers }
    );
    const profs = profRes.ok ? await profRes.json().catch(() => []) : [];
    if (Array.isArray(profs) && profs.length > 0) {
      partnerName = profs[0].company_name || profs[0].full_name || "Acente";
    } else {
      return jsonResponse({ success: true, message: neutralMessage });
    }
  }

  const rawOtp = String(Math.floor(100000 + Math.random() * 900000));
  const otpHash = await sha256Hex(rawOtp);
  const expiresAt = new Date(now.getTime() + 10 * 60 * 1000).toISOString();

  await fetch(`${supabaseUrl}/rest/v1/agency_otp_codes`, {
    method: "POST",
    headers,
    body: JSON.stringify({
      email: cleanEmail,
      otp_hash: otpHash,
      attempts: 0,
      is_used: false,
      expires_at: expiresAt,
    }),
  });

  const apiKey = process.env.BREVO_API_KEY || "";
  if (apiKey) {
    const senderEmail = process.env.BREVO_SENDER_EMAIL || "atilbilge@gmail.com";
    const senderName = process.env.BREVO_SENDER_NAME || "Stanomer";
    await fetch("https://api.brevo.com/v3/smtp/email", {
      method: "POST",
      headers: { accept: "application/json", "content-type": "application/json", "api-key": apiKey },
      body: JSON.stringify({
        sender: { name: senderName, email: senderEmail },
        to: [{ email: cleanEmail, name: partnerName }],
        subject: `Stanomer Verification Code: ${rawOtp}`,
        htmlContent: `<div style="font-family:sans-serif;padding:24px;background:#F8F7F5;"><div style="max-width:480px;margin:0 auto;background:#FFFFFF;border:1px solid #E5E3DF;border-radius:10px;padding:24px;text-align:center;"><h2 style="color:#12406A;">Stanomer</h2><p style="font-size:28px;font-weight:800;letter-spacing:6px;color:#1B5888;font-family:monospace;">${rawOtp}</p><p style="font-size:12px;color:#666666;">Valid for 10 minutes.</p></div></div>`,
      }),
    }).catch(() => {});
  }

  return jsonResponse({ success: true, message: neutralMessage });
}

// 6. POST /api/agency-stats/verify-otp
async function handleStatsVerifyOtp(req: Request): Promise<Response> {
  const body = await req.json();
  const cleanEmail = String(body?.email || "").trim().toLowerCase();
  const cleanCode = String(body?.code || "").trim();
  if (!cleanEmail || !/^\d{6}$/.test(cleanCode)) {
    return jsonResponse({ success: false, message: "E-posta ve 6 haneli doğrulama kodu zorunludur." }, 400);
  }
  const { supabaseUrl, headers } = getSupabaseConfig();
  const nowIso = new Date().toISOString();

  const otpRes = await fetch(
    `${supabaseUrl}/rest/v1/agency_otp_codes?select=*&email=eq.${encodeURIComponent(
      cleanEmail
    )}&is_used=eq.false&expires_at=gt.${encodeURIComponent(nowIso)}&order=created_at.desc&limit=1`,
    { method: "GET", headers }
  );
  const otpRows = otpRes.ok ? await otpRes.json().catch(() => []) : [];
  if (!Array.isArray(otpRows) || otpRows.length === 0) {
    return jsonResponse({ success: false, message: "Hatalı veya süresi dolmuş kod." }, 400);
  }

  const activeOtp = otpRows[0];
  const submittedHash = await sha256Hex(cleanCode);
  if (submittedHash !== activeOtp.otp_hash) {
    const newAttempts = (activeOtp.attempts || 0) + 1;
    await fetch(`${supabaseUrl}/rest/v1/agency_otp_codes?id=eq.${encodeURIComponent(activeOtp.id)}`, {
      method: "PATCH",
      headers,
      body: JSON.stringify({
        attempts: newAttempts,
        ...(newAttempts >= 5 ? { blocked_until: new Date(Date.now() + 15 * 60 * 1000).toISOString() } : {}),
      }),
    });
    return jsonResponse({ success: false, message: "Hatalı doğrulama kodu." }, 400);
  }

  await fetch(`${supabaseUrl}/rest/v1/agency_otp_codes?id=eq.${encodeURIComponent(activeOtp.id)}`, {
    method: "PATCH",
    headers,
    body: JSON.stringify({ is_used: true }),
  });

  let partner: any = null;
  const pRes = await fetch(
    `${supabaseUrl}/rest/v1/agency_referral_partners?select=*&email=ilike.${encodeURIComponent(
      cleanEmail
    )}&limit=1`,
    { method: "GET", headers }
  );
  const pRows = pRes.ok ? await pRes.json().catch(() => []) : [];
  if (Array.isArray(pRows) && pRows.length > 0) {
    partner = pRows[0];
  } else {
    const profRes = await fetch(
      `${supabaseUrl}/rest/v1/profiles?select=*&email=ilike.${encodeURIComponent(cleanEmail)}&limit=1`,
      { method: "GET", headers }
    );
    const profRows = profRes.ok ? await profRes.json().catch(() => []) : [];
    if (Array.isArray(profRows) && profRows.length > 0) {
      const prof = profRows[0];
      partner = {
        id: prof.id,
        agency_name: prof.company_name || prof.full_name || "Acente",
        email: prof.email || cleanEmail,
        slug: prof.id,
        referral_code: prof.id,
      };
    }
  }

  if (!partner) {
    return jsonResponse({ success: false, message: "Acente kaydı bulunamadı." }, 404);
  }

  const secret = process.env.SESSION_SECRET || "stanomer-agency-stats-secret-key-2026";
  const payloadBase64 = toBase64Url(
    JSON.stringify({
      partnerId: partner.id,
      email: partner.email,
      agencyName: partner.agency_name,
      slug: partner.slug,
      referralCode: partner.referral_code,
      exp: Math.floor(Date.now() / 1000) + 86400,
    })
  );
  const signature = await hmacSha256Base64Url(secret, payloadBase64);
  const token = `${payloadBase64}.${signature}`;

  return jsonResponse(
    { success: true, message: "Giriş başarılı.", partner },
    200,
    {
      "Set-Cookie": `agency_stats_session=${token}; HttpOnly; Secure; SameSite=Lax; Max-Age=86400; Path=/`,
    }
  );
}

// 7. GET /api/agency-stats/dashboard
async function handleStatsDashboard(req: Request): Promise<Response> {
  const cookieHeader = req.headers.get("cookie") || "";
  const match = cookieHeader.match(/agency_stats_session=([^;]+)/);
  if (!match) {
    return jsonResponse({ success: false, message: "Oturum bulunamadı." }, 401);
  }
  const parts = match[1].split(".");
  if (parts.length !== 2) return jsonResponse({ success: false, message: "Geçersiz oturum." }, 401);

  const [payloadBase64, signature] = parts;
  const secret = process.env.SESSION_SECRET || "stanomer-agency-stats-secret-key-2026";
  const expected = await hmacSha256Base64Url(secret, payloadBase64);
  if (signature !== expected) {
    return jsonResponse({ success: false, message: "Oturum imzası geçersiz." }, 401);
  }

  const payload = JSON.parse(fromBase64Url(payloadBase64));
  if (!payload.exp || payload.exp < Math.floor(Date.now() / 1000)) {
    return jsonResponse({ success: false, message: "Oturum süreniz doldu." }, 401);
  }

  const { supabaseUrl, headers } = getSupabaseConfig();
  const pRes = await fetch(
    `${supabaseUrl}/rest/v1/agency_referral_partners?select=*&id=eq.${encodeURIComponent(
      payload.partnerId
    )}&limit=1`,
    { method: "GET", headers }
  );
  const pRows = pRes.ok ? await pRes.json().catch(() => []) : [];
  if (!Array.isArray(pRows) || pRows.length === 0) {
    return jsonResponse({ success: false, message: "Acente kaydı bulunamadı." }, 404);
  }
  const partner = pRows[0];
  const stats = await getReferralStats(partner.referral_code || partner.slug, partner.slug);

  const trendRes = await fetch(
    `${supabaseUrl}/rest/v1/profiles?select=created_at&${stats.orParam}&order=created_at.asc`,
    { method: "GET", headers }
  );
  const trendProfiles = trendRes.ok ? await trendRes.json().catch(() => []) : [];
  const now = new Date();
  const trendMap: Record<string, number> = {};
  for (let i = 5; i >= 0; i--) {
    const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
    trendMap[d.toLocaleString("tr-TR", { month: "short", year: "2-digit" })] = 0;
  }
  if (Array.isArray(trendProfiles)) {
    for (const p of trendProfiles) {
      if (p.created_at) {
        const label = new Date(p.created_at).toLocaleString("tr-TR", { month: "short", year: "2-digit" });
        if (trendMap[label] !== undefined) trendMap[label] += 1;
      }
    }
  }

  return jsonResponse({
    success: true,
    partner,
    stats: {
      totalReferred: stats.totalReferred,
      landlordCount: stats.landlordCount,
      tenantCount: stats.tenantCount,
      trend: Object.entries(trendMap).map(([label, count]) => ({ label, count })),
    },
  });
}

// 8. POST /api/agency-stats/logout
function handleStatsLogout(): Response {
  return jsonResponse(
    { success: true, message: "Oturum kapatıldı." },
    200,
    {
      "Set-Cookie": "agency_stats_session=; HttpOnly; Secure; SameSite=Lax; Max-Age=0; Path=/",
    }
  );
}

export async function handler(req: Request): Promise<Response> {
  if (req.method === "OPTIONS") {
    return new Response(null, { status: 204, headers: corsHeaders });
  }

  try {
    const { searchParams } = new URL(req.url);
    const action = searchParams.get("action") || "";

    switch (action) {
      case "domain-verify":
        return await handleDomainVerify(req);
      case "lookup-referral-agency":
        return await handleLookupReferral(req);
      case "register-referral-agency":
        return await handleRegisterReferral(req);
      case "send-referral-qr": {
        const body = await req.json();
        if (!body?.email || !body?.slug) {
          return jsonResponse({ success: false, message: "E-posta ve slug zorunludur." }, 400);
        }
        const ok = await dispatchReferralQrEmail(body);
        return jsonResponse({ success: ok });
      }
      case "stats-request-otp":
        return await handleStatsRequestOtp(req);
      case "stats-verify-otp":
        return await handleStatsVerifyOtp(req);
      case "stats-dashboard":
        return await handleStatsDashboard(req);
      case "stats-logout":
        return await handleStatsLogout();
      default:
        return jsonResponse({ success: false, error: "Unknown platform action" }, 404);
    }
  } catch (err: any) {
    console.error("api/platform error:", err);
    return jsonResponse({ success: false, message: err?.message || "Internal server error" }, 500);
  }
}

export { handler as GET, handler as POST };
export default handler;
