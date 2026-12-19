# Development plan: plant identifier app

Written December 17, 2026. Based on [MARKET_RESEARCH.md](MARKET_RESEARCH.md). No application code exists yet.

## 1. What we're building

A mobile app for people in their first year with a yard they didn't plant. They photograph a plant, see up to three possible matches, learn whether any of them is listed as toxic, and keep a history on their phone.

The app's main promise is honesty. It shows how sure it is, says "not sure" when it isn't, and never calls a plant safe.

**Scope:** iOS and Android, US English, four screens, no accounts, no subscriptions, no ads.

### One decision for you

The market research recommended "Keep or Pull": identify the plant, then tell the owner to keep it, pull it or watch it. This plan follows your brief, which covers identification and toxicity instead.

- **The risk:** without the keep-or-pull answer, we are closer to the generic identifier the research advised against. The research also found almost no evidence that people are asking for toxicity information.
- **My recommendation:** build this MVP as planned, then add a keep/pull/watch line to the Results screen for one US region. It needs no new screen, but it does need regional data we're allowed to use.

The app name is still open. This plan doesn't depend on it.

## 2. MVP scope

| In | Out |
|---|---|
| 1 to 3 photos of one plant | Accounts, subscriptions, ads |
| Up to 3 possible matches with a confidence label | Plant care, watering reminders, disease diagnosis |
| Toxicity notes for people, dogs and cats, each with a source link | AI chat, social feed, light meter |
| "Not sure" and "no plant found" results | Cloud sync, sharing, search and filters |
| Scan history stored on the phone | Analytics, push notifications, location |
| Poison help phone numbers | Dark mode, tablet layouts, web app |

Choosing an existing photo is the one small extra. It gives people a way forward if they refuse camera access, and lets us test in the iOS simulator, which has no camera.

## 3. The four screens

```
Home          Scan          History
  └────────────┼──────────────┘
               ▼
           Results
```

Home, Scan and History use the system tab bar, including Liquid Glass on iOS 26. Results opens above the tabs and loads a saved scan by its ID. Back returns to the originating tab. Switching tabs preserves an unfinished scan. Adding photos from Results opens the scanner separately so it can update that scan without replacing the draft.

### Home (`/`)

- App title, one line explaining what it does, and a large **Scan a plant** button.
- The three most recent scans, with a link to the full history.
- **First use:** no recent scans, so show a short photo tip instead.

### Camera Scanner (`/scan`)

- Camera with a shutter button, a strip of up to three thumbnails, and an **Identify** button that works from the first photo. The controls sit above the tab bar.
- The hint changes with each photo: "Start with one leaf", "Add a flower or fruit if there is one", "Now the whole plant".
- Tap a thumbnail to remove it.

| State | What the user sees |
|---|---|
| Camera access refused | Why we need it, **Open settings**, and **Choose a photo** |
| Identifying | "Comparing your photos…" and **Cancel** |
| Offline or timed out | "We couldn't reach the server. Your photos are still here." and **Try again** |
| No plant found | "We couldn't find a plant in these photos." and tips for a better photo |
| Daily limit reached | "We've reached today's limit. Please try again tomorrow." |

### Results (`/results/[id]`)

From top to bottom:

1. The user's photos.
2. The confidence label and one sentence explaining it.
3. The matches: common name, scientific name and confidence label for each.
4. Toxicity notes for **every** match shown, not only the first.
5. The safety note, always visible, with poison help numbers.
6. **Add another photo** (which updates the same scan) and **Delete**.

When the app isn't sure, the heading is "We're not sure", the matches appear as "It could be one of these", and **Add another photo** becomes the main button.

### Scan History (`/history`)

- Newest first: photo, top match, confidence label and date. Tap to open Results.
- Delete asks for confirmation, then removes the entry and its photos.
- **Empty:** "Plants you scan will appear here." with a **Scan a plant** button.
- Works fully offline.

## 4. Uncertainty and safety rules

These rules apply to every screen and override design preferences.

1. Never use "safe", "harmless", "edible", "non-toxic" or "pet-friendly" as a verdict.
2. Never show the raw score as a percentage. Pl@ntNet doesn't document what its score means, so "87% accurate" would be a claim we can't support.
3. A missing toxicity record is a warning, not good news.
4. Toxicity text comes only from our reviewed table. AI never writes it.
5. Confidence about the plant's name and toxicity are shown separately. A strong match is not a safety statement.
6. Color never carries meaning alone. Every label has text and an icon.

