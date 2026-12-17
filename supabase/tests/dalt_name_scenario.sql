-- The app renamed "Dālt" (migration 20261217000000): the notifications people read.
-- Run after scenario.sql (test.ok / test.expect_error).
\set ON_ERROR_STOP 1

select test.ok((select bool_and((select title from push_words(k, l)) = 'Dālt') from unnest(array['reminder', 'billing_trial', 'billing']) k, unnest(array['fr', 'en', 'ar']) l),
  'the reminders are titled "Dālt" in the three languages');
select test.ok((select bool_and((select body from push_words(k, l)) like '%Dālt%') from unnest(array['billing_trial', 'billing']) k, unnest(array['fr', 'en', 'ar']) l),
  'the payment reminders name the app "Dālt"');
select test.ok(not exists (select 1 from pg_proc where proname = 'push_words' and (prosrc like '%Daleth%' or prosrc like '%Empower%')), 'no notification says an earlier name');
select test.ok((select body from push_words('reminder', 'en')) = 'The board has not been opened yet today. A few minutes together make a difference.', 'the words of the noon reminder did not change');
select test.ok((select title from push_words('idea', 'en')) = 'A new idea to vote on', 'nor those of a new idea');
-- Still not callable by anyone signed in, nor by a visitor.
set role authenticated;
select test.expect_error($$ select * from push_words('reminder', 'fr') $$, 'permission denied for function push_words');
reset role;
set role anon;
select test.expect_error($$ select * from push_words('reminder', 'fr') $$, 'permission denied for function push_words');
reset role;
do $$ begin raise notice 'PASSED — the name "Dālt" in the notifications'; end $$;
