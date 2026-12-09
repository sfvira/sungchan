# The Sungchan Issue V3

Six editorial rubrics, editable profile and fun facts, featuring/collaborations, square outfit cards with visual clothing-item form, flexible culture categories, publication toggles, featured entries and photo uploads.

## Local preview
Open the separate standalone HTML file. It uses sample content and localStorage; no Firebase or password is needed. Use Editor’s Desk in the footer or the preview banner. Browser data is not synced to the deployed site. Clear site storage to reset. Images are placeholders; demo claims and links should be verified. Use image URLs in the offline demo.

## Deploy
1. Install Node.js 22, run `npm install`, then `npm run dev` or `npm run build`.
2. Create a Firebase web app, Firestore database, Email/Password Authentication and an admin user. Copy the user's UID. Enable Storage if desired (billing may be required).
3. Copy `.env.example` to `.env.local` and fill all values. Replace `REPLACE_WITH_ADMIN_UID` in BOTH rules files. Deploy rules via Firebase console or Firebase CLI. Do not use permissive rules. Public reads are restricted to published documents in `magazine`; only the configured UID can write. Uploaded media is public even when an entry is hidden: never upload private material. Deleting an entry does not delete storage media.
4. Push this folder to GitHub, import into Vercel (Vite preset, `npm run build`, output `dist`). Add the same environment variables in Vercel and redeploy. Add deployed domain to Firebase Authentication authorized domains if needed.
5. Visit `/#admin`, sign in and add content. The Firebase database starts empty, unlike the demo. Create published Books and Movies categories before adding culture items. For profile photo, create a profile field with the exact name `Cover photo` and set the image. All other profile fields are freely named. Use order to sort entries. For Spotify artist and playlist, use Source / official link; for featuring use Spotify URL and Video URL fields. Hide categories to remove them and associated entries from public UI; deleting a category does not delete its items. Existing V2 `entries` are not migrated automatically; V3 uses `magazine`.

## Limitations
No live Firebase testing or verified media included. Draft entry documents are private, but published culture entries in hidden categories are filtered at UI level only; mark each item hidden if it must be private. No automatic content ingestion, bookmark or episode-specific editor in V3. The admin supports image upload for main images; gallery and clothing images use URLs. Firebase configuration is public client configuration, not an admin secret. Never commit service account credentials.
