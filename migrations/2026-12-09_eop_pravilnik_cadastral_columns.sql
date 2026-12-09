-- ==============================================================================
-- Migration: 2026-12-09_eop_pravilnik_cadastral_columns.sql
-- Description:
--   Brings public.eop_records into 100% compliance with Serbia's
--   "Pravilnik o evidenciji o posredovanju u prometu i zakupu nepokretnosti"
--   ("Sl. glasnik RS", br. 75/2014), Član 3 (tačke 6 i 7):
--     - Tačka 6: Naziv opštine na kojoj se nepokretnost nalazi
--     - Tačka 7: Adresa nepokretnosti, katastarska parcela i katastarska opština
--   Adds 3 nullable TEXT snapshot columns matching the existing property_*_snapshot
--   naming convention. Existing EOP records remain untouched and backward compatible.
-- Target: Dev Supabase (nbcbfmhztnnhfnapvaet) ONLY — NEVER run on Production!
-- Idempotent: Yes
-- ==============================================================================

BEGIN;

ALTER TABLE public.eop_records
    ADD COLUMN IF NOT EXISTS property_municipality_snapshot TEXT;

ALTER TABLE public.eop_records
    ADD COLUMN IF NOT EXISTS property_cadastral_municipality_snapshot TEXT;

ALTER TABLE public.eop_records
    ADD COLUMN IF NOT EXISTS property_cadastral_parcel_snapshot TEXT;

COMMENT ON COLUMN public.eop_records.property_municipality_snapshot IS
    'Pravilnik EOP Član 3 tačka 6: Naziv opštine na kojoj se nepokretnost nalazi (e.g. Stari Grad, Novi Beograd).';

COMMENT ON COLUMN public.eop_records.property_cadastral_municipality_snapshot IS
    'Pravilnik EOP Član 3 tačka 7: Katastarska opština (e.g. KO Stari Grad).';

COMMENT ON COLUMN public.eop_records.property_cadastral_parcel_snapshot IS
    'Pravilnik EOP Član 3 tačka 7: Katastarska parcela (e.g. 1234/2).';

COMMIT;

NOTIFY pgrst, 'reload schema';
