# delete-account Edge Function

Deletes the currently authenticated user's account using the Supabase Auth Admin API.

## Deploy

From the project root (or from the repo root where `supabase` is configured):

```bash
supabase functions deploy delete-account
```

Ensure your project is linked (`supabase link`). The CLI will use `SUPABASE_URL`, `SUPABASE_ANON_KEY`, and `SUPABASE_SERVICE_ROLE_KEY` from the linked project (no need to set them locally for deploy).

## Behavior

1. Expects the request to include the user's JWT in the `Authorization` header (the Supabase client does this when the user is signed in).
2. Resolves the user from that JWT.
3. Uses the service role client to call `auth.admin.deleteUser(userId)`.
4. Returns success or an error message.

The app’s Settings screen calls this function when the user confirms “Delete Account”.
