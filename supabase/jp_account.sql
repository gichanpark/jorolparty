-- 새 게임(조롤 파티) 전용 계정 연동. 브롤포켓몬즈 저장 데이터·받을 선물·로그인 상태를 바꾸지 않는다.
-- 되돌리기: drop function public.jp_login(text,text); drop function public.jp_me(uuid); drop function public.jp_card(pb_users);
create or replace function public.jp_card(r pb_users) returns json
language sql stable set search_path to 'public' as $$
  select json_build_object('ok',true,'user',r.username,'token',r.token,'admin',coalesce(r.is_admin,false),
    'nick',r.save->>'nick','sel',r.save->>'sel','own',r.save->'own','tmp',r.save->'tmp',
    'sk',r.save->'sk','shy',r.save->'shy','skn',r.save->'skn');
$$;
revoke all on function public.jp_card(pb_users) from public, anon, authenticated;

create or replace function public.jp_login(p_user text, p_pw text) returns json
language plpgsql security definer set search_path to 'public','extensions' as $$
declare r pb_users; u text := lower(trim(p_user));
begin
  select * into r from pb_users where username=u;
  if r.username is null or r.pw_hash <> crypt(p_pw, r.pw_hash) then perform pg_sleep(0.5); return json_build_object('ok',false,'err','wrong'); end if;
  if r.banned and (r.ban_until is null or r.ban_until>now()) then return json_build_object('ok',false,'err','banned'); end if;
  -- 브롤에서 로그아웃한 상태일 때만 새 토큰을 만든다 (로그인 중이면 그 토큰을 그대로 씀 → 브롤이 로그아웃되지 않음)
  if r.token is null then
    update pb_users set token=gen_random_uuid() where username=u and token is null;
    select * into r from pb_users where username=u;
  end if;
  return jp_card(r);
end $$;

create or replace function public.jp_me(p_token uuid) returns json
language plpgsql stable security definer set search_path to 'public' as $$
declare r pb_users;
begin
  select * into r from pb_users where token=p_token;
  if r.username is null or (r.banned and (r.ban_until is null or r.ban_until>now())) then return json_build_object('ok',false); end if;
  return jp_card(r);
end $$;
grant execute on function public.jp_login(text,text) to anon, authenticated;
grant execute on function public.jp_me(uuid) to anon, authenticated;
