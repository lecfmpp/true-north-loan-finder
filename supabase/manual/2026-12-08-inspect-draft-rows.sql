-- Inspect every row currently in quiz_response_drafts, to identify the
-- validation/test rows created on 2026-12-08 before deleting them.
-- Run as a DRY RUN (apply=false); this only reads.
SELECT id,
       draft_id,
       current_step,
       email,
       name,
       phone,
       company_name,
       loan_amount,
       country,
       attribution_channel,
       created_at
FROM public.quiz_response_drafts
ORDER BY created_at;
