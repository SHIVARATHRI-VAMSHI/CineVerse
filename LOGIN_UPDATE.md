# Shared login update

User and admin sign-in now use one email and password form.
Admin email admin@cineverse.com with the existing password demo123 opens the admin dashboard.
Existing admin email aliases remain supported.
Registered customers enter their email and password to open their profile.
When signing in during booking, customers return to checkout.
Create an account registers customers only. Admin email addresses are reserved.
This is email/password login, without Google sign-in integration.

The existing frontend-only storage and authentication limits still apply.
Records are stored in this browser profile, with no shared server database.

## Run
Extract this folder, open it in VS Code, and run:

```sh
npm ci
npm run dev
```

All existing images, favicon, configuration and project files are included.
Only src/App.jsx and src/components/Login.jsx were changed in application source.
