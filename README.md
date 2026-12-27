# Cobra Mods

The website for Cobra Mods, at [cobramods.com](https://cobramods.com). It is a static site built with [Astro](https://astro.build) and hosted for free on GitHub Pages.

You only need this file to run the site, add mods and put it online.

- [Run it on your computer](#run-it-on-your-computer)
- [Add a mod](#add-a-mod)
- [Edit, hide or remove a mod](#edit-hide-or-remove-a-mod)
- [Delete the sample mods](#delete-the-sample-mods)
- [Upload a mod file to GitHub Releases](#upload-a-mod-file-to-github-releases)
- [Put the site online](#put-the-site-online)
- [Connect cobramods.com](#connect-cobramodscom)
- [Change links and text](#change-links-and-text)
- [All mod fields](#all-mod-fields)
- [When something goes wrong](#when-something-goes-wrong)

## Run it on your computer

1. Install [Node.js](https://nodejs.org), version 24 LTS.
2. Open a terminal in this folder.
3. Install what the site needs. You only do this once:

   ```bash
   npm install
   ```

4. Start the site:

   ```bash
   npm run dev
   ```

5. Open the address it shows, normally <http://localhost:4321>. The page updates when you save a file. Press `Ctrl+C` in the terminal to stop.

To check the finished site exactly as it will go online:

```bash
npm run build
```

```bash
npm run preview
```

## Add a mod

Each mod is one folder in `src/content/mods/`. The home page, Mods page, filters and sitemap update by themselves.

### The easy way

```bash
npm run new-mod
```

Answer the questions. Press Enter to accept a suggestion or skip an optional question. You can drag your cover image into the terminal when it asks for it.

The command creates the folder and an `index.md` file. Open `index.md`, write the description at the bottom, and add any extras you want. If you skipped the image or the download link, the mod starts as a hidden draft. Fill those in, then change `draft: true` to `draft: false`.

### By hand

1. Create a folder such as `src/content/mods/my-car/`. Use lowercase letters, numbers and dashes. The name becomes the web address: `cobramods.com/mods/my-car/`.
2. Put your images in it.
3. Create `index.md` in it:

   ```markdown
   ---
   title: "My Car"
   tagline: "One short sentence about it."
   game: "BeamNG.drive"
   category: "Car"
   version: "1.0"
   releaseDate: 2026-12-31
   coverImage: ./cover.jpg
   downloadUrl: "https://github.com/YOUR-NAME/YOUR-REPO/releases/download/my-car-1.0/my-car.zip"
   ---

   Write the full description here.
   ```

### Images

- Use JPG, PNG or WebP. The site makes smaller, faster versions for you.
- The cover should be 1920 x 1080. It must be at least 1200 px wide.
- **If the car is cut off on phones**, do one of these:
  - Set `focusPoint`, for example `focusPoint: "70% 50%"`. The first number goes from left (0%) to right (100%), the second from top to bottom.
  - Add a separate upright picture for phones, about 1080 x 1350: `coverImageMobile: ./cover-mobile.jpg`

### Put your changes online

Save, commit and push to the `main` branch. The site updates in a few minutes.

```bash
git add -A
```

```bash
git commit -m "Add my car"
```

```bash
git push
```

## Edit, hide or remove a mod

- **Edit:** change its `index.md`. For a new release, update `version`, `updatedDate`, `downloadUrl` and `fileSize`, and add an entry to `changelog`.
- **Hide:** set `draft: true`. It still shows while you run `npm run dev`, but never on the live site.
- **Remove:** delete its folder.
- **Show it at the top of the home page:** set `featured: true`. If several mods have this, the newest one wins. If none do, the newest mod is used.

## Delete the sample mods

The three mods marked SAMPLE only show the layout. Delete these folders before you go live:

- `src/content/mods/sample-coupe`
- `src/content/mods/sample-wagon`
- `src/content/mods/sample-mountain-road`

The site works with no mods at all, so you can delete them right away.

## Upload a mod file to GitHub Releases

Don't put ZIP files in this repository. Attach them to a release:

1. Open the repository on GitHub. On the right, click **Releases**, then **Draft a new release** (or **Create a new release**).
2. Under the tag menu, type a new tag such as `my-car-1.0` and choose to create it.
3. Give the release a title.
4. Drag your ZIP into the box for attaching files. Each file must be under 2 GiB.
5. Wait until the upload is done, then click **Publish release**.
6. Under **Assets**, right-click the ZIP and copy its link. It looks like this:

   ```text
   https://github.com/YOUR-NAME/YOUR-REPO/releases/download/my-car-1.0/my-car.zip
   ```

7. Paste it as `downloadUrl` in the mod's `index.md`.

Releases must be in a **public** repository, or visitors can't download the file.

## Put the site online

You do this once.

1. On GitHub, open the repository and click **Settings**, then **Pages** in the sidebar.
2. Under **Build and deployment**, set **Source** to **GitHub Actions**.
3. Push to `main`, or open the **Actions** tab, choose **Deploy to GitHub Pages** and click **Run workflow**.

From then on, every push to `main` updates the site. You can follow it in the **Actions** tab. A green check means it is live. If a build fails, the old version stays online.

On the free GitHub plan, the repository must be public to use GitHub Pages.

Connect your domain before you share the site. It is made for `cobramods.com`, so it won't display properly at the `github.io/repository-name` address.

## Connect cobramods.com

These values come from [GitHub's own guide](https://docs.github.com/en/pages/configuring-a-custom-domain-for-your-github-pages-site/managing-a-custom-domain-for-your-github-pages-site), checked in December 2026.

**1. Verify the domain (recommended).** This stops anyone else from using it on GitHub. Click your profile picture, then **Settings**, **Pages** and **Add a domain**. Enter `cobramods.com`, add the TXT record GitHub shows you at your domain provider, and click **Verify**. Leave that record in place.

**2. Tell GitHub about the domain.** In the repository, go to **Settings**, then **Pages**. Under **Custom domain**, enter `cobramods.com` and click **Save**. Do this before step 3. You don't need a `CNAME` file.

**3. Add the DNS records.** Log in where you bought the domain and open its DNS settings. Remove any existing A, AAAA, ALIAS or ANAME records for `@` and any existing `www` record, then add:

| Type | Name | Value |
|---|---|---|
| A | `@` | `185.199.108.153` |
| A | `@` | `185.199.109.153` |
| A | `@` | `185.199.110.153` |
| A | `@` | `185.199.111.153` |
| AAAA | `@` | `2606:50c0:8000::153` |
| AAAA | `@` | `2606:50c0:8001::153` |
| AAAA | `@` | `2606:50c0:8002::153` |
| AAAA | `@` | `2606:50c0:8003::153` |
| CNAME | `www` | `YOUR-GITHUB-NAME.github.io` |

Use your GitHub username in the last row, without the repository name. The AAAA records are optional. Don't touch other records, such as MX records for email, and don't add a wildcard (`*`) record.

**4. Turn on HTTPS.** Go back to **Settings**, then **Pages**, and tick **Enforce HTTPS**. DNS changes and this option can each take up to 24 hours. If the certificate seems stuck, remove the custom domain, enter it again and click **Save**.

## Change links and text

| What | Where |
|---|---|
| Discord, YouTube and other links | `src/config.ts` |
| About page text | `src/content/about.md` |
| Home page text | `src/pages/index.astro` |
| Install guide | `src/pages/install-guide.astro` |
| Colors | the top of `src/styles/global.css` |
| Logo | `src/assets/brand/` |

In `src/config.ts`, a link left as `''` is hidden everywhere on the site.

## All mod fields

Put text in quotes, above all version numbers: `version: "1.0"`.

**Required**

| Field | Example |
|---|---|
| `title` | `"My Car"` |
| `tagline` | `"One short sentence."` |
| `game` | `"BeamNG.drive"` |
| `category` | `"Car"` |
| `version` | `"1.0"` |
| `releaseDate` | `2026-12-31` |
| `coverImage` | `./cover.jpg` |
| `downloadUrl` | `"https://..."` |

New games and categories appear in the filters by themselves. Spell them the same way every time.

**Optional.** Leave out what you don't need, and that part of the page disappears.

| Field | What it does |
|---|---|
| `updatedDate` | Date of the latest update |
| `gameVersion` | Game version it was made for, such as `"0.40"` |
| `fileSize` | Shown beside the download button, such as `"240 MB"` |
| `coverAlt` | Describes the cover for people who can't see it |
| `coverImageMobile` | Separate cover for phones |
| `focusPoint` | Which part of the cover to keep in view, such as `"70% 50%"` |
| `gallery` | List of images |
| `specs` | List of label and value pairs |
| `features` | List of short lines |
| `installSteps` | Replaces the standard install steps. Required for games other than BeamNG.drive |
| `changelog` | List of versions with their changes |
| `videoUrl` | YouTube link. Nothing loads from YouTube until a visitor presses play |
| `extraLinks` | List of label and url pairs |
| `credits` | People whose work is included. Also shown on the About page |
| `featured` | `true` puts it at the top of the home page |
| `draft` | `true` hides it from the live site |

How to write the lists. Keep the spaces at the start of each line:

```yaml
gallery:
  - ./front.jpg
  - image: ./interior.jpg
    alt: "The dashboard and steering wheel"
specs:
  - label: "Power"
    value: "450 hp"
features:
  - "Working gauges"
  - "Four trim levels"
installSteps:
  - "Download the file."
  - "Copy it into the game's mod folder."
changelog:
  - version: "1.1"
    date: 2026-12-31
    changes:
      - "Fixed the headlights"
extraLinks:
  - label: "Skin template"
    url: "https://..."
credits:
  - "Somebody"
  - name: "Somebody else"
    role: "Wheel model"
    url: "https://..."
```

## When something goes wrong

The build stops and tells you which mod and which field to fix. For example:

```text
mods → my-car data does not match collection schema.
  version: "version" must be text. Put quotes around it, for example  version: "1.0"
```

- **It works on your computer but fails on GitHub:** check capital letters in image names. `Cover.JPG` and `cover.jpg` are different files on GitHub.
- **"Could not find requested image":** the file name in `index.md` doesn't match a file in the folder.
- **The Actions page says Pages is not enabled:** do steps 1 and 2 of [Put the site online](#put-the-site-online), then run the workflow again.
- **A mod is missing from the live site:** look for `draft: true` in its `index.md`.

## Licenses

The fonts are free under the SIL Open Font License: Hubot Sans and Mona Sans by GitHub, and Hanken Grotesk by Alfredo Marco Pradil. The plain "I" and "0" in headings come from Mona Sans, and its license is in `src/assets/fonts/plain-i0-LICENSE.txt`.

Cobra Mods is an unofficial fan project. It is not affiliated with any game developer or car manufacturer.
