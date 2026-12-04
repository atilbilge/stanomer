-- ============================================================================
-- VIEW: public.view_clean_agencies (Country + Partner/Stanomer Flags + Notes)
-- - Restores COALESCE(a.is_partner, false) and COALESCE(a.uses_stanomer, false)
-- - Restores exclusion of HIDDEN / OPTED_OUT / REMOVED agencies
-- - Keeps a.country (RS / ME) and a.notes, and removes opis from the view
-- - Uses DROP VIEW + CREATE VIEW because PostgreSQL CREATE OR REPLACE VIEW
--   cannot drop an existing column (opis) from a view.
-- ============================================================================

BEGIN;

ALTER TABLE public.agencies ADD COLUMN IF NOT EXISTS country TEXT NOT NULL DEFAULT 'RS';
ALTER TABLE public.agencies ADD COLUMN IF NOT EXISTS status TEXT DEFAULT 'NEW';
ALTER TABLE public.agencies ADD COLUMN IF NOT EXISTS logo_url TEXT;
ALTER TABLE public.agencies ADD COLUMN IF NOT EXISTS notes TEXT;
ALTER TABLE public.agencies ADD COLUMN IF NOT EXISTS is_partner BOOLEAN DEFAULT FALSE;
ALTER TABLE public.agencies ADD COLUMN IF NOT EXISTS uses_stanomer BOOLEAN DEFAULT FALSE;
ALTER TABLE public.agency_emails ADD COLUMN IF NOT EXISTS status TEXT DEFAULT 'ACTIVE';

UPDATE public.agencies
SET country = 'RS'
WHERE country IS NULL OR country = '';

CREATE INDEX IF NOT EXISTS idx_agencies_country ON public.agencies(country);

DROP VIEW IF EXISTS public.view_clean_agencies;

CREATE VIEW public.view_clean_agencies AS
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
    a.notes,
    a.country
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
    a.notes,
    a.country;

GRANT SELECT ON public.view_clean_agencies TO anon, authenticated;

COMMIT;
