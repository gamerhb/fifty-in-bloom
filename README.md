# Fifty in bloom

A small, responsive, single-page 50th birthday tribute. No build step, package manager, or frontend framework is required.

## Preview locally

1. Extract the ZIP into its own folder.
2. Open a terminal in the folder containing `index.html`.
3. Run `py -3 -m http.server 8000` on Windows (or `python3 -m http.server 8000` elsewhere).
4. Open http://localhost:8000 in your browser. Keep the terminal running.

The local server is only for development. The gallery and notes use the configured Supabase project over the internet, so **real submissions from this preview will enter the real moderation queue**.

## Change videos

Edit `config.js`. Change the `url` fields for From friends and From family. YouTube watch and share links are accepted. An empty URL displays a Coming soon card. Use unlisted videos if you don't want them listed in search results; unlisted videos are not truly private. Confirm that embedding is permitted on each video.

## Publish with GitHub Pages

Upload this folder's contents (not the containing folder) into a new GitHub repository. In repository Settings → Pages, choose Deploy from a branch and select your branch and `/ (root)`. Use the resulting HTTPS URL. The website is designed to work under a repository subpath.

The site contains a personal photograph. Publishing it through GitHub Pages makes that photograph and approved messages/photos accessible to anyone who obtains the public URL. `noindex` is a request to search engines, not a privacy boundary. A private repository does not necessarily mean a private Pages site. Do not publish until the family is comfortable with this.

## Moderate the gallery and notes

The live backend is the Supabase **Birthday** project (`kotmgcowyhluprwkvxvj`). The publishable key in `config.js` is deliberately public; never replace it with a service-role or secret key.

- Open the Supabase Dashboard, select Birthday, then Table Editor → `sweet_notes`. Review each new row and set `approved` to `true` to show it on the website.
- For a photo, inspect the row in `photos` and review its corresponding file in Storage → `birthday-photos`. The file is named `<photo id>.jpg`. Only approve the row after the image is uploaded and reviewed.
- To hide a previously approved submission, change `approved` back to `false`. Visitors cannot approve, edit, or delete submissions themselves. To delete unwanted photos completely, delete the corresponding stored object as well as its metadata row. Do this through the dashboard.
- Approved content is visible on reload. Exact location sharing is opt-in, and the upload is a compressed JPEG copy without the original embedded EXIF metadata. Photo timestamps are kept as local camera date/time values, without inferring a time zone.

## Current limits and verification

The gallery accepts JPEG, PNG and WebP files, up to 30 MB each before browser compression, ten at a time. Unsupported EXIF information and missing fields can be entered manually. Notes are limited to 1,500 characters. The backend uses moderation and bounded submissions, but anonymous submissions are not a strong spam prevention mechanism. For a widely circulated link, add an invite gate and/or CAPTCHA-backed rate limits before allowing uploads. It is not a private family-only service.

Desktop and mobile layouts and submission interaction were tested in Chromium with mocked network responses; the database grants and row-level policies were separately checked on the live project. Actual browser-to-Supabase upload/download and YouTube embedded playback should be smoke-tested before publishing. No real visitor submissions were created during browser testing.
