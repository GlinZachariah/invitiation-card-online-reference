# Wedding Invite (reference template) 🌿

A one-page wedding invitation built with **React + Vite**, hosted free on **Netlify**, with RSVPs collected by **Netlify Forms** and emailed to you.

Everything in this copy is **mock data** (Noah & Olivia, made-up venues and addresses). Replace it with your own before you share the link.

The page has a floral hero card and four foldable sections:

1. **You're Invited**: the families' invitation wording
2. **Wedding Dates**: a countdown and a timeline with *Add to calendar*
3. **Venue & Details**: addresses, a Maps button and a QR code for each venue
4. **RSVP**: a form; every reply is stored in Netlify and emailed to you

---

## 1. Run it on your computer

You need [Node.js](https://nodejs.org) 22.12 or newer.

```bash
npm install
npm run dev        # opens on http://localhost:5173
```

The page reloads as you edit. The RSVP form shows "RSVPs open soon" locally; it only works once the site is deployed on Netlify.

---

## 2. Put in your own details

**All wording lives in one file: `src/content/invite.json`.** You don't need to touch any code.

| Key | What to change |
|---|---|
| `couple.groom` / `couple.bride` | first name, full name, parents' names, home address lines |
| `mainDate` | the wedding date and time, e.g. `"2027-06-12T14:00:00+01:00"` (keep the timezone offset) |
| `timeZone`, `locale` | e.g. `"Europe/London"`, `"en-GB"`; controls how dates are shown |
| `hero.verse` | the verse on the top card (delete it, or leave `text` empty, to hide it) |
| `hero.tagline`, `hero.eyebrow` | the small lines around the names |
| `invitation` | the formal invitation wording and `signOff` |
| `events` | one entry per event: `name`, `start`, `end`, `place`, `note`, plus the calendar text |
| `venue.places` | one entry per venue: `name`, `address`, `amenities` (`parking`, `ac`, `dining`, `accessible`) and `map` (see below) |
| `rsvp.deadline` | the last day to reply; after it, the form closes automatically |
| `rsvp.partyMax` | the most people one reply can include (up to 10) |
| `rsvp.labels`, `rsvp.errors`, `rsvp.thanks` | any form wording |
| `sections` | section titles, subtitles, order, and which one starts open |

**Maps:** for each venue, either leave `map` empty (the name and address are searched in Google Maps), set `map.lat` and `map.lng` for an exact pin, or paste your own link into `map.url`. Use a short share link (`maps.app.goo.gl/...`) because long links make the QR code hard to scan.

**Placeholders.** Any text can reuse other values:

- `{couple.bride.first}` inserts a value from the file
- `{date:long:mainDate}` → "Saturday 12 June 2027"
- `{date:short:rsvp.deadline}` → "1 May 2027"
- `{time:mainDate}` → "2:00 pm"

**Look and feel:** colours and fonts are in `src/styles/theme.css`. The browser-tab icon is `public/favicon.svg`.

If an `event` id in `venue.places` doesn't match an `id` in `events`, that venue won't show a time, so keep them in sync if you rename or add events.

---

## 3. Publish your own version on Netlify

1. **Put the code on GitHub.** Create a new (private is fine) repository and push this folder:
   ```bash
   git init
   git add .
   git commit -m "My wedding invite"
   git branch -M main
   git remote add origin https://github.com/<your-username>/<your-repo>.git
   git push -u origin main
   ```
2. **Create a free Netlify account** at <https://app.netlify.com> (signing in with GitHub is easiest).
3. **Import the site:** **Add new project → Import an existing project → GitHub**, then choose your repository.
4. **Build settings** are already in `netlify.toml` (`npm ci && npm run build`, publish folder `dist`), so leave the defaults and click **Deploy**.
5. **Pick a nicer address:** **Project configuration → Change project name**, e.g. `noah-and-olivia` gives you `https://noah-and-olivia.netlify.app`. You can also add your own domain under **Domain management**.

From then on, every `git push` to `main` redeploys the site automatically.

> No API keys, passwords or account IDs are needed in this project. Netlify connects to your GitHub repository through its website, so don't commit any `.env` files or tokens.

---

## 4. Turn on RSVP emails (Netlify Forms)

1. After the first deploy, open **Forms** in Netlify and click **Enable form detection**, then **redeploy** (**Deploys → Trigger deploy → Deploy project**). Netlify finds the `rsvp` form in `public/__forms.html`.
2. Go to **Project configuration → Notifications → Emails and webhooks → Form submission notifications → Add notification → Email notification**, pick the `rsvp` form, and enter the email address that should receive replies (add one per address).
3. Open your live site and send a test RSVP. It appears under **Forms → rsvp**, and you get an email with a subject like `RSVP: Jane Doe · Joyfully accepts (2)`. Replying to that email goes to the guest.
4. You can export all replies as CSV from **Forms → rsvp**. If a reply is missing, check the **Spam** tab there.

The free plan includes 100 form submissions a month. If you add or rename form fields, update `public/__forms.html` to match `src/lib/rsvp.js`.

---

## Project structure

```
src/
  content/invite.json   ← all wording & details (edit this)
  content/index.js      ← fills in {placeholders}
  styles/theme.css      ← colours & fonts
  styles/base.css       ← layout
  components/           ← Hero, Section, Invitation, Dates, Venue, RsvpForm, decorations
  lib/                  ← rsvp (Netlify Forms), validate, dates (.ics / Google Calendar)
public/                 ← images, favicon, __forms.html (Netlify form registration)
netlify.toml            ← build settings + security headers
```

The site is marked `noindex`, so it stays out of search engines; only people with the link will see it.
