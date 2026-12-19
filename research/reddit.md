# Reddit research: plant identifier app

Collected 17 December 2026. Covers 4 threads from the past 12 months and the 33 comments the API returned.

## Bottom line

**Plain plant identification looks like a weak product to charge for.** When people ask for an app, the usual answer is a free tool: 7 commenters recommended Google Lens or Google image search, and 4 recommended PlantNet.

**The clearest complaint is about care advice.** In the one thread about it, commenters did not trust an app to tell them how to look after a plant.

**This is a small sample.** The threads scored 0 to 2 points each, and pricing was barely discussed. Treat the gaps below as ideas to test.

## Threads analyzed

| Thread | Date | Score | Comments (read / listed) |
|---|---|---|---|
| [Plant identification app for free?](https://www.reddit.com/r/plants/comments/1rwfwvo/plant_identification_app_for_free/) (r/plants) | 17 Mar 2026 | 2 | 13 / 22 |
| [Plant identification app?](https://www.reddit.com/r/gardening/comments/1tkghsr/plant_identification_app/) (r/gardening) | 22 May 2026 | 1 | 12 / 18 |
| [How accurate is the PictureThis app when it comes to savage plant care?](https://www.reddit.com/r/SavageGarden/comments/1qfdc9x/how_accurate_is_the_picturethis_app_when_it_comes/) (r/SavageGarden) | 17 Jan 2026 | 0 | 7 / 8 |
| [Alternatives to PictureThis app for quick, on-the-go rough identification?](https://www.reddit.com/r/plants/comments/1snl502/alternatives_to_picturethis_app_for_quick_onthego/) (r/plants) | 17 Apr 2026 | 1 | 1 / 3 |

## Common complaints

**1. Care advice is not trusted.** This had the highest-scoring comments in the sample. The thread is about carnivorous plants, which need specialist care, so it may overstate the problem for ordinary houseplants.

> "Not accurate at all."
> — Gankcore, [17 points](https://www.reddit.com/r/SavageGarden/comments/1qfdc9x/comment/o03pg88/)

> "A lot of these apps for plant care are still in the realm of nonsense gadgets."
> — Bloorajah, [4 points](https://www.reddit.com/r/SavageGarden/comments/1qfdc9x/comment/o043l53/)

> "The only thing I use this app for is photo identification, works fairly often but I don't follow any care advice."
> — The-Eggulator, [1 point](https://www.reddit.com/r/SavageGarden/comments/1qfdc9x/comment/oelnf0s/)

One commenter disagreed in part, calling PictureThis ["one of the better apps for general garden plants"](https://www.reddit.com/r/SavageGarden/comments/1qfdc9x/comment/o04aud4/) (1 point).

**2. Apps break or become bloated.** Each of these comes from one person.

> "Any attempt to use it immediately launches a blank web container bearing an impassable '403: Forbidden' error."
> — percolated_aspie on PictureThis for iOS, [original post, 1 point](https://www.reddit.com/r/plants/comments/1snl502/alternatives_to_picturethis_app_for_quick_onthego/)

> "I can't get Lens standalone. And I don't want to put all that other baloney on my phone."
> — reduser876 on Google's AI features, [0 points](https://www.reddit.com/r/gardening/comments/1tkghsr/comment/on8fa0e/)

## Pricing concerns

The evidence is thin. People want free tools and dislike ads, but nobody in the comments mentioned a price, trial, subscription or cancellation.

> "Been using Plant net for years. No ads or other BS."
> — GrandElectronic9471, [2 points](https://www.reddit.com/r/plants/comments/1rwfwvo/comment/ob1g04e/)

> "Found a couple of non-free ones but didn't like them at all."
> — reduser876, [0 points](https://www.reddit.com/r/gardening/comments/1tkghsr/comment/on8dgfl/)

> "Annoying but it's fine for casual use"
> — Zherneb on ads in Leafsnap, [1 point](https://www.reddit.com/r/plants/comments/1rwfwvo/comment/ob41vvo/)

## Missing features

Nobody asked for these directly. They are inferred from the workarounds people described.

- **Local context after the ID.** One commenter pairs iNaturalist with the Missouri Botanical Garden site to decide "[what's worth keeping vs. pulling](https://www.reddit.com/r/gardening/comments/1tkghsr/comment/on8gonz/)" (3 points). Another pairs Google Lens with "[a website that lists wildflowers for my state](https://www.reddit.com/r/gardening/comments/1tkghsr/comment/on8y8vi/)" (1 point).
- **Several photos in one ID.** One person searches "[a few times with images from a couple different angles](https://www.reddit.com/r/plants/comments/1snl502/comment/ogn94to/)" (3 points) and reports 95+% accuracy with Google.

## Potential market gaps

| Idea | Why it might work | Evidence |
|---|---|---|
| Care advice that cites sources and says when it is unsure | Targets the strongest complaint | Moderate, from one niche thread |
| "Keep, pull or watch" guidance by region | Replaces the app-plus-website workaround | Weak, 2 comments |
| Fast, ad-free ID with no extra AI features | PlantNet is praised for this, but it is already free | Weak as a paid product |
| Garden history across seasons | Pitched by the developer of [Percy](https://www.reddit.com/r/plants/comments/1rwfwvo/comment/oi9zvuw/), a competitor, in two threads | None from users |

**Suggestion:** offer identification free, and test whether people would pay for trustworthy, local care guidance. Check App Store and Google Play reviews of PictureThis first, since pricing complaints are more likely to show up there.

## Method and limits

- **Calls:** 10 of 10 allowed, all to Monid's free Reddit endpoints, for $0 in total. The free limit was not reached and no paid endpoint was used.
- **Failed calls:** 3 of the 10 returned "not found". One was a search for "PictureThis app subscription". The other two were comment requests for [r/UKGardening](https://www.reddit.com/r/UKGardening/comments/1sn7cxx/whats_everyones_best_plant_identification_app/) (16 comments listed) and [r/nzgardening](https://www.reddit.com/r/nzgardening/comments/1qn7hwd/recommdations_for_a_plant_identification_app/) (13 listed), so those threads are not analyzed.
- **Partial threads:** the API returned 33 of the 51 comments listed on the four threads.
- **Promotion:** Percy's developer and an account named GardenHelpr posted about their own apps. Neither is counted as user opinion or in the recommendation totals.
- **Links and scores:** comment links were built from the comment IDs and not opened one by one. Scores are as of collection and will change.
