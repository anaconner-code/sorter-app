Title: Forgot Password (code, not link).

Goal: being locked out meant deleting and recreating the auth user in the Supabase dashboard. This adds a reset you can do from the login screen. From the backlog.

UI: a "Forgot password?" link under Sign in leads through three steps on the same login card:

1. **Email.** Pre-filled from the login form. "Send code" calls `supabase.auth.resetPasswordForEmail(email)`.
2. **Code.** Type the code from the email. "Continue" calls `supabase.auth.verifyOtp({ email, token, type: 'recovery' })`, which signs her in. "Send a new code" goes back a step.
3. **New password.** Typed twice, at least 8 characters. "Save and open Sorter" calls `supabase.auth.updateUser({ password })`, then the app opens.

"Back to sign in" cancels from steps 1 and 2.

Database: no schema changes.

## Supabase setup (one-time, required)

Supabase → Authentication → Emails → **Reset Password** template. The default template only has a link (`{{ .ConfirmationURL }}`). Add the code, for example:

```html
<h2>Reset your Sorter password</h2>
<p>Your code is:</p>
<p style="font-size:28px;font-weight:bold;letter-spacing:4px">{{ .Token }}</p>
<p>Type it into Sorter. It expires in an hour.</p>
```

Remove the link, or it's an invitation to tap it and sign in Safari instead of the app. Without `{{ .Token }}` in the template, the flow sends an email with nothing to type in.

## Decisions

1. **Code, not link.** On iOS a home-screen PWA has storage separate from Safari (and from Gmail's in-app browser), so a link would sign in the wrong place. A code typed into the app signs in the app. No redirect URL allow-list entry is needed because nothing redirects.
2. **The app stays closed until the new password is saved.** Verifying the code creates a session, which would normally open the app at once. The reset steps are checked before the session gate, so she can't skip setting a password. If that session is somehow gone by the password step, it falls back to the code step.
3. **Progress survives a reload.** iOS can reload the PWA while she's in Gmail. The current step and email are kept in localStorage (`sorter-password-reset`) for an hour, matching the code's lifetime.
4. **Doesn't reveal whether an email has an account.** After sending: "If that email has an account, a code is on its way." This matches the login screen's generic error.
5. **Keychain-friendly.** The new-password fields use `autocomplete="new-password"` with a hidden username field, so iOS offers to save or update the password for the right email.

## Known limits

* Supabase's built-in email sender is heavily rate-limited (a few emails an hour) and may land in spam. A 429 shows "Too many codes requested."
