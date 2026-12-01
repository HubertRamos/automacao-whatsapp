# Supabase setup — WhatsApp AI

## 1. Create/connect the project
Create a Supabase project in the shared organization and keep its database credentials in the team's password manager. Do not commit real keys.

## 2. Apply the database migration
Open **SQL Editor** and run the complete file:
`supabase/migrations/202612010001_initial_multitenant.sql`.

The migration creates businesses, individual owner profiles, settings, customers, conversations and messages. Row Level Security (RLS) scopes tenant data through `profiles.business_id`.

## 3. Configure authentication
In **Authentication → Providers**, enable Email. Keep public sign-ups disabled because onboarding is assisted. Invite the first administrator from **Authentication → Users → Add user**.

The migration trigger creates a profile for every invited user. Create the first business and associate the invited user using the SQL Editor (replace the values):

```sql
insert into public.businesses (name, slug)
values ('Nossa empresa', 'nossa-empresa')
returning id;

-- Use the returned business UUID and the invited user's Auth UUID:
update public.profiles
set business_id = 'BUSINESS_UUID'
where id = 'AUTH_USER_UUID';
```

## 4. Configure Vercel
In **Project → Settings → Environment Variables**, add these to Production and Preview:
- `NEXT_PUBLIC_SUPABASE_URL`
- `NEXT_PUBLIC_SUPABASE_ANON_KEY`

Use the Project URL and anon/publishable key from **Supabase → Project Settings → API**. Never expose the service-role key to the browser. Redeploy after saving variables.

## 5. Smoke test
1. Open `/login` and sign in with the invited user.
2. Confirm the user is redirected to `/dashboard`.
3. Confirm a profile without a business association sees the assisted-onboarding notice.
4. Associate the profile with a business and reload.
5. Test tenant isolation with a second business/user before entering real customer data.

## Security notes
- RLS is enabled on every tenant table.
- The browser has no policy to create businesses or assign profiles.
- The initial user role is owner; team seats and granular roles are intentionally out of scope for the individual-access MVP.
- Use server-side service-role access only in trusted server code when implementing assisted provisioning.
