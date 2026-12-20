-- Follow-up to the already applied lifecycle migration. Only strengthen the provider-user flag.
-- No account data, provider settings, permissions, revocation RPC or schema changes.
begin;
do $guard$
declare prefix text;ns text;
begin
 foreach prefix in array array['adigunpowerlab','adigunpowerlab_preview'] loop
  ns:=prefix||'_private';
  if to_regprocedure(format('%I.has_verified_session()',ns)) is null then raise exception 'Missing existing product session helper';end if;
  execute format($definition$create or replace function %I.has_verified_session() returns boolean language sql stable security definer set search_path='' as $body$
   select (select auth.uid()) is not null and (select auth.jwt())->>'is_anonymous' is distinct from 'true'
    and case when jsonb_typeof((select auth.jwt())->'exp')='number' then ((select auth.jwt())->>'exp')::numeric>extract(epoch from statement_timestamp()) else false end
    and exists(select 1 from %I.verified_sessions verified
      join auth.sessions provider on provider.id=verified.session_id and provider.user_id=verified.user_id
      join auth.users person on person.id=verified.user_id
      where verified.user_id=(select auth.uid()) and verified.session_id::text=(select auth.jwt())->>'session_id'
      and verified.expires_at>statement_timestamp() and (provider.not_after is null or provider.not_after>statement_timestamp()) and person.email_confirmed_at is not null and person.is_anonymous is not true)
   $body$$definition$,ns,ns);
 end loop;
end$guard$;
commit;
