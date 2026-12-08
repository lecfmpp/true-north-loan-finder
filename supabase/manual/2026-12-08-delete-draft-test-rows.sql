-- Remove the three validation/test rows created in quiz_response_drafts during
-- the 2026-12-08 autosave verification (prod test, preview test, manual RPC test).
-- Targeted by exact draft_id, so no real data can be affected.
-- Dry run (apply=false) should report "DELETE 3"; then re-run with apply=true.
DELETE FROM public.quiz_response_drafts
WHERE draft_id IN (
  '5c6d3c0a-82eb-4dec-8d70-6cd417d1aa2e',  -- production autosave test
  '6ab9a95c-bc7b-45e7-b46f-c62039a643f3',  -- preview-44 autosave test
  '13d51bb1-fb44-44ab-b5cb-07325a0c071d'   -- manual RPC test (validation-check@example.com)
);
