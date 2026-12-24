# Planner: setup
1. Supabase: create a project. Edit the email in schema.sql, then run it in the SQL Editor.
2. Authentication: turn OFF new user sign-ups. Under Users, add each person with a password (auto-confirm). Add the same email to `members`.
3. Put your project URL and publishable key in config.js.
4. Upload all these files to a private GitHub repository.
5. Cloudflare Pages: connect the repository. No build command; output directory is the root.
6. Android: open the site in Chrome, menu > Install app. Then WhatsApp > Share > Planner.
   Windows: open in Edge or Chrome and install from the address bar.

Notes: one shared item per share. iPhone has no Share menu entry; paste or upload there.
Existing items in the claude.ai app are not copied over.
