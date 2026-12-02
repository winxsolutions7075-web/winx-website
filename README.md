# WinX Solutions — Website

## Preview on your PC
Double-click **`Start Website.bat`**. Your browser opens at http://localhost:8080. Close the black window to stop it.
(Opening the .html files directly won't work. The pages load their content from the `data` folder, which needs this small local server.)

## Where everything lives
| What | File | Also editable in /admin? |
|---|---|---|
| Downloads + emulator links (incl. affiliate links) | `data/tools.json` | ✅ |
| Your own software | `data/software.json` | ✅ |
| Blog posts | `data/posts.json` | ✅ |
| Featured video, about text, partner brands, email | `data/site.json` | ✅ |
| YouTube stats + video list | `data/youtube.json` | Updated automatically every day |
| Tool logos | `assets/logos/` | ✅ (upload in admin) |
| Emulator Finder scoring | `assets/js/finder.js` | — |

---

## Put it online for free (one-time setup, ~15 minutes)

You need two free accounts: **GitHub** (stores the website files) and **Netlify** (hosts the website).

### 1. Put the files on GitHub
1. Create an account at https://github.com.
2. Click **New repository**, name it `winx-website`, and choose **Public**. Then click **Create**.
3. On the new repository page, click **uploading an existing file**. Drag in **everything inside this folder**, including the hidden `.github` folder, then click **Commit changes**. **Never upload a file named `.env`** if you create one for testing. It holds your private email key.
   *Tip: the free **GitHub Desktop** app makes future updates easier.*

### 2. Host it on Netlify
1. Go to https://app.netlify.com and click **Sign up with GitHub**.
2. Click **Add new site → Import an existing project → GitHub**, then pick `winx-website`.
3. Leave all the settings as they are and click **Deploy**.
4. Your site is now live at a free address like `winx-solutions.netlify.app`. You can rename it under **Site configuration → Change site name**, and connect a custom domain later.

### 3. Turn on the admin panel (only you can log in)
The admin panel is at `/admin` (for example `https://winx-website.netlify.app/admin`). Logging in uses GitHub, through two small functions in `netlify/functions` (`auth.mjs` and `callback.mjs`). Only the GitHub accounts listed in the `ADMIN_GITHUB_USERS` setting can get in (default: `winxsolutions7075-web`).
1. On GitHub: **Settings → Developer settings → OAuth Apps → New OAuth App** (direct link: https://github.com/settings/applications/new)
   - Application name: `WinX admin`
   - Homepage URL: `https://winx-website.netlify.app`
   - Authorization callback URL: `https://winx-website.netlify.app/api/callback`
   - Click **Register application**, then **Generate a new client secret**. Never share or screenshot the secret.
2. On Netlify → Environment variables, add two variables:
   - `GITHUB_CLIENT_ID` = the Client ID (tick "Contains secret values" is optional for this one)
   - `GITHUB_CLIENT_SECRET` = the client secret (**tick "Contains secret values"**)
3. Redeploy (push any change to GitHub, or use Netlify's deploy option).
4. Visit `/admin` and click **Login with GitHub**.
If you ever use a different web address (for example your own domain), update the callback URL in the GitHub OAuth App and `base_url` in `admin/config.yml`.

### 4. Get contact-form messages in your Gmail (required — the form won't send until this is done)
The contact form sends through a small server-side function (`netlify/functions/contact.mjs`) and an email service called **Resend**. Your key stays secret on the server. It is never in the website code.
1. Create a free account at https://resend.com. **Sign up with `winxsolutions7075@gmail.com`**. Resend's free test sender can only deliver to the address you signed up with.
2. In Resend, go to **API Keys → Create API Key** (permission: *Sending access*) and copy the key (it starts with `re_`).
3. In Netlify, open **Site configuration → Environment variables → Add a variable** and add two:
   - `RESEND_API_KEY` = the key you copied
   - `CONTACT_TO_EMAIL` = `winxsolutions7075@gmail.com`
4. In Netlify, open **Deploys → Trigger deploy → Deploy site** so the settings take effect.
5. Send a test message from your live site's Contact page. It arrives in Gmail from "WinX Website" (check Spam the first time), and pressing **Reply** answers the visitor.

**Test on your own PC first (optional):** copy `.env.example` to `.env`, put your real key in it, then double-click `Start Website.bat` and use the Contact page. The `.env` file is private and is never uploaded.
Later, if you connect your own domain, you can verify it in Resend and set `CONTACT_FROM` to send from an address on your domain.

### 5. Daily YouTube updates
This runs automatically. Every day, GitHub runs `scripts/update-youtube.mjs`, which refreshes your subscriber count and video list. Netlify then republishes the site.
To run it right away, open your repository's **Actions** tab, choose **Update YouTube stats & videos**, and click **Run workflow**.
