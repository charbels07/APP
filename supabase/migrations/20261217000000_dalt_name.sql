-- The app is now called "Dālt" (owner's decision, 17 December 2026; it was "Daleth AAC").
-- Only what people read changes: the title and the words of the notifications. Who receives one,
-- when, and who may call this did not change. The e-mails to the app's own team keep their subjects.

create or replace function public.push_words(p_kind text, p_lang text) returns table (title text, body text)
language sql immutable as $$
  select case when p_kind in ('reminder', 'billing_trial', 'billing') then 'Dālt'
              else case p_lang when 'en' then 'A new idea to vote on' when 'ar' then 'فكرة جديدة للتصويت' else 'Une nouvelle idée à voter' end
         end,
         case p_kind
           when 'reminder' then case p_lang
             when 'en' then 'The board has not been opened yet today. A few minutes together make a difference.'
             when 'ar' then 'لم يُفتح اللوح اليوم بعد. بضع دقائق معًا تُحدث فرقًا.'
             else 'Le tableau n’a pas encore été ouvert aujourd’hui. Quelques minutes ensemble font la différence.' end
           when 'billing_trial' then case p_lang
             when 'en' then 'The free week is ending. To keep changing the board, subscribe in the Dālt app (My account).'
             when 'ar' then 'الأسبوع المجاني ينتهي. لمواصلة تعديل اللوح، اشترك في تطبيق Dālt (حسابي).'
             else 'La semaine gratuite se termine. Pour continuer à modifier le tableau, abonnez-vous dans l’app Dālt (Mon compte).' end
           when 'billing' then case p_lang
             when 'en' then 'The subscription has ended. The child can still talk; subscribe again in the Dālt app (My account) to keep everything else.'
             when 'ar' then 'انتهى الاشتراك. ما زال الطفل يستطيع التكلّم؛ جدّد الاشتراك في تطبيق Dālt (حسابي) للاحتفاظ بكل شيء آخر.'
             else 'L’abonnement est terminé. L’enfant peut toujours parler ; réabonnez-vous dans l’app Dālt (Mon compte) pour garder tout le reste.' end
           else ''
         end
$$;
revoke execute on function public.push_words(text, text) from public, anon, authenticated;
