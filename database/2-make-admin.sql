-- ضع إيميلك مكان YOUR_EMAIL ثم شغّل. يجب أن تظهر نتيجة: صف واحد.
insert into public.admins(user_id) select id from auth.users where email='YOUR_EMAIL' returning user_id;
