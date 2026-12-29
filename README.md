# Cobra Mods

The website for Cobra Mods, at [cobramods.com](https://cobramods.com). It is a static site built with [Astro](https://astro.build) and hosted for free on GitHub Pages.

You only need this file to run the site, add mods and put it online.

- [Use the admin panel](#use-the-admin-panel)
- [Run it on your computer](#run-it-on-your-computer)
- [Add a mod](#add-a-mod)
- [Edit, hide or remove a mod](#edit-hide-or-remove-a-mod)
- [Add a 3D model](#add-a-3d-model)
- [Photo tour](#photo-tour)
- [Upload a mod file to GitHub Releases](#upload-a-mod-file-to-github-releases)
- [Announce mods on Discord](#announce-mods-on-discord)
- [Put the site online](#put-the-site-online)
- [Connect cobramods.com](#connect-cobramodscom)
- [Change links and text](#change-links-and-text)
- [All mod fields](#all-mod-fields)
- [When something goes wrong](#when-something-goes-wrong)
- [Pictures for social media](#pictures-for-social-media)
- [What's new and Coming next](#whats-new-and-coming-next)
- [Download numbers](#download-numbers)
- [Arabic version](#arabic-version)

## Use the admin panel

Open **cobramods.com/admin** to add, edit and delete mods or change your site links, on a computer or phone. When you save, the panel updates this repository and the site follows a few minutes later.

### Sign in the first time

The panel uses a GitHub access token, which works like a password for this one repository.

1. On GitHub, click your profile picture, then **Settings**, **Developer settings**, **Personal access tokens**, **Fine-grained tokens** and **Generate new token**.
2. Give it a name such as `Cobra Mods admin` and choose an expiration date.
3. Under **Repository access**, choose **Only select repositories** and pick this repository.
4. Under **Permissions**, **Repository permissions**, set **Contents** to **Read and write**. Leave everything else alone.
5. Click **Generate token** and copy it. GitHub only shows it once.
6. Open the panel, choose **Sign In Using Access Token** and paste it.

Your browser remembers the token. Only sign in on your own devices, and never share the token or put it in a file here. If someone gets hold of it, delete it on the same GitHub page and make a new one. When it expires, do these steps again.

### Add a mod

1. [Upload the ZIP to GitHub Releases](#upload-a-mod-file-to-github-releases) and copy its link. Mod files are too large for the panel.
2. In the panel, open **Mods** and click **New**.
3. Fill in the fields. The ones marked with a red star are required. Pictures are made smaller and converted for you.
4. Click **Save**.

Turn on **Draft** to save a mod without showing it on the site. To delete a mod, tick it in the list and choose **Delete**. Its pictures go too.

If a change doesn't appear after a few minutes, look at the **Actions** tab in this repository. A red cross means the site kept its previous version, and the message says what to fix.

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

The [admin panel](#use-the-admin-panel) is the easiest way. This section is for working with the files yourself.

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
- The cover should be 1920 x 1080. Below 1200 px wide it may look blurry.
- Phones show the whole cover at the top of the page. For more impact there, or if a picture is cut off elsewhere:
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
- **Start the home page slideshow with it:** set `featured: true`. Otherwise the newest mod comes first. The slideshow shows up to five mods, each with its cover and first three gallery pictures, so put the best pictures first.

## Add a 3D model

A mod can have a 3D viewer on its page. The site needs a `.glb` file. BeamNG's own files (`.dae`, `.jbeam`, `.dds`) don't work in a browser, so you export one from Blender.

**Before you start:** visitors can save the 3D file from the page. Only add a model you made yourself, or one whose license lets you share the model file itself. Permission to use a model in a game mod is not always enough.

### 1. Export from Blender

1. Open the car. If you only have the `.dae` file, use Blender 4.5 LTS. Blender 5 can no longer open `.dae` files without an add-on.
2. Delete what nobody sees: collision and damage parts, spare versions, and simple distance models.
3. Check the materials. Each needs a **Principled BSDF** with its textures connected as PNG or JPG. Paint that the game colors by itself needs a normal color here.
4. Select everything, press `Ctrl+A` and choose **All Transforms**.
5. Choose **File**, **Export**, **glTF 2.0**. Set the format to **glTF Binary (.glb)** and turn on **Apply Modifiers**.

### 2. Make it smaller

Game cars are often far too big for a website. Run this in the folder with your file. It needs [Node.js](https://nodejs.org):

```bash
npx @gltf-transform/cli optimize car.glb car-web.glb --compress draco --texture-compress webp --texture-size 2048
```

Aim for less than 15 MB. If it is still too big, use `--texture-size 1024`. The admin panel accepts up to 25 MB.

### 3. Add it to the mod

In the admin panel, open the mod, choose the file under **3D model** and save. By hand, put the file in the mod's folder and add `model: ./car-web.glb` to its `index.md`.

**Liveries:** if the file contains material variants (Blender's glTF add-on has a **Material Variants** option in its settings), each one becomes a button in the viewer.

**Colors:** a model with material variants, such as paint colors, gets a button for each. Plain colors become round swatches by themselves.

**Points on the car:** visitors can tap dots to read about a part. To add one:

1. Open the mod's page and add `?points` to the end of the address, for example `cobramods.com/mods/my-car/?points`.
2. Turn the car and click the exact spot. Its six numbers are copied for you.
3. In the admin panel, open the mod, add an item under **Points on the 3D model**, give it a title and text, and paste the numbers under **Spot**.

**Inside view:** under **Inside view**, enter three numbers for the driver's eyes: sideways, height and forward, in metres. `0.36 1.02 -0.3` suits a left-hand drive car. If you see the seat or the roof, change them a little and try again.

**If it looks wrong**

- *Parts are missing or inside out:* in Blender, select the part in Edit Mode, press `A`, then `Shift+N`.
- *Everything is white or grey:* the textures weren't connected when you exported.
- *The car lies on its side:* rotate it upright and repeat step 1.4.
- *The "Front" button shows the back:* turn the car 180 degrees around the vertical axis and repeat step 1.4.

## Photo tour

A mod without a 3D model can have a tour with photos: points on the cover that open a close-up and explain that part. In the admin panel, open the mod and add stops under **Photo tour**, each with a title, a short text, a close-up and a spot. A spot is two percentages, across then down, so `50% 50%` is the middle of the cover. Once the tour is online, add `?points` to the page's address and click the cover to copy exact spots.

When you add a 3D model, the 3D viewer takes its place.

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

## Announce mods on Discord

The site can post in your Discord by itself when you publish a mod or give one a new version number. The post has the cover picture, tagline and link. Drafts are never announced. To switch it on:

1. In Discord, open your server's **Server Settings**, then **Integrations**, **Webhooks** and **New Webhook**. Choose the channel and click **Copy Webhook URL**.
2. In this repository on GitHub, open **Settings**, **Secrets and variables**, **Actions** and click **New repository secret**.
3. Name it `DISCORD_WEBHOOK`, paste the address as the secret and save.

Treat the address like a password, because anyone who has it can post in your channel. To stop the posts, delete the secret or the webhook.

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
| Discord, YouTube and other links | the admin panel, under **Site links**, or `src/links.json` |
| About page text | `src/content/about.md` |
| Home page text | `src/pages/[...lang]/index.astro` |
| Install guide | `src/pages/[...lang]/install-guide.astro` |
| Install guide PDF | `public/cobra-mods-installation-guide.pdf`. It is a separate file and doesn't change with the page |
| Colors | the top of `src/styles/global.css` |
| Logo | `src/assets/brand/` |

An empty link is hidden everywhere on the site.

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

Search and filters appear on the Mods page once you have five mods. New games and categories appear in the filters by themselves. If two mods only differ in capital letters, such as `Car` and `car`, they share one filter.

**Optional.** Leave out what you don't need, and that part of the page disappears.

| Field | What it does |
|---|---|
| `updatedDate` | Date of the latest update |
| `gameVersion` | Game version it was made for, such as `"0.40"` |
| `fileSize` | Shown beside the download button, such as `"240 MB"` |
| `coverAlt` | Describes the cover for people who can't see it |
| `coverImageMobile` | Separate cover for phones |
| `focusPoint` | Which part of the cover to keep in view, such as `"70% 50%"` |
| `gallery` | List of images. A picture's `alt` text is also its caption in full screen |
| `model` | A `.glb` file that visitors can turn around in 3D. See [Add a 3D model](#add-a-3d-model) |
| `modelPoints` | Dots on the 3D car, each with a `label`, `text` and `spot` |
| `modelInside` | Adds an Inside button to the 3D viewer, such as `"0.36 1.02 -0.3"` |
| `photoTour` | Points on the cover that open a close-up, each with a `label`, `text`, `spot` such as `"40% 44%"` and `image`. Only shown without a 3D model |
| `variants` | Versions of the car, side by side, each with a `name`, a list of `points` and, if every version has one, an `image` |
| `controls` | Keys, each with a `key` such as `"Alt+D"` and an `action` |
| `specs` | List of label and value pairs |
| `features` | List of short lines |
| `installSteps` | Replaces the standard install steps, which are only for BeamNG.drive. Add them for other games |
| `changelog` | List of versions with their changes |
| `videoUrl` | YouTube link. Nothing loads from YouTube until a visitor presses play |
| `extraLinks` | List of label and url pairs |
| `credits` | People whose work is included. Also shown on the About page |
| `featured` | `true` lets the home page slideshow start with it |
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

## Pictures for social media

Every published mod gets three pictures and a caption, made from its cover: [cobramods.com/share-kit](https://cobramods.com/share-kit/). There is one for Discord and YouTube, one for Instagram posts, and one for TikTok, Reels and stories. No menu links to that page, but anybody with the address can open it.

Visitors also find two **wallpapers** below each mod's gallery, for phones and computers. They are made from the cover as well.

## What's new and Coming next

**What's new** fills itself with every new mod. To list an update, give the mod its new version number, then add that version with a **date** under **Changelog**.

**Coming next** shows mods you are working on, on the home page and under What's new. Fill it in the admin panel under **Site**, **Coming next**. While the list is empty, visitors don't see the section.

## Download numbers

A mod's page can show how often it was downloaded. This only works for files on GitHub Releases, because ModsFire doesn't share its numbers. Name the tags of one mod alike, such as `my-car-v7` and `my-car-v8`, and all its versions are added up. The number appears from 10 downloads on and is refreshed once a day.

## Arabic version

Every page also exists in Arabic under [cobramods.com/ar](https://cobramods.com/ar/). Visitors switch languages with the link in the menu.

**Hide it:** in the admin panel, open **Site**, **Settings**, turn off **Show the Arabic version** and save. It then becomes a hidden preview: no links lead to it and search engines don't list it.

**Change a translation:** all Arabic texts are in `src/translations/ar.json`, each next to its English text. Only change the Arabic part, after the colon.

**New texts:** when you add a mod or change an English text, that text shows in English on the Arabic pages until it has a translation. Nothing breaks. The build log on GitHub lists what is missing after `Not translated yet`.

## The weekly check

Every Wednesday, GitHub checks the live site by itself: the pages, the 3D models, the PDF and whether the Discord invite still works. If something is broken, the **Weekly site check** in the **Actions** tab fails and GitHub emails you. Open it to read what is wrong. It can't check downloads on ModsFire, because that site blocks automatic visitors.

You can run it at any time: open **Actions**, **Weekly site check** and click **Run workflow**. GitHub pauses weekly checks when nothing in the repository changes for 60 days. One click in the **Actions** tab turns them back on.

## Licenses

The 3D viewer is Google's `model-viewer`, under the Apache License 2.0.

The fonts are free under the SIL Open Font License: Hubot Sans and Mona Sans by GitHub, Hanken Grotesk by Alfredo Marco Pradil, Alexandria by Mohamed Gaber, and IBM Plex Sans Arabic by IBM. Headings use a trimmed copy of Hubot Sans to save data, with a plain "I" and "0" from Mona Sans. Both licenses are in `src/assets/fonts/`.

Cobra Mods is an unofficial fan project. It is not affiliated with any game developer or car manufacturer.
