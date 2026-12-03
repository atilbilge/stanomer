-- ============================================================================
-- VIEW: public.view_clean_agencies
-- Exposes actual agencies.is_partner, agencies.uses_stanomer, agencies.logo_url
-- and agencies.notes (rich text shown in agency detail showcase), and excludes
-- opted-out / hidden agencies (status IN ('HIDDEN', 'OPTED_OUT', 'REMOVED')).
-- ============================================================================

-- Ensure required columns exist on public.agencies and public.agency_emails (idempotent across Dev/Prod)
ALTER TABLE public.agencies ADD COLUMN IF NOT EXISTS status TEXT;
ALTER TABLE public.agencies ADD COLUMN IF NOT EXISTS logo_url TEXT;
ALTER TABLE public.agencies ADD COLUMN IF NOT EXISTS notes TEXT;
ALTER TABLE public.agency_emails ADD COLUMN IF NOT EXISTS status TEXT;

CREATE OR REPLACE VIEW public.view_clean_agencies AS
SELECT
    a.id,
    a.name AS acente_adi,
    a.long_name AS resmi_tam_unvan,
    a.city AS sehir,
    a.address AS adres,
    a.website AS web_sitesi,
    string_agg(DISTINCT p.phone, ', '::text) AS telefonlar,
    string_agg(DISTINCT e.email, ', '::text) AS eposta_adresleri,
    COALESCE(a.is_partner, false) AS is_partner,
    COALESCE(a.uses_stanomer, false) AS uses_stanomer,
    a.logo_url,
    a.notes
FROM public.agencies a
LEFT JOIN public.agency_phones p
    ON a.id = p.agency_id
LEFT JOIN public.agency_emails e
    ON a.id = e.agency_id
    AND (e.status IS NULL OR e.status <> 'BOUNCED'::text)
    AND e.email <> 'estatesistem@gmail.com'::text
WHERE COALESCE(a.status, '') NOT IN ('HIDDEN', 'OPTED_OUT', 'REMOVED')
GROUP BY
    a.id,
    a.name,
    a.long_name,
    a.city,
    a.address,
    a.website,
    a.is_partner,
    a.uses_stanomer,
    a.logo_url,
    a.notes;
