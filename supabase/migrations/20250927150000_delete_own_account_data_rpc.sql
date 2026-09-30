-- Atomic deletion of public account rows for the signed-in user only.
-- Does not remove auth.users (use delete-account Edge Function for full erasure).
-- SECURITY INVOKER: runs as caller; RLS still applies; user_id derived from auth.uid() only.

create or replace function public.delete_own_account_data()
returns void
language plpgsql
set search_path = public
as $$
declare
  uid uuid := auth.uid();
begin
  if uid is null then
    raise exception 'not authenticated' using errcode = '42501';
  end if;

  delete from public.conversion_events where user_id = uid;
  delete from public.favorite_tools where user_id = uid;
  delete from public.user_preferences where user_id = uid;
  delete from public.profiles where user_id = uid;
end;
$$;

revoke all on function public.delete_own_account_data() from public;
grant execute on function public.delete_own_account_data() to authenticated;

comment on function public.delete_own_account_data() is
  'Deletes all public account data for auth.uid(). Does not delete auth.users.';
