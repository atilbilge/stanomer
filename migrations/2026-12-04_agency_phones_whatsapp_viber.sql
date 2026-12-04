-- ============================================================================
-- AGENCY PHONES: WHATSAPP & VIBER CHANNEL FLAGS
-- - Adds is_whatsapp and is_viber boolean flags on public.agency_phones
-- - Auto-backfills existing rows whose phone text mentions WhatsApp or Viber
-- - Appends phone_items JSONB array to public.view_clean_agencies
-- ============================================================================

BEGIN;

ALTER TABLE public.agency_phones
    ADD COLUMN IF NOT EXISTS is_whatsapp BOOLEAN NOT NULL DEFAULT FALSE;

ALTER TABLE public.agency_phones
    ADD COLUMN IF NOT EXISTS is_viber BOOLEAN NOT NULL DEFAULT FALSE;

-- Auto-detect and backfill existing tagged phone records (PostgreSQL POSIX word boundary: \y)
UPDATE public.agency_phones
SET is_whatsapp = TRUE
WHERE is_whatsapp = FALSE
  AND phone ~* '\y(whatsapp|whats\s*app|wa)\y';

UPDATE public.agency_phones
SET is_viber = TRUE
WHERE is_viber = FALSE
  AND phone ~* '\yviber\y';

-- Safely strip redundant WhatsApp / Viber labels from phone text after flags are set
UPDATE public.agency_phones p
SET phone = cleaned.new_phone
FROM (
    SELECT
        id,
        agency_id,
        btrim(
            regexp_replace(
                regexp_replace(
                    regexp_replace(
                        phone,
                        '\(\s*(whatsapp|whats\s*app|wa|viber)(\s*[,/&+]\s*(whatsapp|whats\s*app|wa|viber))*\s*\)',
                        '',
                        'gi'
                    ),
                    '\y(whatsapp|whats\s*app|viber)\y\s*[:\-]?\s*',
                    '',
                    'gi'
                ),
                '\s{2,}',
                ' ',
                'g'
            ),
            ' ,;:-/'
        ) AS new_phone
    FROM public.agency_phones
    WHERE is_whatsapp = TRUE OR is_viber = TRUE
) cleaned
WHERE p.id = cleaned.id
  AND cleaned.new_phone <> p.phone
  AND length(regexp_replace(cleaned.new_phone, '\D', '', 'g')) >= 6
  AND NOT EXISTS (
      SELECT 1
      FROM public.agency_phones dup
      WHERE dup.agency_id = cleaned.agency_id
        AND dup.phone = cleaned.new_phone
        AND dup.id <> cleaned.id
  );

CREATE INDEX IF NOT EXISTS idx_agency_phones_whatsapp
    ON public.agency_phones (agency_id)
    WHERE is_whatsapp = TRUE;

CREATE INDEX IF NOT EXISTS idx_agency_phones_viber
    ON public.agency_phones (agency_id)
    WHERE is_viber = TRUE;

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
    a.notes,
    a.country,
    COALESCE(
        (
            SELECT jsonb_agg(
                jsonb_build_object(
                    'phone', p2.phone,
                    'is_whatsapp', COALESCE(p2.is_whatsapp, false),
                    'is_viber', COALESCE(p2.is_viber, false)
                )
                ORDER BY p2.id
            )
            FROM public.agency_phones p2
            WHERE p2.agency_id = a.id
        ),
        '[]'::jsonb
    ) AS phone_items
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
