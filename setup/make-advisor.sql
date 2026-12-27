-- מריצים אחרי שנרשמת לאתר בעצמך. מחליפים את הכתובת במייל שלך.
insert into public.advisors (user_id)
select id from auth.users where email = 'your@email.com';
