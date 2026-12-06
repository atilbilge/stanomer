-- ==============================================================================
-- STANOMER REHBER: 3 SIRBISTAN ACENTESI GUNCELLEME / EKLEME & 750 KALDIRMA
-- Hedef ortam: Dev Supabase (nbcbfmhztnnhfnapvaet)
-- %100 idempotent (tekrar calistirilabilir):
--   1. ID 750 (Jovana Lukić PR, CARPE DIEM Beograd) kaydini 'REMOVED' durumuna alir
--      (view_clean_agencies tarafindan gizlenir, FK gecmisi korunur)
--   2. ID 749 (Jasmina Bucalović PR, CARPE DIEM PROPERTY Beograd):
--      - Ad, unvan, sehir (Beograd), adres (Makenzijeva 67, Beograd),
--        website (https://cdpnekretnine.rs/) guncellenir / yoksa eklenir
--      - Telefon (+381 63 230 330) ve e-posta (office@cdpnekretnine.rs) cift kayit
--        uretmeden guncellenir / eklenir
--   3. Premija Properties (Kruševac) ve Momčilović 011 (Beograd) website'leri
--      varsa guncellenir, yoksa eklenir
--   4. public.agency_websites tablosu mevcutsa cift kayit uretmeden senkronize edilir
-- ==============================================================================

BEGIN;

DO $$
DECLARE
    v_item RECORD;
    v_agency_id BIGINT;
    v_cdp_id BIGINT;
    v_has_country BOOLEAN;
    v_has_email_status BOOLEAN;
BEGIN
    SELECT EXISTS (
        SELECT 1
        FROM information_schema.columns
        WHERE table_schema = 'public'
          AND table_name = 'agencies'
          AND column_name = 'country'
    ) INTO v_has_country;

    SELECT EXISTS (
        SELECT 1
        FROM information_schema.columns
        WHERE table_schema = 'public'
          AND table_name = 'agency_emails'
          AND column_name = 'status'
    ) INTO v_has_email_status;

    -- --------------------------------------------------------------------------
    -- 1. ID 750: Jovana Lukić PR, Agencija za nekretnine CARPE DIEM Beograd kaldirma
    --    (view_clean_agencies COALESCE(status, '') NOT IN ('HIDDEN','OPTED_OUT','REMOVED'))
    -- --------------------------------------------------------------------------
    UPDATE public.agencies
    SET status = 'REMOVED',
        updated_at = NOW()
    WHERE (
        name ILIKE '%Jovana Lukić%CARPE DIEM%'
        OR long_name ILIKE '%Jovana Lukić%CARPE DIEM%'
        OR name ILIKE '%Jovana Lukic%CARPE DIEM%'
        OR long_name ILIKE '%Jovana Lukic%CARPE DIEM%'
        OR (
            id = 750
            AND (name ILIKE '%CARPE DIEM%' OR long_name ILIKE '%CARPE DIEM%')
            AND name NOT ILIKE '%CARPE DIEM PROPERTY%'
            AND COALESCE(long_name, '') NOT ILIKE '%CARPE DIEM PROPERTY%'
        )
    );

    -- --------------------------------------------------------------------------
    -- 2. ID 749: Jasmina Bucalović PR, Agencija za nekretnine CARPE DIEM PROPERTY Beograd
    -- --------------------------------------------------------------------------
    SELECT a.id
    INTO v_cdp_id
    FROM public.agencies a
    WHERE a.name ILIKE '%CARPE DIEM PROPERTY%'
       OR a.long_name ILIKE '%CARPE DIEM PROPERTY%'
       OR (a.id = 749 AND (a.name ILIKE '%CARPE%' OR COALESCE(a.long_name, '') ILIKE '%CARPE%'))
    ORDER BY a.id ASC
    LIMIT 1;

    IF v_cdp_id IS NOT NULL THEN
        UPDATE public.agencies
        SET name = 'Jasmina Bucalović PR, Agencija za nekretnine CARPE DIEM PROPERTY Beograd',
            long_name = 'Jasmina Bucalović PR, Agencija za nekretnine CARPE DIEM PROPERTY Beograd',
            city = 'Beograd',
            address = 'Makenzijeva 67, Beograd',
            website = 'https://cdpnekretnine.rs/',
            updated_at = NOW()
        WHERE id = v_cdp_id;
    ELSE
        IF v_has_country THEN
            INSERT INTO public.agencies (name, long_name, city, address, country, website, status)
            VALUES (
                'Jasmina Bucalović PR, Agencija za nekretnine CARPE DIEM PROPERTY Beograd',
                'Jasmina Bucalović PR, Agencija za nekretnine CARPE DIEM PROPERTY Beograd',
                'Beograd',
                'Makenzijeva 67, Beograd',
                'RS',
                'https://cdpnekretnine.rs/',
                'NEW'
            )
            RETURNING id INTO v_cdp_id;
        ELSE
            INSERT INTO public.agencies (name, long_name, city, address, website, status)
            VALUES (
                'Jasmina Bucalović PR, Agencija za nekretnine CARPE DIEM PROPERTY Beograd',
                'Jasmina Bucalović PR, Agencija za nekretnine CARPE DIEM PROPERTY Beograd',
                'Beograd',
                'Makenzijeva 67, Beograd',
                'https://cdpnekretnine.rs/',
                'NEW'
            )
            RETURNING id INTO v_cdp_id;
        END IF;
    END IF;

    -- 749 telefon (+381 63 230 330) — rakam bazli eslestirme ile bosluk farkindan cift kayit uretmez
    IF EXISTS (
        SELECT 1
        FROM public.agency_phones p
        WHERE p.agency_id = v_cdp_id
          AND regexp_replace(p.phone, '\D', '', 'g') = '38163230330'
    ) THEN
        UPDATE public.agency_phones
        SET phone = '+381 63 230 330'
        WHERE id = (
            SELECT p.id
            FROM public.agency_phones p
            WHERE p.agency_id = v_cdp_id
              AND regexp_replace(p.phone, '\D', '', 'g') = '38163230330'
            ORDER BY p.id ASC
            LIMIT 1
        )
          AND NOT EXISTS (
            SELECT 1
            FROM public.agency_phones dup
            WHERE dup.agency_id = v_cdp_id
              AND dup.phone = '+381 63 230 330'
        );
    ELSE
        INSERT INTO public.agency_phones (agency_id, phone)
        VALUES (v_cdp_id, '+381 63 230 330');
    END IF;

    -- 749 e-posta (office@cdpnekretnine.rs)
    IF EXISTS (
        SELECT 1
        FROM public.agency_emails e
        WHERE e.agency_id = v_cdp_id
          AND lower(btrim(e.email)) = 'office@cdpnekretnine.rs'
    ) THEN
        IF v_has_email_status THEN
            UPDATE public.agency_emails
            SET email = 'office@cdpnekretnine.rs',
                status = CASE WHEN status = 'BOUNCED' THEN 'ACTIVE' ELSE status END
            WHERE agency_id = v_cdp_id
              AND lower(btrim(email)) = 'office@cdpnekretnine.rs';
        ELSE
            UPDATE public.agency_emails
            SET email = 'office@cdpnekretnine.rs'
            WHERE agency_id = v_cdp_id
              AND lower(btrim(email)) = 'office@cdpnekretnine.rs';
        END IF;
    ELSE
        INSERT INTO public.agency_emails (agency_id, email)
        VALUES (v_cdp_id, 'office@cdpnekretnine.rs');
    END IF;

    IF to_regclass('public.agency_websites') IS NOT NULL THEN
        INSERT INTO public.agency_websites (agency_id, url, type)
        SELECT v_cdp_id, 'https://cdpnekretnine.rs/', 'website'
        WHERE NOT EXISTS (
            SELECT 1
            FROM public.agency_websites existing
            WHERE existing.agency_id = v_cdp_id
              AND lower(existing.url) = lower('https://cdpnekretnine.rs/')
        );
    END IF;

    -- --------------------------------------------------------------------------
    -- 3. Diger acenteler: Premija Properties (Kruševac) & Momčilović 011 (Beograd)
    -- --------------------------------------------------------------------------
    FOR v_item IN
        SELECT *
        FROM (VALUES
            (
                'Premija Properties',
                'Kruševac',
                'https://premijaproperties.rs/',
                '%PREMIJA PROPERTIES%'
            ),
            (
                'Momčilović 011',
                'Beograd',
                'https://momcilovic011.rs/',
                '%MOMČILOVIĆ 011%'
            )
        ) AS t(name, city, website, match_pattern)
    LOOP
        SELECT a.id
        INTO v_agency_id
        FROM public.agencies a
        WHERE a.name ILIKE v_item.match_pattern
           OR a.long_name ILIKE v_item.match_pattern
           OR (
               v_item.name = 'Momčilović 011'
               AND (a.name ILIKE '%MOMCILOVIC 011%' OR a.long_name ILIKE '%MOMCILOVIC 011%')
           )
        ORDER BY a.id ASC
        LIMIT 1;

        IF v_agency_id IS NOT NULL THEN
            UPDATE public.agencies
            SET website = v_item.website,
                city = COALESCE(NULLIF(btrim(city), ''), v_item.city),
                updated_at = NOW()
            WHERE id = v_agency_id;
        ELSE
            IF v_has_country THEN
                INSERT INTO public.agencies (name, long_name, city, country, website, status)
                VALUES (v_item.name, v_item.name, v_item.city, 'RS', v_item.website, 'NEW')
                RETURNING id INTO v_agency_id;
            ELSE
                INSERT INTO public.agencies (name, long_name, city, website, status)
                VALUES (v_item.name, v_item.name, v_item.city, v_item.website, 'NEW')
                RETURNING id INTO v_agency_id;
            END IF;
        END IF;

        IF to_regclass('public.agency_websites') IS NOT NULL AND v_agency_id IS NOT NULL THEN
            INSERT INTO public.agency_websites (agency_id, url, type)
            SELECT v_agency_id, v_item.website, 'website'
            WHERE NOT EXISTS (
                SELECT 1
                FROM public.agency_websites existing
                WHERE existing.agency_id = v_agency_id
                  AND lower(existing.url) = lower(v_item.website)
            );
        END IF;
    END LOOP;
END $$;

-- Sonuc dogrulamasi (750 status='REMOVED', 749/879/1115 guncel bilgileri)
SELECT
    a.id,
    a.name,
    a.city,
    a.address,
    a.website,
    a.status,
    string_agg(DISTINCT p.phone, ', ') AS phones,
    string_agg(DISTINCT e.email, ', ') AS emails
FROM public.agencies a
LEFT JOIN public.agency_phones p ON p.agency_id = a.id
LEFT JOIN public.agency_emails e ON e.agency_id = a.id
WHERE a.name ILIKE '%CARPE DIEM%'
   OR a.long_name ILIKE '%CARPE DIEM%'
   OR a.name ILIKE '%PREMIJA PROPERTIES%'
   OR a.long_name ILIKE '%PREMIJA PROPERTIES%'
   OR a.name ILIKE '%MOMČILOVIĆ 011%'
   OR a.long_name ILIKE '%MOMČILOVIĆ 011%'
   OR a.name ILIKE '%MOMCILOVIC 011%'
   OR a.long_name ILIKE '%MOMCILOVIC 011%'
GROUP BY a.id, a.name, a.city, a.address, a.website, a.status
ORDER BY a.id;

COMMIT;
