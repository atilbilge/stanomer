// api/mail.ts
// Unified Vercel Edge Dispatcher for all Brevo email & notification handlers
// Original handler files live untouched under api/_handlers/ (0 Vercel function slots).
// Routed via vercel.json rewrites (?action=...):
//   - send-landlord-invite       <- POST /api/send-landlord-invite
//   - send-tenant-invite         <- POST /api/send-tenant-invite
//   - send-password-reset        <- POST /api/send-password-reset
//   - send-demo-verification     <- POST /api/send-demo-verification
//   - send-agency-lead           <- POST /api/send-agency-lead
//   - portal-integration-request <- POST /api/portal-integration-request
//   - agency-profile-request     <- POST /api/agency-profile-request

import sendLandlordInvite from "./_handlers/send-landlord-invite";
import sendTenantInvite from "./_handlers/send-tenant-invite";
import sendPasswordReset from "./_handlers/send-password-reset";
import sendDemoVerification from "./_handlers/send-demo-verification";
import sendAgencyLead from "./_handlers/send-agency-lead";
import portalIntegrationRequest from "./_handlers/portal-integration-request";
import agencyProfileRequest from "./_handlers/agency-profile-request";

export const config = {
  runtime: "edge",
};

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type, Authorization",
  "Content-Type": "application/json",
};

export async function handler(req: Request): Promise<Response> {
  if (req.method === "OPTIONS") {
    return new Response(null, { status: 204, headers: corsHeaders });
  }

  const { searchParams } = new URL(req.url);
  const action = searchParams.get("action") || "";

  switch (action) {
    case "send-landlord-invite":
      return sendLandlordInvite(req);
    case "send-tenant-invite":
      return sendTenantInvite(req);
    case "send-password-reset":
      return sendPasswordReset(req);
    case "send-demo-verification":
      return sendDemoVerification(req);
    case "send-agency-lead":
      return sendAgencyLead(req);
    case "portal-integration-request":
      return portalIntegrationRequest(req);
    case "agency-profile-request":
      return agencyProfileRequest(req);
    default:
      return new Response(
        JSON.stringify({ success: false, error: `Unknown mail action: ${action}` }),
        { status: 404, headers: corsHeaders }
      );
  }
}

export { handler as POST };
export default handler;
