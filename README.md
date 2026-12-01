# Flyers Cycling Club

Official static website for **Flyers Cycling Club** — unifying **Flyers XC**, **Flyers Enduro (Gravity)**, and **Jr. Flyers (Grades K–6)** under **Lake Mountain Bicycle Club, Inc.** (a registered 501(c)(3) non-profit organization in Utah).

## Club Differentiators Highlighted on the Site

1. **Volunteer-run 501(c)(3) non-profit**: Coaches, ride leaders, and board members are volunteers. Riders help care for local Utah trails, and the seasons fit around fall NICA school teams.
2. **Gravity + Endurance + Youth Under One Roof**: Serving **Jr. Flyers (K–6)**, **Flyers XC (Ages 10–22, U23)**, and **Flyers Enduro/Gravity (Ages 10–18)** in one easy-to-navigate platform.
3. **Low cost, with help available**: Registration is $50 or $150 depending on the program and covers a t-shirt and rider insurance. Sponsors and donors pay for the rest, including help for families who need it.

---

## Tech Stack

- **Framework**: [Astro 5](https://astro.build/) (`output: 'static'`) + **TypeScript (strict)**
- **Styling**: [Tailwind CSS v4](https://tailwindcss.com/) + print stylesheet (`@media print`) for the live 1-page PDF Sponsor Prospectus (`/sponsors/prospectus`)
- **Content Layer**: Type-safe Markdown & YAML Content Collections validated at build time via **Zod** (`src/content.config.ts`)
- **Testing & Quality**: ESLint, Prettier, `astro check`, **Vitest** unit tests, and **Playwright + `@axe-core/playwright`** WCAG 2.1 AA accessibility & E2E tests
- **Deployment**: Automated **GitHub Pages** CI/CD via GitHub Actions (`.github/workflows/deploy.yml`), with portable `dist/` static output compatible with AWS S3 + CloudFront or Cloudflare Pages

---

## Quick Start

### Prerequisites

- **Node.js** `>= 22` (see `.nvmrc`)
- **pnpm** `>= 10`

### Local Development

```bash
# Install dependencies
pnpm install

# Start local dev server at http://localhost:4321
pnpm dev

# Run full verification suite (typecheck, lint, format check, unit tests, production build)
pnpm verify

# Run Playwright E2E + WCAG accessibility tests
pnpm test:e2e
```

---

## Updating Club Content (No Code Required)

Coaches and board members can update seasonal details by editing human-readable files in `src/content/` and `src/data/site.ts` (see [CONTRIBUTING.md](./CONTRIBUTING.md) for step-by-step instructions):

| What You Want to Update                                                            | File Location                                   |
| :--------------------------------------------------------------------------------- | :---------------------------------------------- |
| **Open / close program registration or update fees/schedules**                     | `src/content/programs/{xc,enduro,jr-flyers}.md` |
| **Add or update a club/program sponsor**                                           | `src/content/sponsors/*.yaml`                   |
| **Adjust sponsorship tier pricing or perks (updates web + PDF prospectus)**        | `src/content/tiers/*.yaml`                      |
| **Add a practice kickoff, clinic, race date, or trail workday**                    | `src/content/events/*.yaml`                     |
| **Add or edit a Parent/Rider FAQ**                                                 | `src/content/faqs/*.yaml`                       |
| **Post a club announcement or kit-store notice**                                   | `src/content/updates/*.md`                      |
| **Update Zeffy links, Volt kit store link and close date, or Google Calendar URL** | `src/data/site.ts`                              |

---

## Deployment & Custom Domain Cutover

1. **GitHub Pages (Immediate)**:
   - Push this repository to GitHub (`main` branch).
   - In GitHub **Settings -> Pages**, set **Build and deployment -> Source** to **GitHub Actions**.
   - `.github/workflows/deploy.yml` automatically detects the repository base path (`https://<org>.github.io/<repo>/`) or custom domain origin and deploys `./dist`.
2. **Cloudflare Workers (flyerscycling.org and previews)**:
   - **Daily rebuild:** registration buttons, close dates, and past events are decided at build time. `.github/workflows/cloudflare-daily-rebuild.yml` calls a Workers Builds deploy hook at 12:05 AM Utah time. Create the hook in Cloudflare (Settings > Builds > Deploy hooks) and save its URL as the `CLOUDFLARE_DEPLOY_HOOK_URL` repository secret.
   - Workers Builds is connected to this repository. `wrangler.jsonc` builds the site with `pnpm run build` and serves `./dist` as static assets, so each pull request gets a preview link. The `previews` block must stay, even if empty.
   - **Slack preview links:** `.github/workflows/slack-preview.yml` posts each PR's preview link to Slack once Cloudflare finishes deploying it (once per commit). Set it up with a Slack bot (preferred) or an incoming webhook:
     - **Bot:** give the bot the `chat:write` scope, install it to the workspace, and invite it to the channel (`/invite @botname`). In GitHub, go to **Settings -> Secrets and variables -> Actions**. Add the bot token (`xoxb-…`) as the secret `SLACK_BOT_TOKEN`. Then add the channel ID (in Slack: channel name -> **About** -> bottom of the panel, starts with `C`) as `SLACK_PREVIEW_CHANNEL_ID`, either as a variable or a secret. The app-level token (`xapp-…`) isn't needed.
     - **Webhook:** turn on **Incoming Webhooks** for the app, add one for the channel, and save its URL as the secret `SLACK_PREVIEW_WEBHOOK_URL`.
     - To test, go to **Actions -> Slack preview link -> Run workflow**. It sends a test message to the channel.
     - Until one of these is set, the workflow runs and skips the Slack step.
3. **Custom Domain & Legacy Redirects (`flyerscycling.com`, `lakemountainflyers.com` & `flyersxc.com`)**:
   - Copy `public/CNAME.example` to `public/CNAME` containing the primary custom domain, `www.flyerscycling.org`.
   - Point your primary domain DNS `CNAME` (`www`) and `A`/`AAAA` apex records to GitHub Pages (or Cloudflare DNS).
   - Configure 301 permanent redirects at your DNS registrar / Cloudflare Rules from the old domains (`flyerscycling.com`, `lakemountainflyers.com`, `flyersxc.com`) to `www.flyerscycling.org` so existing bookmarks and search rankings carry over seamlessly.
4. **AWS S3 + CloudFront (Optional Future Migration)**:
   - Run `SITE_URL=https://www.flyerscycling.org pnpm build` and sync `./dist` to your S3 bucket (`aws s3 sync dist/ s3://<bucket> --delete`).
