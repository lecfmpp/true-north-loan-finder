-- Quiz partial-progress autosave  (mirror of migration 20261208162632_…)
-- Applied via the "Supabase migration" workflow (dry-run, then apply=true).
--
-- Captures abandoned quiz sessions (answers + attribution + which step was reached)
-- in a SEPARATE table so it never mixes with real leads in public.quiz_responses
-- and never fires the WiseFunnel/CRM-forwarding triggers that run on quiz_responses.
--
-- Writes go exclusively through the SECURITY DEFINER upsert_quiz_draft() RPC
-- (callable by anon). RLS is enabled with NO anon read policy, so the public
-- anon key cannot read drafts back; service_role (dashboard/scripts) reads them.

CREATE TABLE IF NOT EXISTS public.quiz_response_drafts (
  id                   uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  draft_id             uuid NOT NULL UNIQUE,            -- client-generated per quiz session
  current_step         int,
  loan_amount          numeric,
  use_of_funds         text,
  time_in_business     text,
  monthly_revenue      numeric,
  credit_score         text,
  name                 text,
  email                text,
  phone                text,
  company_name         text,
  website              text,
  country              text,
  city_province        text,
  bank_account_type    text,
  homeowner_status     text,
  score                int,
  attribution_channel  text,
  attribution_url      text,
  payload              jsonb,                           -- full snapshot of answers so far
  converted            boolean NOT NULL DEFAULT false,  -- reserved: set true if this draft later submits
  created_at           timestamptz NOT NULL DEFAULT now(),
  updated_at           timestamptz NOT NULL DEFAULT now()
);

COMMENT ON TABLE public.quiz_response_drafts IS
  'Partial/abandoned quiz sessions captured progressively for drop-off analysis. Not real leads.';

CREATE INDEX IF NOT EXISTS quiz_response_drafts_created_at_idx
  ON public.quiz_response_drafts (created_at DESC);
CREATE INDEX IF NOT EXISTS quiz_response_drafts_email_idx
  ON public.quiz_response_drafts (lower(email));

ALTER TABLE public.quiz_response_drafts ENABLE ROW LEVEL SECURITY;
-- No policies for anon: the anon key cannot SELECT/INSERT/UPDATE directly.
-- All writes flow through the SECURITY DEFINER function below; reads use service_role.

CREATE OR REPLACE FUNCTION public.upsert_quiz_draft(p_draft_id uuid, p jsonb)
 RETURNS void
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
BEGIN
  IF p_draft_id IS NULL THEN
    RAISE EXCEPTION 'draft_id is required';
  END IF;

  INSERT INTO public.quiz_response_drafts (
    draft_id, current_step, loan_amount, use_of_funds, time_in_business,
    monthly_revenue, credit_score, name, email, phone, company_name, website,
    country, city_province, bank_account_type, homeowner_status, score,
    attribution_channel, attribution_url, payload, updated_at
  ) VALUES (
    p_draft_id,
    NULLIF(p->>'current_step','')::int,
    NULLIF(p->>'loan_amount','')::numeric,
    NULLIF(p->>'use_of_funds',''),
    NULLIF(p->>'time_in_business',''),
    NULLIF(p->>'monthly_revenue','')::numeric,
    NULLIF(p->>'credit_score',''),
    NULLIF(p->>'name',''),
    NULLIF(p->>'email',''),
    NULLIF(p->>'phone',''),
    NULLIF(p->>'company_name',''),
    NULLIF(p->>'website',''),
    NULLIF(p->>'country',''),
    NULLIF(p->>'city_province',''),
    NULLIF(p->>'bank_account_type',''),
    NULLIF(p->>'homeowner_status',''),
    COALESCE(NULLIF(p->>'score','')::int, 0),
    NULLIF(p->>'attribution_channel',''),
    NULLIF(p->>'attribution_url',''),
    p,
    now()
  )
  ON CONFLICT (draft_id) DO UPDATE SET
    current_step        = EXCLUDED.current_step,
    loan_amount         = EXCLUDED.loan_amount,
    use_of_funds        = EXCLUDED.use_of_funds,
    time_in_business    = EXCLUDED.time_in_business,
    monthly_revenue     = EXCLUDED.monthly_revenue,
    credit_score        = EXCLUDED.credit_score,
    name                = EXCLUDED.name,
    email               = EXCLUDED.email,
    phone               = EXCLUDED.phone,
    company_name        = EXCLUDED.company_name,
    website             = EXCLUDED.website,
    country             = EXCLUDED.country,
    city_province       = EXCLUDED.city_province,
    bank_account_type   = EXCLUDED.bank_account_type,
    homeowner_status    = EXCLUDED.homeowner_status,
    score               = EXCLUDED.score,
    attribution_channel = EXCLUDED.attribution_channel,
    attribution_url     = EXCLUDED.attribution_url,
    payload             = EXCLUDED.payload,
    updated_at          = now();
END;
$function$;

GRANT EXECUTE ON FUNCTION public.upsert_quiz_draft(uuid, jsonb) TO anon, authenticated;
