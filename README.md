# Valerie Leuba · East Bay real estate

[Choose a demo](https://zackees.github.io/valerieleuba.com/). [Demo one](https://zackees.github.io/valerieleuba.com/demo1/) preserves the original landscape artwork. [Demo two](https://zackees.github.io/valerieleuba.com/demo2/) uses more loosely painted landscapes. Both include the same simulated CRM.

## Walk through a lead

1. Tap the heart on a featured home. Choose **Buy a home** and **Use sample details**. Change the county or price to see how many of the six sample homes match.
2. Choose **Save my search** and then **View lead in CRM**. Check the source, assignment, budget, saved home and follow-up task. Mark the task complete.
3. Close the dialog and try **Sell a home**. Use sample details and request a valuation. Compare the new lead’s task and address with the previous buyer inquiry.
4. Open a home to request a tour, or choose **Talk to Valerie** for a general inquiry. Reopen **Sierra CRM demo** in the footer to switch between inquiries.

The inbox is an original simulation. Properties, prices and example leads are fictional. Each submission creates a separate inquiry in page memory. No data goes to Sierra, an MLS, email or storage. Refresh to clear all state. Use fictional details only.

## Run and publish

Serve the repository with `python -m http.server 8000 --bind 127.0.0.1` and open [localhost](http://127.0.0.1:8000/). The site uses plain HTML, CSS and JavaScript. GitHub Pages serves the root of `main` without a build step or custom domain.

Check `node --check site.js`, then exercise the walkthrough on a phone and desktop. Verify that Escape closes dialogs, the landscape controls wrap around, and that submitting an inquiry generates no network request.

## Connecting a live site

- Confirm Valerie’s plan and [Sierra Interactive API access](https://help.sierrainteractive.com/helpcenter/api-access-and-key-setup-for-custom-third-party-integrations). Route submissions through a server endpoint that validates input, limits abuse and keeps the key private. The prototype blocks connections and form posts in its content security policy. Scope any change to the approved endpoint.
- Replace the in-memory boundary in `recordInquiry` with the approved handoff. Configure the [lead source and routing rules](https://help.sierrainteractive.com/helpcenter/sierra-interactive-third-party-integrations-guide), handle retries and duplicate contacts, and test buyer and seller assignments. Show confirmation only after success. Keep actual lead records inside the authenticated CRM.
- Verify the broker’s [local MLS membership](https://ccartoday.com/norcal-mls-alliance-map/) and [IDX permissions](https://help.sierrainteractive.com/helpcenter/understanding-how-mls-feed-and-idx-data-power-your-website) for the chosen display solution before replacing the samples. Confirm required disclosures, consent language, contact details and bio with Valerie before launch.

## Credits

- [California DRE record](https://www2.dre.ca.gov/publicasp/pplinfo.asp?License_id=01352071) and [public agent profile](https://www.realtor.com/realestateagents/5b466856ccbf080014bb1e9b) for professional background.
- East Bay Regional Park District guides for [Tilden](https://www.ebparks.org/parks/tilden), the [Lafayette–Moraga Trail](https://www.ebparks.org/trails/interpark/lafayette-moraga) and [Crown Beach](https://www.ebparks.org/parks/crown-beach).
- [Original generated illustrations and sample home images](ARTWORK.md). The landscapes are artistic interpretations.
- Newsreader and DM Sans from Google Fonts, hosted locally with their [SIL Open Font Licenses](assets/fonts/).
