-- ============================================================================
-- AGENCY PROFILE UPDATE / REMOVAL REQUESTS (Directory Self-Service Queue)
-- Collects PENDING update/removal requests from /real-estate-agencies without
-- modifying public.agencies automatically.
-- RLS: anon & authenticated may INSERT only (SELECT/UPDATE/DELETE closed).
-- ============================================================================

CREATE TABLE IF NOT EXISTS public.agency_profile_requests (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    agency_id INTEGER,
    agency_name TEXT NOT NULL,
    request_type TEXT NOT NULL CHECK (request_type IN ('UPDATE', 'REMOVE')),
    contact_channel TEXT NOT NULL CHECK (contact_channel IN ('EMAIL', 'VIBER', 'WHATSAPP')),
    contact_info TEXT NOT NULL,
    website_url TEXT,
    message TEXT,
    status TEXT NOT NULL DEFAULT 'PENDING' CHECK (status IN ('PENDING', 'APPROVED', 'REJECTED')),
    created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_agency_profile_requests_agency_id
    ON public.agency_profile_requests(agency_id);

CREATE INDEX IF NOT EXISTS idx_agency_profile_requests_status_created
    ON public.agency_profile_requests(status, created_at DESC);

ALTER TABLE public.agency_profile_requests ENABLE ROW LEVEL SECURITY;

REVOKE ALL ON TABLE public.agency_profile_requests FROM anon, authenticated;
GRANT INSERT ON TABLE public.agency_profile_requests TO anon, authenticated;
GRANT ALL ON TABLE public.agency_profile_requests TO service_role;

DROP POLICY IF EXISTS "Allow public insert on agency_profile_requests" ON public.agency_profile_requests;
CREATE POLICY "Allow public insert on agency_profile_requests"
    ON public.agency_profile_requests
    FOR INSERT
    TO anon, authenticated
    WITH CHECK (status = 'PENDING');