### Wording

| Situation | Text |
|---|---|
| Strong match | "Likely match" · "Your photos closely match this plant. Check the details before relying on it." |
| Moderate match | "Possible match" · "This could be right, but similar plants are hard to tell apart." |
| Weak match | "We're not sure" · "Add a clear photo of a leaf, flower or fruit to narrow it down." |
| Listed as toxic | "Listed as toxic to dogs" · our summary, the source link and the date we checked it |
| Only the genus is listed | "Plants in this group are listed as toxic" |
| Not sure, and any match is toxic | "At least one possible match is toxic. Treat this plant as toxic until you know what it is." |
| No record | "We have no toxicity record for this plant. That doesn't mean it's safe." |
| Safety note | "A photo can't prove a plant is safe. Don't eat it, or let children or pets near it, because of this result." |

Rule 1 covers verdicts. The safety wording above may say "safe" only to deny it.

### Poison help

| Who | Number | Note shown in the app |
|---|---|---|
| People | Poison Help, 1-800-222-1222 | Free and confidential, 24/7. Call 911 if someone is unconscious or has trouble breathing. |
| Pets | ASPCA Animal Poison Control, 888-426-4435 | 24/7. A consultation fee may apply. |

Both are tap-to-call and stored in the app, so they can be read offline. They only suit US users, so other countries need their own numbers before launch there.

### Setting the confidence levels

We set the cut-offs from our own photos, not by guessing:

- Collect at least 60 photos of different plants whose names we already know, plus 10 photos without plants. Include toxic plants and their common look-alikes.
- Set "Likely match" high enough that none of our test photos gets a wrong one.
- If the top two matches score close together, never show "Likely match".
- Even 60 "likely" results in a row with no mistakes would still allow a true error rate of about 5%. That is why the label says "likely".

## 5. How identification works

```
Phone                          Our server                     Pl@ntNet
─────                          ──────────                     ────────
Resize, strip metadata
Send 1–3 JPEGs  ─────────────► Check the request
                               Add the secret key  ─────────► Identify
                               Validate the reply  ◄───────── Species + scores
                               Set confidence label
Save photos + result  ◄─────── Add toxicity records
Open Results
```

### Vision API: Pl@ntNet

