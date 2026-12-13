# Valerie Leuba · East Bay real estate

[Visit the site](https://zackees.github.io/valerieleuba.com/). The homepage follows the changing light at a Berkeley Hills home. Visitors can browse fictional properties, save searches and try a simulated chat and Sierra Interactive inbox.

## Explore the site

1. Try the Morning, Sunset and Dusk controls. Visitors who prefer reduced motion start with the scene paused.
2. Choose **Buy a home** to reach the inline search. Filter by location, price, bedrooms and bathrooms. **Save my search** carries those filters into a buyer inquiry.
3. Choose **Message me now** beside Valerie’s profile. The online indicator and connection are simulated. Type a question while connecting. After ten seconds a scripted assistant offers help. Choose **Use sample details**, **Save contact** and **View lead in CRM** to see the conversation in the demo inbox.
4. Browse the 12 fictional homes. After the fourth home, the chat bubble becomes a **Chat with me** tab along the right edge. On narrow screens it docks at the bottom, clear of the photo previews. It reopens the same conversation. The sticky filters update the search above. Larger result sets repeat as you scroll. Turn off **Auto-load** to reach the footer.
5. Hover over a price to preview a short description. Click, tap or press Enter or Space on the price to keep the description visible. Activate it again to unpin it. Hover over the photo or focus the card to reveal four previews along the right edge. On touchscreens, the previews are always visible. Pick one to swap it with the main photo. Use the up and down arrow keys to move between previews.
6. Choose **View details** to open the selected photo and browse all five views with the controls or left and right arrow keys. Choose **Send me more details** to attach a question to that home or **Request a tour** to share a showing preference.

The portrait in [the profile and chat](assets/valerie.webp) comes from [Valerie Leuba’s public Realtor.com profile](https://www.realtor.com/realestateagents/5b466856ccbf080014bb1e9b) ([original photo](https://ap.rdcpix.com/e304652660f04a17e6d5537636f1ee81a-e2173968192rd-w260_h260.webp)). See [artwork notes](ARTWORK.md) for the generated home images.

## Try the lead inbox

1. Save a home with the heart button. Choose **Save my search**, use the sample details and submit the form.
2. Choose **View lead in CRM** to check the source, assignment, search criteria, saved home and follow-up task. Mark the task complete.
3. Close the dialog and try **Sell a home**. Use sample details and request a valuation. Compare the new lead’s task and address with the previous buyer inquiry.
4. Reopen **Sierra CRM demo** in the footer to switch between inquiries.

Properties, prices and example leads are fictional. Use fictional details only. The inbox uses session storage for the current tab, with an in-memory fallback. Choose **Clear demo leads** to reset it. Favorites clear on refresh. The chat uses scripted prompts. Sending leads to Valerie requires connecting a live service.

## Run and publish

Serve the repository with `python -m http.server 8000 --bind 127.0.0.1` and open [localhost](http://127.0.0.1:8000/). The site uses plain HTML, CSS and JavaScript. GitHub Pages serves the root of `main` without a build step or custom domain.

Run `node --check` on each JavaScript file, then exercise the walkthrough on a phone and desktop. Verify that Escape closes dialogs, the lighting controls cycle and submitting an inquiry generates no network request. The old `/demo3/` URL forwards to the homepage and preserves query parameters and section links.

## Connecting a live site

- Confirm Valerie’s plan and [Sierra Interactive API access](https://help.sierrainteractive.com/helpcenter/api-access-and-key-setup-for-custom-third-party-integrations). Route submissions through a server endpoint that validates input, limits abuse and keeps the key private. The prototype blocks connections and form posts in its content security policy. Scope any change to the approved endpoint.
- Connect `addLead` and subsequent chat updates to the approved handoff. Configure the [lead source and routing rules](https://help.sierrainteractive.com/helpcenter/sierra-interactive-third-party-integrations-guide), handle retries and duplicate contacts, and test buyer and seller assignments. Show confirmation only after success. Keep actual lead records inside the authenticated CRM.
- Verify the broker’s [local MLS membership](https://ccartoday.com/norcal-mls-alliance-map/) and [IDX permissions](https://help.sierrainteractive.com/helpcenter/understanding-how-mls-feed-and-idx-data-power-your-website) for the chosen display solution before replacing the samples. Confirm required disclosures, consent language, contact details and bio with Valerie before launch.

## Credits

- [California DRE record](https://www2.dre.ca.gov/publicasp/pplinfo.asp?License_id=01352071) and [public agent profile](https://www.realtor.com/realestateagents/5b466856ccbf080014bb1e9b) for professional background.
- [Home and gallery artwork](ARTWORK.md). The landscapes are artistic interpretations.
- Newsreader and DM Sans from Google Fonts, hosted locally with their [SIL Open Font Licenses](assets/fonts/).
