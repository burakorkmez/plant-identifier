# Folia

Folia identifies one plant from one to three photos. Home, Scan and History use native tabs. Results shows the photos, up to three possible names and independent warnings for people, dogs and cats. It runs on Expo SDK 58 with Expo Router, TypeScript and NativeWind.

<p>
  <img src="design/screenshots/home.jpg" alt="Folia home" width="22%">
  <img src="design/screenshots/scan.jpg" alt="Choose a plant photo" width="22%">
  <img src="design/screenshots/results.jpg" alt="Possible matches and toxicity warnings" width="22%">
  <img src="design/screenshots/history.jpg" alt="Scan history" width="22%">
</p>

## Follow the Codesistency tutorial

1. Read the [Reddit](research/reddit.md), [TikTok](research/tiktok.md) and [YouTube](research/youtube.md) reports from the Monid research session. Open [dashboard.html](dashboard.html) locally to explore the results.
2. Compare the [market research](MARKET_RESEARCH.md) with the [development plan](PLAN.md). The research suggested a yard management app. The tutorial focuses on identification and toxicity warnings. The final implementation uses OpenAI for identification.
3. Explore the [Expo screens](src/app) and the [server-side identification route](src/app/api/identify+api.ts). If you follow the design prompt, supply your own reference image at `design/ui-design-ref.png`. The app runs without it.
4. Open [landing/index.html](landing/index.html) locally to see the HTML and CSS landing page. The store badges are part of the demo.

## Run on the iOS simulator

Use Node 24, Xcode, an installed iOS Simulator runtime and Expo Go for SDK 58.

```sh
git clone https://github.com/burakorkmez/plant-identifier.git
cd plant-identifier
nvm use
npm ci
cp -n .env.example .env.local
```

For real scans, set `OPENAI_API_KEY` in `.env.local` before starting Expo. The tutorial spelling `OPEN_AI_API_KEY` also works and takes precedence if both are set. Restart Metro after a change. Keep the key out of the public Expo configuration, source code and mobile build. Monid is used for the research step only. The app does not need a Monid key.

```sh
npm run ios
```

The app and the local API start together. Choose a photo in Scan, then tap **Identify**. The simulator uses the iOS Photos picker. To import a photo, drag it onto the simulator or use `xcrun simctl addmedia booted /path/to/plant.jpg`. A physical device uses its rear camera and also supports Photos.

The scripts bind Metro to localhost. For a physical device, use a trusted private network with `npx expo start --lan`. Anyone who can reach the development server could otherwise spend your API credits. Identification needs an internet connection and API billing. Opening saved results works offline once the app is loaded.

## Identification and privacy

- The scanner makes resized JPEG copies. Switching tabs keeps the unfinished scan. Tapping Identify posts the photos to the Expo API route at `/api/identify`. Cancel stops the client waiting and keeps the draft. Requests already sent can still incur charges.
- The server limits each JPEG to 3 MiB and validates its contents. It re-encodes only the pixels and sends all views together to the [OpenAI Responses API](https://developers.openai.com/api/docs/guides/images-vision) with `store: false`. It does not save image files or log the request body. Review [OpenAI data controls](https://developers.openai.com/api/docs/guides/your-data) for provider retention.
- The default model is `gpt-5.4-mini`. The server accepts an optional `OPENAI_MODEL` with image inputs, structured outputs and low reasoning effort. `DAILY_SCAN_LIMIT` defaults to 100 requests per UTC day in a running server instance. Setting it to zero disables requests. Restarts, development reloads and separate instances can reset the counter.
- Only the scientific names go to the [GBIF species API](https://techdocs.gbif.org/en/openapi/v1/species) and [NC State Extension Plant Toolbox](https://plants.ces.ncsu.edu/). Exact GBIF IDs are saved when available. Folia reads explicit flags on an exact species or genus page. A pet concern flag is not a toxicity diagnosis. A missing flag, an unavailable source or a changed page never results in a reassurance.
- Safety wording and US phone numbers for [Poison Help](https://poisonhelp.hrsa.gov/) and [ASPCA Animal Poison Control](https://www.aspca.org/pet-care/aspca-poison-control) are available offline. Never use a photo identification to decide what to eat or whether a plant is safe for people or animals.
- Successful matches, source dates and photo filenames are stored in local SQLite. Photo copies live in the app’s documents folder. Editing updates the same entry. Deleting it removes the local copies and leaves the original Photos library intact. The upgrade from version 1 keeps personal files for explicit re-identification and discards simulated answers.

## Checks

```sh
npm run typecheck
npm test
npx expo-doctor
npx expo export --platform ios --platform android --output-dir dist/native
npm run build:api -- --output-dir dist/api
```

The Node tests use generated in-memory images, temporary SQLite databases and isolated network responses. They spend no API credits. Run `maestro test .maestro/native-tabs.yaml` from Home with an empty draft in Expo Go. The optional `scan-flow.yaml` and `cancel.yaml` flows require one manually selected test plant photo in Scan. They send that photo to the real API. The scan flow removes its own result.

## Release work

This is a local development setup. The OpenAI integration replaces the Pl@ntNet proposal in PLAN.md. The source lookups are automated and have not had the planned independent two-person review. Confidence is deliberately limited to “Possible match” and “We’re not sure” until tested on known plants.

Before public distribution, host the [Expo API route](https://docs.expo.dev/router/web/api-routes/) behind shared rate limiting and abuse protection, configure the key in that server’s secret store, and set `EXPO_PUBLIC_API_URL` to the deployed HTTPS origin when building the mobile app. Only this public origin goes in the app. Confirm source reuse rights, complete the safety and privacy review, and test cameras, permissions, upload limits and accessibility on physical devices.
