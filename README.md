# Valerie Leuba · East Bay real estate

[Choose a demo](https://zackees.github.io/valerieleuba.com/). [Demo one](https://zackees.github.io/valerieleuba.com/demo1/) preserves the original landscape artwork. [Demo two](https://zackees.github.io/valerieleuba.com/demo2/) uses more loosely painted landscapes. [Demo three](https://zackees.github.io/valerieleuba.com/demo3/) follows the changing light at a Berkeley Hills home. [Demo four](https://zackees.github.io/valerieleuba.com/demo4/) leads an illustrated tour from Alameda to Lafayette. All four include a simulated CRM.

## Explore Demo three

1. Choose **Morning**. The gulls glide for three seconds before flapping. At six seconds, a hummingbird approaches the yellow flowers. **Sunset** brings a faster flock and a soft amber glow to the pollen at 30% of daylight opacity. **Dusk** fades out both birds and pollen. Visitors who prefer reduced motion start with the scene paused.
2. Choose **Buy a home** to reach the inline search. Filter by location, price, bedrooms and bathrooms. **Save my search** carries those filters into a buyer inquiry.
3. Choose **Message me now** beside Valerie’s profile. The online indicator and connection are simulated. Type a question while connecting. After ten seconds a scripted assistant offers help. Choose **Use sample details**, **Save contact** and **View lead in CRM** to see the conversation in the demo inbox.
4. Browse the 12 fictional homes. After the fourth home, the chat bubble becomes a **Chat with me** tab along the right edge. On narrow screens it docks at the bottom, clear of the photo previews. It reopens the same conversation. The sticky filters update the search above. Larger result sets repeat as you scroll. Turn off **Auto-load** to reach the footer.
5. Hover over a price or tap it to see a short description. Hover over the photo or focus the card to reveal four previews along the right edge. On touchscreens, the previews are always visible. Pick one to swap it with the main photo. Use the up and down arrow keys to move between previews.
6. Choose **View details** to open the selected photo and browse all five views with the controls or left and right arrow keys. Choose **Send me more details** to attach a question to that home or **Request a tour** to share a showing preference.

The portrait in [the profile and chat](demo3/valerie.webp) comes from [Valerie Leuba’s public Realtor.com profile](https://www.realtor.com/realestateagents/5b466856ccbf080014bb1e9b) ([original photo](https://ap.rdcpix.com/e304652660f04a17e6d5537636f1ee81a-e2173968192rd-w260_h260.webp)). See [artwork notes](ARTWORK.md) for the generated home images.

## Try the guided chat in Demo four

1. On Demo four, pick a map pin, open the sample home, tap its heart and enter a note. Close the property.
2. Choose **Chat with me now**. Pick an interest, use the sample details and select **Start chat**. The demo inbox captures the first name, email, interest, active map stop and any included favorites immediately.
3. Use **View lead in CRM** to see the lead before answering another question. Close the inbox and reopen chat to continue. Each answer updates the same lead. **New chat** starts a separate inquiry.

## Walk through a lead in Demo one or two

1. Tap the heart on a featured home. Choose **Buy a home** and **Use sample details**. Change the county or price to see how many of the six sample homes match.
2. Choose **Save my search** and then **View lead in CRM**. Check the source, assignment, budget, saved home and follow-up task. Mark the task complete.
3. Close the dialog and try **Sell a home**. Use sample details and request a valuation. Compare the new lead’s task and address with the previous buyer inquiry.
4. Open a home to request a tour, or choose **Talk to Valerie** for a general inquiry. Reopen **Sierra CRM demo** in the footer to switch between inquiries.

The inbox is an original simulation. Properties, prices and example leads are fictional. Use fictional details only. All demos run locally in the browser. Demos one and two clear on refresh. Demos three and four use separate inboxes in session storage for the current tab, with an in-memory fallback. Use **Clear demo leads** in the inbox to reset one. Favorites and draft notes clear on refresh. The chat uses scripted prompts. Sending leads to Valerie requires connecting a live service.

## Run and publish

Serve the repository with `python -m http.server 8000 --bind 127.0.0.1` and open [localhost](http://127.0.0.1:8000/). The site uses plain HTML, CSS and JavaScript. GitHub Pages serves the root of `main` without a build step or custom domain.

Check `node --check site.js`, then exercise the walkthrough on a phone and desktop. Verify that Escape closes dialogs, the landscape controls wrap around, and that submitting an inquiry generates no network request.

## Connecting a live site

- Confirm Valerie’s plan and [Sierra Interactive API access](https://help.sierrainteractive.com/helpcenter/api-access-and-key-setup-for-custom-third-party-integrations). Route submissions through a server endpoint that validates input, limits abuse and keeps the key private. The prototype blocks connections and form posts in its content security policy. Scope any change to the approved endpoint.
- Connect `addLead` and subsequent chat updates to the approved handoff. Configure the [lead source and routing rules](https://help.sierrainteractive.com/helpcenter/sierra-interactive-third-party-integrations-guide), handle retries and duplicate contacts, and test buyer and seller assignments. Show confirmation only after success. Keep actual lead records inside the authenticated CRM.
- Verify the broker’s [local MLS membership](https://ccartoday.com/norcal-mls-alliance-map/) and [IDX permissions](https://help.sierrainteractive.com/helpcenter/understanding-how-mls-feed-and-idx-data-power-your-website) for the chosen display solution before replacing the samples. Confirm required disclosures, consent language, contact details and bio with Valerie before launch.

## Credits

- [California DRE record](https://www2.dre.ca.gov/publicasp/pplinfo.asp?License_id=01352071) and [public agent profile](https://www.realtor.com/realestateagents/5b466856ccbf080014bb1e9b) for professional background.
- East Bay Regional Park District guides for [Tilden](https://www.ebparks.org/parks/tilden), the [Lafayette–Moraga Trail](https://www.ebparks.org/trails/interpark/lafayette-moraga) and [Crown Beach](https://www.ebparks.org/parks/crown-beach).
- [Original generated illustrations and sample home images](ARTWORK.md). The landscapes are artistic interpretations.
- [Bird animation and rendering notes](ARTWORK.md#demo-three-bird-flight). The hummingbird adapts a [vinish.dev model](https://vinish.dev/free-3d-models/) under [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/) using [wing measurements from Hightower et al.](https://zenodo.org/records/4586751).
- Newsreader and DM Sans from Google Fonts, hosted locally with their [SIL Open Font Licenses](assets/fonts/).
