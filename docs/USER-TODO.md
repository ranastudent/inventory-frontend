# Things only you (the owner) can do — frontend & Android app

Everything else is automated (CI, Render deploy, smoke tests, APK build, emulator test, release).
The backend has its own list in `ranastudent/inventory-backend` → `docs/USER-TODO.md`
(AI key, SMS gateway, cron secret, e-mail). Items there also affect features here:
without `ANTHROPIC_API_KEY` the AI assistant, daily summary, memo scan and AI column
matching show a friendly "AI not configured" message; without an SMS gateway, due
reminders are logged but not sent.

## 1. Android signing key (needed for a store-ready, Chrome-verified APK)

**Done (2026-12-31):** the four `ANDROID_*` repository secrets are set; v1.0.2 is signed with the release key, matches `assetlinks.json`, and opens without an address bar. Keep `stocksathi.jks` and its password safe: every future update must be signed with the same key. The steps below are kept for reference.
The automated session could not write GitHub Actions secrets (the proxy it runs behind
blocks that API), so the Android workflow currently signs each APK with a **temporary
key**. The app installs and works, but because the key changes it is not verified by
`/.well-known/assetlinks.json` (on phones with Chrome it opens with a small address bar;
without Chrome it uses its own web view), and each new build has to be installed after
uninstalling the old one.

A permanent key was generated for you (its SHA-256 is already in
`public/.well-known/assetlinks.json`) and handed to you in the chat as
`stocksathi.jks` plus `storepass.txt`. Keep both somewhere safe and **never commit them**.
Then, from the folder that holds them:

```bash
gh secret set ANDROID_KEYSTORE_BASE64 -R ranastudent/inventory-frontend --body "$(base64 -w0 stocksathi.jks)"
```
```bash
gh secret set ANDROID_KEYSTORE_PASSWORD -R ranastudent/inventory-frontend < storepass.txt
```
```bash
gh secret set ANDROID_KEY_PASSWORD -R ranastudent/inventory-frontend < storepass.txt
```
```bash
gh secret set ANDROID_KEY_ALIAS -R ranastudent/inventory-frontend --body stocksathi
```
(On macOS use `base64 -i stocksathi.jks` instead of `base64 -w0 stocksathi.jks`.)

Or in the browser: GitHub → repo → Settings → Secrets and variables → Actions → New repository secret.

After that, run **Actions → Android APK → Run workflow** with a new tag (e.g. `v1.0.1`).
The "Check assetlinks fingerprint" step should print "assetlinks.json matches the signing key".
If you ever lose the key, create a new one, update the fingerprint in
`public/.well-known/assetlinks.json`, and set the secrets again (Play Store apps cannot change key
unless you use Play App Signing).

## 2. Google Play Store (optional)
- [ ] Create a Google Play Console developer account (one-time USD 25 fee — not done automatically because it is paid).
- [ ] Build an App Bundle for upload: in the generated project `./gradlew bundleRelease` (or ask for an AAB job to be added).
- [ ] Turn on Play App Signing and add Play's app-signing SHA-256 to `public/.well-known/assetlinks.json`.

## 3. Render (frontend service `stocksathi-web`)
- [ ] Optional: a custom domain (Render → stocksathi-web → Settings → Custom Domains). If the domain
  changes, update `android/twa-config.json` (`host`) and rebuild the APK.
- The free plan sleeps when idle; the first visit after a while can take ~50 seconds. Nothing paid was enabled.

## 4. Downloading the APK
The repository is private, so you must be logged in to GitHub to download release assets:
GitHub → `ranastudent/inventory-frontend` → Releases → `StockSathi-<version>.apk`.
On the phone allow "Install unknown apps" for your browser/files app when asked.

## 5. Turn on the in-app "Help / সাহায্য" button (support agent)
The app already has a Help button, hidden until two settings exist. It opens your own AI support
agent (https://ai-support-agent-web.onrender.com), which answers from the StockSathi user guide.

1. **Upload the guide** to the support agent: log in at https://ai-support-agent-web.onrender.com →
   Dashboard → **Documents** → upload `docs/help/StockSathi-Guide-bn.md` and
   `docs/help/StockSathi-Guide-en.md` (details in [`docs/help/README.md`](help/README.md)).
   Try a few questions in the chat (e.g. "ferot kivabe nibo?") before going on.
2. **Get the snippet:** Dashboard → **Chat widget**. Copy the script tag. It looks like
   ```html
   <script async src="https://ai-support-agent-web.onrender.com/embed.js" data-key="w_..." data-color="#c2136b"></script>
   ```
   On the same page, if you limit the chat to certain websites, add `https://stocksathi-web.onrender.com`
   (and your custom domain, if any).
3. **Set the variables on Render:** Render → `stocksathi-web` → **Environment** → **Add Environment Variable**:
   | Key | Value |
   |---|---|
   | `NEXT_PUBLIC_SUPPORT_WIDGET_SRC` | the `src` from the snippet, e.g. `https://ai-support-agent-web.onrender.com/embed.js` |
   | `NEXT_PUBLIC_SUPPORT_WIDGET_KEY` | the `data-key` from the snippet (starts with `w_`) |
   | `NEXT_PUBLIC_SUPPORT_WIDGET_COLOR` | optional: `#059669` (StockSathi green) |
   Press **Save, rebuild, and deploy** (these values are built into the pages, so a plain restart is not enough).
4. After the deploy, log in: a **? সাহায্য / Help** button appears in the top bar (on a phone also at the
   bottom of the ☰ menu). The first click loads the chat; the first answer can take about a minute while
   the free support server wakes up.

The widget key is public (anyone can see it in a website's HTML), so it is not a secret; still, set it
only on Render, not in the repository. To turn the button off again, delete either variable and redeploy.
The Android app shows the live site, so it gets the button without a new APK.

## 6. Sign in with Google

**Done:** Google Cloud project "StockSathi" with a published consent screen and a Web OAuth client
(authorized JavaScript origin `https://stocksathi-web.onrender.com`), and `NEXT_PUBLIC_GOOGLE_CLIENT_ID`
on Render (`stocksathi-web` → Environment). The backend also has `GOOGLE_CLIENT_ID` and answers
`GET /api/auth/config` with `googleEnabled: true`. The client ID is public, not a secret.

- [x] **Tried by the owner on 2027-01-01: it works.** Kept for reference: open https://stocksathi-web.onrender.com/login, tap **Continue with Google**
  and pick your Google account. An automated test cannot log in to a real Google account, so this has to be
  done by a person. Google changes can take from a few minutes to a few hours to reach everyone.
- If the Google window says `origin_mismatch` or "The given origin is not allowed": Google Cloud Console →
  APIs & Services → Credentials → the Web client → **Authorized JavaScript origins** must contain exactly
  `https://stocksathi-web.onrender.com` (no trailing slash). Add a custom domain there too if you add one.
- If you change the client ID, change it in both places (frontend `NEXT_PUBLIC_GOOGLE_CLIENT_ID`, which needs a
  redeploy because it is built in, and backend `GOOGLE_CLIENT_ID`).
- To switch the button off, remove `GOOGLE_CLIENT_ID` on the backend: the frontend then hides it.

