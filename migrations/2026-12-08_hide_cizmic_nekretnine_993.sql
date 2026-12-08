-- ==============================================================================
-- STANOMER REHBER: ČIZMIĆ NEKRETNINE (993) GIZLEME (HIDDEN)
-- Hedef ortam: Dev Supabase (nbcbfmhztnnhfnapvaet) — %100 idempotent
-- Dragana Čizmić PR, Agencija za promet nekretnina ČIZMIĆ NEKRETNINE (ID: 993)
-- kaydini 'HIDDEN' durumuna alir (view_clean_agencies tarafindan rehberden
-- cikarilir, iliskili FK gecmisi korunur).
-- ==============================================================================

BEGIN;

ALTER TABLE public.agencies
    ADD COLUMN IF NOT EXISTS status TEXT;

UPDATE public.agencies
SET status = 'HIDDEN',
    updated_at = NOW()
WHERE (
    id = 993
    AND (
        name ILIKE '%ČIZMIĆ%'
        OR name ILIKE '%CIZMIC%'
        OR COALESCE(long_name, '') ILIKE '%ČIZMIĆ%'
        OR COALESCE(long_name, '') ILIKE '%CIZMIC%'
    )
)
OR name ILIKE '%Dragana Čizmić%ČIZMIĆ NEKRETNINE%'
OR name ILIKE '%Dragana Cizmic%CIZMIC NEKRETNINE%'
OR COALESCE(long_name, '') ILIKE '%Dragana Čizmić%ČIZMIĆ NEKRETNINE%'
OR COALESCE(long_name, '') ILIKE '%Dragana Cizmic%CIZMIC NEKRETNINE%';

COMMIT;