I recommend [Pl@ntNet](https://my.plantnet.org/doc/api/identify) because it is built for plants and returns several scored species with standard plant IDs.

- **Cost:** the [free plan](https://my.plantnet.org/pricing) allows 500 identifications a day, including commercial use, and never bills us. The Pro plan is €1,000 a year for 200,000.
- **Privacy:** its [terms](https://my.plantnet.org/terms_of_use) say photos are held in memory only while they are identified.
- **Limits:** there is no accuracy guarantee, and using its name or logo as branding needs permission.

A general AI model isn't needed. It would add cost, and its stated confidence isn't a reliable measure.

### Endpoint: `POST /api/identify`

An Expo Router API route, hosted on EAS Hosting.

**Request:** multipart form with 1 to 3 JPEG files named `images`, resized to 1280 pixels on the shorter side at 90% quality, which matches Pl@ntNet's advice. Nothing else is sent: no name, location or device ID.

**Successful response:**

| Field | Contents |
|---|---|
| `confidence` | `likely`, `possible` or `unsure` for the whole scan |
| `matches[]` | Up to 3: common name, scientific name, genus, GBIF ID, score, confidence |
| `matches[].toxicity` | `people`, `dogs` and `cats`. Each is a record or `null`, where `null` means "no record" |
| `identifiedAt` | Date and time |

The score is returned so we can review results. The app doesn't show it.

**Errors:**

| Status | Code | Cause |
|---|---|---|
| 400 | `bad_request` | Wrong file type, or not 1 to 3 photos |
| 413 | `too_large` | Photos over our size limit |
| 422 | `no_plant` | Pl@ntNet found no plant (its 404) |
| 429 | `limit_reached` | Daily or per-user limit used up |
| 502 | `service_unavailable` | Pl@ntNet failed, timed out or sent an unexpected reply |

### Security and privacy

- The Pl@ntNet key is stored as a secret in EAS and read only on the server. It never uses the `EXPO_PUBLIC_` prefix, which would ship it inside the app.
- The server checks the method, number of photos, size and actual file contents, not just the stated file type.
- The server validates Pl@ntNet's reply before using it, and gives up after 20 seconds.
- The phone re-saves each photo before upload, which should remove location metadata. We test this rather than assume it.
- The server never stores or logs photos, and error messages never include the key or Pl@ntNet's raw reply.
- **Abuse:** without accounts, anyone who finds the endpoint can call it. On the free plan this could use up our 500 daily scans, but Pl@ntNet can't bill us. We still need to check the hosting plan's own limits. A private test can accept that. **A public release can't**, so a daily limit per IP address is required first (Phase 5).

## 6. Toxicity information

I found no free, ready-made dataset that we can clearly reuse. We'll write a small table ourselves, checked by a person.

| Source | How we can use it |
|---|---|
| [NC State Extension Plant Toolbox](https://plants.ces.ncsu.edu/plants/nerium-oleander/) | Main source. Covers severity, symptoms, poisonous parts, and problems for cats and dogs. I found no reuse license, so ask permission |
| [ASPCA plant lists](https://www.aspca.org/pet-care/animal-poison-control/toxic-and-non-toxic-plants) | Link only. Its [terms](https://www.aspca.org/about-us/legal-information) forbid copying and automated access without written permission, and its linking policy needs checking too |
| UC ANR Safe and Poisonous Garden Plants | Useful cross-check. I couldn't confirm its current address or reuse terms |
| [FDA Poisonous Plant Database](https://www.fda.gov/food/science-research-food/fda-poisonous-plant-database) | Don't use. It was retired in January 2022 |

**Each record holds:** the plant's GBIF ID and scientific name, whether it covers a species or a whole genus, who is affected (people, dogs, cats), severity, a short summary in our own words, the poisonous parts, the source name and link, and the date checked.

**Matching:** look up the species by GBIF ID, then by genus. If neither is found, return "no record". Never guess from a similar name.

**First version:** about 50 plants common in US yards, toxic ones first. These are candidates from general knowledge, not yet checked: oleander, foxglove, sago palm, azalea, lily, yew, castor bean, angel's trumpet, lantana, hydrangea, lily of the valley, daffodil, English ivy, wisteria and poison ivy.

**Review:** one person writes each record from the source page and a second person checks it against that page. Records are rechecked once a year.

**Plants a source lists as non-toxic:** in the MVP these also show "no record". It's less helpful, but the app then never hints that a plant is safe because of a photo.

## 7. Scan history on the phone

One SQLite table, plus a folder of photos for each scan.

| Column | Contents |
|---|---|
| `id` | Unique ID |
| `created_at` | Date of the scan |
| `photos` | List of photo file names |
| `result` | The full server response as JSON |

- **What gets saved:** only scans that return matches, including "not sure" ones.
- **Full result saved:** history works offline and shows what the user was told at the time, including the date.
- **File names only:** full paths can change when an iOS app updates, which would break old photos.
- **Save order:** copy the photos first, then add the row. If saving fails, show the result anyway with "We couldn't save this scan".
- **Delete order:** remove the row first, then the photos.
- History stays on the phone. Deleting the app deletes it, and History says so.

## 8. Design

The feel is a well-made field guide: warm paper, deep green, generous space and large plant photos. The user's photo is always the most colorful thing on the screen.

### Colors

| Name | Hex | Use | Contrast on cream |
|---|---|---|---|
| Cream | `#FAF5E9` | Background | |
| Paper | `#FFFDF7` | Cards | |
| Linen | `#EFE7D3` | Pressed and quiet areas | |
| Line | `#DDD3BB` | Dividers only | 1.4 |
| Ink | `#1E2A22` | Main text | 13.7 |
| Moss | `#5A6658` | Secondary text | 5.6 |
| Forest | `#1F4D36` | Buttons, links, icons | 8.9 |
| Pine | `#12331F` | Pressed buttons, camera screen | 12.7 |
| Amber | `#7A4E05` on `#F7E8C4` | Unsure, no record | 6.6 |
| Alert | `#9C2F1F` on `#F8E3DA` | Listed as toxic, delete | 6.8 |

Every text color passes the 4.5 accessibility minimum, including amber and alert on their own tints. **Green is never used for a toxicity message**, because people read green as safe.

### Typography

| Font | Use |
|---|---|
| Young Serif | Screen titles (34) and plant names (26) |
| Hanken Grotesk | Body (17), labels (15) and captions (13) |
| Hanken Grotesk Italic | Scientific names |

### Components

Five shared pieces are enough: button, scan row, confidence label, toxicity card and notice. Icons come from `expo-symbols`, which uses each platform's own icon set.

### Details

- Large photos with 20-point rounded corners and 20-point screen margins. Spacing follows a 4-point grid.
- Thin lines instead of heavy shadows, and no gradients.
- A light tap on the shutter and a gentle fade into Results, turned off when the phone is set to reduce motion.
- Buttons at least 48 points tall, text that grows with the phone's setting, and screen reader labels on every photo and icon.

## 9. Technology

Versions checked on npm on December 17, 2026. Install with `npx expo install` so they match the SDK.

| Part | Choice |
|---|---|
| Framework | Expo SDK 58, React Native 0.88, React 19.3, TypeScript in strict mode |
| Navigation and server | Expo Router 58 with API routes |
| Styling | NativeWind 4.2.7 with Tailwind CSS 3.4, plus the Reanimated and Safe Area packages it requires |
| Camera and photos | `expo-camera`, `expo-image-picker`, `expo-image-manipulator`, `expo-image` |
| Storage | `expo-sqlite`, `expo-file-system` |
| Look and feel | `expo-font`, `expo-symbols`, `expo-haptics`, two Google font packages |
| Checking data | `zod` 4, on the server |
| Tests | `jest-expo` |

No state library, data-fetching library or UI kit. Four screens and one request don't need them.

NativeWind 5 is still a release candidate, so we use version 4. Its documentation mentions SDK 57, and I found no confirmation that it works on SDK 58. Phase 0 tests this.

### Folder structure

```
src/
  app/
    _layout.tsx            fonts, database, navigation
    (tabs)/
      _layout.tsx          native tab bar
      index.tsx            Home
      scan.tsx             Camera Scanner
      history.tsx          Scan History
    scan/[id].tsx          reuse Camera Scanner to edit a saved scan
    results/[id].tsx       Results
    api/identify+api.ts    server endpoint
  components/              the five shared pieces
  server/
    plantnet.ts            calls Pl@ntNet and validates the reply
    confidence.ts          turns scores into labels
    toxicity.ts            reviewed table and lookup
  utils/
    photos.ts              resize, save, delete
    scans.ts               history database
  types.ts                 shared response type
  colors.json              one color list for Tailwind and icons
  global.css
```

Tests sit next to the file they cover. Nothing in `src/server` may be imported by a screen.

### Deployment

1. Set `web.output` to `server` in the app config.
2. Add the Pl@ntNet key with `eas env:create`.
3. Export only the API with `npx expo export --platform web --no-ssg`, then run `eas deploy --prod`.
4. Set that address as `origin` in the Expo Router plugin, so the installed app knows where to send requests.

## 10. Build phases

Each phase ends with something we can check. Don't start the next one until it passes.

### Phase 0: Test the risky parts

- [ ] Create a blank SDK 58 app with NativeWind 4.2.7 and run it on a real iPhone and a real Android phone.
- [ ] Deploy a test endpoint and send three full-size photos from both phones. Expo doesn't document an upload limit that I could find.
- [ ] See whether the endpoint can read the caller's IP address, which Phase 5 needs.
- [ ] Run the 60 + 10 photo test through Pl@ntNet and set the confidence levels.
- [ ] Ask NC State and ASPCA for permission to use their information.

**Done when:** styles work on both phones, uploads succeed, and we have written accuracy results.
**Stop and rethink if:** strong matches are often wrong, or toxic plants are regularly mistaken for other plants with high confidence.
**If NativeWind fails:** use SDK 57, then consider the NativeWind 5 release candidate.

### Phase 1: Foundation

- [ ] Set up the project, colors, fonts, navigation and the five shared components.

**Done when:** all four screens open on both platforms, match the design, and stay readable at the largest text size.

### Phase 2: Server

- [ ] Build the endpoint, Pl@ntNet call, confidence labels and toxicity lookup.
- [ ] Write and double-check the first 20 toxicity records.

**Done when:** tests cover every error in section 5, a species match, a genus match and no record. A search of the built app finds no API key.

### Phase 3: Scan and results

- [ ] Build the camera, photo strip, upload and all the states in section 3.
- [ ] Build Results with every wording case in section 4.
- [ ] Save each successful scan.

**Done when:** a real plant goes from photo to saved result on both phones, and cancelling or losing the connection never loses the photos while the screen is open.

### Phase 4: History and Home

- [ ] Build the list, delete, empty states and recent scans.

**Done when:** history opens in airplane mode, survives an app update, and deleting a scan leaves no photos behind.

### Phase 5: Ready for real users

- [ ] Add the daily limit per IP address. This needs a small hosted store, and the privacy policy must mention it.
- [ ] Confirm uploaded photos contain no location data.
- [ ] Finish and double-check about 50 toxicity records.
- [ ] Test with VoiceOver and TalkBack.
- [ ] Write the privacy policy, including that photos are sent to Pl@ntNet, and complete the store privacy forms.
- [ ] Watch five people from the target audience use it. Ask each one: "Is this plant safe for your dog?"

**Done when:** nobody in that test comes away believing the app said a plant is safe.

## 11. Tests

Automated tests cover the parts where a mistake could hurt someone:

- Confidence labels at and around each cut-off.
- Toxicity lookup: species, genus, no record, and one of several matches being toxic.
- Endpoint errors, including unexpected replies from Pl@ntNet.
- Every toxicity record has a source link, a check date and at least one affected group.
- History: save, load, delete and a failed save.

We check the camera, design and accessibility by hand on real phones.

## 12. Risks

| Risk | What we do |
|---|---|
| A toxic plant is identified as something else | Show toxicity for all matches, keep the safety note visible, set strict cut-offs |
| Users read "no record" as safe | Amber styling, direct wording, and the Phase 5 test |
| A toxicity record is wrong | Two-person check, source link, date shown. Fixes go live on the server without an app update, but saved scans keep the old text |
| We can't get permission to use a source | Keep summaries in our own words with links, and get legal advice before launch |
| Pl@ntNet's free limit isn't enough | Move to the Pro plan, or ask for a higher limit |
| The app is too similar to existing ones | Add keep/pull/watch to Results after the MVP |

## 13. Still unknown

- Whether NativeWind 4.2.7 works on SDK 58.
- How accurate Pl@ntNet is on ordinary yard photos, especially garden varieties.
- EAS Hosting's upload and free-plan request limits.
- Whether NC State and ASPCA will allow reuse, and UC ANR's current terms.
- Whether people want this. The research recommended trying competing apps, reading store reviews, 10 interviews and a landing page test before building. None of these has been done.

## Sources

- **Pl@ntNet:** [identify API](https://my.plantnet.org/doc/api/identify), [pricing](https://my.plantnet.org/pricing), [terms](https://my.plantnet.org/terms_of_use)
- **Toxicity:** [NC State example page](https://plants.ces.ncsu.edu/plants/nerium-oleander/), [ASPCA terms](https://www.aspca.org/about-us/legal-information), [FDA database notice](https://www.fda.gov/food/science-research-food/fda-poisonous-plant-database)
- **Poison help:** [HRSA Poison Help](https://poisonhelp.hrsa.gov/), [ASPCA Animal Poison Control](https://www.aspca.org/pet-care/aspca-poison-control)
- **Expo:** [API routes](https://docs.expo.dev/router/web/api-routes/), [EAS Hosting](https://docs.expo.dev/eas/hosting/introduction/), [camera](https://docs.expo.dev/versions/v58.0.0/sdk/camera/), [SQLite](https://docs.expo.dev/versions/v58.0.0/sdk/sqlite/), [file system](https://docs.expo.dev/versions/v58.0.0/sdk/filesystem/), [symbols](https://docs.expo.dev/versions/v58.0.0/sdk/symbols/)
- **NativeWind:** [installation](https://www.nativewind.dev/docs/getting-started/installation)
