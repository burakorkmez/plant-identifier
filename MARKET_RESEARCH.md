# Market research: should we build a plant identifier app?

17 December 2026. Based on the [Reddit](research/reddit.md), [TikTok](research/tiktok.md) and [YouTube](research/youtube.md) research. [dashboard.html](dashboard.html) shows the same data as charts.

## The short answer

**Don't build another generic plant identifier.** Free tools already do the basic job, and nearly every competitor makes the same promise.

**Test a narrower idea: "Keep or Pull", an app for people who have just taken over a yard they didn't plant.** They photograph what is growing, and the app tells them whether to keep it, pull it or watch it where they live, with a source for the answer.

**This is a promising idea, not proven demand.** The case against a generic app is well supported. The case for Keep or Pull rests on a handful of comments, so [test it first](#what-to-do-before-building).

## 1. Is another generic plant identifier app worth building?

**No, for four reasons:**

- **Free tools are the default answer.** In three Reddit threads where people asked for an app, 7 commenters recommended Google Lens or Google image search and 4 recommended PlantNet. No other app was recommended by more than one person, leaving out a competitor's developer.
- **The promise is worn out.** 45 of 53 TikTok captions mention identifying a plant from a photo, and 37 mention care or diagnosis.
- **New apps struggle to get noticed.** The 12 small newer apps we found had a median of 109 views per TikTok video.
- **The basic version is easy to copy.** Two TikTok demos showed plant-scanning apps built without code.

**The main counterpoint:** some people do pay. One YouTube commenter has paid for PictureThis for more than three years. We found no data on how many others do.

## 2. What are the strongest unmet customer needs?

Ranked by how much evidence supports each one. We did not test any apps, so "unmet" means people described a problem or a workaround. An app may already solve it.

| Need | Evidence | Strength |
|---|---|---|
| **1. An answer I can trust** | Hands-on accuracy tests are 8 of 32 YouTube videos but get 73% of views. One commenter said a wrong ID is [worse than no ID](https://www.youtube.com/watch?v=vB8IqWl6CJE&lc=Ugxe6dD9EP-jU3zd8Hp4AaABAg). The top Reddit comment on PictureThis's care accuracy was ["Not accurate at all"](https://www.reddit.com/r/SavageGarden/comments/1qfdc9x/comment/o03pg88/) (17 points). | Stronger: two platforms |
| **2. What to do next, where I live** | Two Reddit commenters pair an ID app with a regional website, one to decide [what's worth keeping vs. pulling](https://www.reddit.com/r/gardening/comments/1tkghsr/comment/on8gonz/). Two YouTube commenters raised location. | Moderate: two platforms, four people |
| **3. Better use of several photos** | One Reddit commenter searches [from several angles](https://www.reddit.com/r/plants/comments/1snl502/comment/ogn94to/). Two YouTube commenters brought up multiple photos, and one said iNaturalist already allows them. | Weak: three people, partly solved |
| **4. Care advice I can believe** | Strong distrust, but in one thread about carnivorous plants, which need specialist care. | Weak: one niche thread |

## 3. How can we differentiate?

**Answer a different question.** Other apps answer "What is this plant?" We would answer "Should I keep it or pull it?" None of the 53 TikTok captions we collected makes that promise.

| Approach | Will it set us apart? |
|---|---|
| Faster ID or more species | No. This is the standard pitch. |
| Showing a confidence level | Not alone. PlantThis and Rhozly already advertise it. |
| Reminders and plant collections | No. They are common extras. |
| Care and disease diagnosis | Risky. It is crowded, and it is where we found the most distrust. |
| **A local keep, pull or watch verdict with a source** | **Yes, as far as this sample shows.** |

**Closest competitors to check first:**

- [Mulch Ado](https://www.tiktok.com/@mulchadoapp/video/7718832023384640798) promises "no more mystery volunteers taking over the bed".
- [Rhozly](https://www.tiktok.com/@rhozlyapp/video/7716670339580824854) names every plant in a photo of a border.
- [Percy](https://www.reddit.com/r/gardening/comments/1tkghsr/comment/oo3el50/) has been pitched by its developer to someone learning a new property.

## 4. Who should our target audience be?

**People in their first year with a yard they didn't plant, starting in one US region.** They have many unknown plants at once, a reason to decide soon, and little local knowledge.

The evidence is thin. The person asking in the [r/gardening thread](https://www.reddit.com/r/gardening/comments/1tkghsr/plant_identification_app/) got keep-or-pull advice for their zone. Another commenter there used an ID app [after moving to a new zone](https://www.reddit.com/r/gardening/comments/1tkghsr/comment/on8ajet/). On YouTube, someone who moved to Georgia said each app gave [a different answer](https://www.youtube.com/watch?v=vB8IqWl6CJE&lc=Ugzyv85uie96TL-UPiJ4AaABAg) for a lawn grass.

| Audience we considered | Why not first |
|---|---|
| Houseplant owners | Most crowded group, and care advice is distrusted |
| Foragers | The most viewed YouTube video covers them, but a wrong answer could poison someone |
| Plant hobbyists and naturalists | iNaturalist serves them for free, and they value its community |
| Carnivorous plant growers | Small group that prefers books and forums to apps |

## 5. What are the 5 essential features?

| Feature | What it does | Why | Support |
|---|---|---|---|
| **1. Multi-photo ID with up to three matches** | Takes leaf, flower and whole-plant photos. Shows the likeliest matches and how sure it is. | A paying PictureThis user noticed it had [dropped from three results to one](https://www.youtube.com/watch?v=vB8IqWl6CJE&lc=UgyluLrbWqXdvXJHMG94AaABAg). | Moderate |
| **2. Local matching** | Uses the yard's location to favor plants that grow nearby. | One commenter values iNaturalist for showing [what is known to be nearby](https://www.youtube.com/watch?v=vB8IqWl6CJE&lc=UgywwqW-7Cr0isJF8sh4AaABAg). | Moderate |
| **3. Keep, pull or watch verdict** | Gives one clear recommendation, the reason, and a link to a regional source. | This is the core difference. | Weak: needs testing |
| **4. A "not sure" path** | Never forces an answer. Asks for a better photo, sets a date to look again, or prepares a post for a local expert or forum. | Wrong answers cost trust, and here they could cost someone a good plant. | Moderate |
| **5. Yard list** | Saves each plant with its verdict, so one walk becomes a to-do list. | One commenter suggests walking the property to build [a solid inventory in an afternoon](https://www.reddit.com/r/gardening/comments/1tkghsr/comment/on8gonz/). | Weak: needs testing |

**Leave out of version one:** watering reminders, disease diagnosis, AI chat, light meter and social feed. They add work in the areas where competitors already crowd together.

## Recommended concept: Keep or Pull

*Working title. We have not checked whether the name is available.*

> **Just moved in? Find out what's growing in your yard, and what to do about it.**

1. Walk the yard and photograph each plant.
2. See the likely matches and how sure the app is.
3. Get a keep, pull or watch verdict for your area, with the reason and source.
4. Finish with a list of what to do.

**Pricing to test:** free identification, with a one-time payment for the full yard report. A one-time price may suit a one-time job better than a subscription. This is a guess, because the research has almost no pricing data.

**Biggest risks:**

- **A wrong "pull" verdict** could destroy a good plant or put someone in contact with a harmful one.
- **The need may be short-lived.** People may stop using the app once the yard is sorted.
- **Regional plant data** may be hard to license or keep accurate. We have not researched this.

## Verified findings and assumptions

"Verified" means we can point to it in the data we collected. It does not mean it holds for the whole market.

| Verified in our data | Assumed, not yet tested |
|---|---|
| Google and PlantNet were the most recommended tools on Reddit (7 and 4 commenters) | Most people who need plant ID are happy with free tools |
| 45 of 53 TikTok captions mention ID from a photo | Buyers see these apps as interchangeable |
| Three app accounts hold 98% of the 82.1 million TikTok views, with low engagement | Those views are paid ads |
| Accuracy tests get 73% of YouTube views in our sample | People who watch accuracy tests will pay for a more accurate app |
| Two Reddit commenters pair an ID app with a regional website | New yard owners in general have this problem |
| None of the 53 TikTok captions promises a keep-or-pull verdict | No existing app does this |
| One commenter has paid for PictureThis for 3+ years | People will pay for a yard report |

## Limitations

- **Small sample of opinions.** We read 53 comments: 33 from four Reddit threads and 20 from one YouTube video. Some came from app developers promoting their own products.
- **Almost no pricing data.** Nobody mentioned a price, trial or cancellation, so we cannot size the market or set a price.
- **Views are not demand.** Older videos have had longer to collect views, and the biggest TikTok numbers may be paid.
- **Nothing was watched or tested.** Video findings come from titles, captions and snippets. We did not use any of the apps.
- **Our searches shaped the results.** Searches named PictureThis and PlantNet, and one covered only the past six months.
- **Missing sources.** We did not check app store reviews, search volume, downloads, revenue or run interviews. Two relevant Reddit threads returned no comments.
- **English-speaking bias.** Nearly all the comments and videos are in English.

## What to do before building

The targets below are suggested starting points, not industry benchmarks.

1. **Use the competitors.** Photograph 20 yard plants in PictureThis, PlantNet, iNaturalist, Google Lens, Mulch Ado and Rhozly. **Stop or rethink if** one already gives a good local keep-or-pull answer.
2. **Read app store reviews.** Go through at least 100 one- to three-star reviews of PictureThis and PlantNet for pricing and trust complaints.
3. **Interview 10 people** who moved into a home with a yard in the past year. **Continue if** at least 5 describe this problem before you mention it.
4. **Test two landing pages,** "Identify any plant" against "Keep or pull?", with a price shown. **Continue if** the second clearly wins on sign-ups.
5. **Check the data.** Find out which ID service and regional plant sources you could legally use, and what they cost.

If steps 1 and 3 pass, build only the five features above for one region.
