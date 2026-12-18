# Age rating: App Store questionnaire and Google Play (IARC)

## Recommendation in short

| Store | Calculated from the answers below | Shown in the store | Why |
|---|---|---|---|
| App Store | **13+** (partial nudity on one card, frequent depictions of swords) | **18+** via *Override to Higher Age Rating* | The Terms (section 3.1 "Minimum Age") allow use only from 18; Apple: "If your app has a EULA with minimum age requirements that exceed the rating that Apple calculated, you must override to a rating that adheres to the requirements." The Gemini API terms also forbid apps "directed towards or likely to be accessed by individuals under the age of 18". |
| Google Play | IARC calculates it (expected around **Teen / PEGI 12 / USK 12 / IARC 12+**, see below) | IARC rating, plus **Target audience: 18 and over** | The IARC rating cannot be raised by the developer; the 18+ restriction is expressed through *Target audience and content*. |

**What drives the rating:** tarot is not gambling, there is no user-to-user communication and no user content visible to others. The factors are the **card artwork** (The Star: a nude woman, side view, breast visible; The Lovers: an embrace and kiss; The Devil: a horned demon with chained figures; Death: a skeleton rider; Ten of Swords: a woman pierced by ten swords with a little blood; the whole Swords suit shows swords), the **AI-generated text** of the personal interpretation, and the **18+ requirement** of the Terms.

## App Store Connect → App Information → Age Ratings

Apple's 2025 questionnaire (mandatory for submissions since 31 January 2026): global ratings 4+, 9+, 13+, 16+, 18+. Wording and grouping below follow Apple's [age ratings values and definitions](https://developer.apple.com/help/app-store-connect/reference/age-ratings); the screen may group them slightly differently.

### Step 1: In-app controls

| Item | Answer | Reasoning |
|---|---|---|
| Parental Controls | **No** | No parental tools in the app. |
| Age Assurance | **No** (judgement call) | Apple's examples are the Declared Age Range API, age estimation or ID checks. The app has only a self-declared "I am at least 18" checkbox at registration. Switch to **Yes** if you add the Declared Age Range API (see the TODO at the end). |

### Step 2: Capabilities

| Item | Answer | Reasoning |
|---|---|---|
| Unrestricted Web Access | **No** (judgement call) | Settings opens only our own pages (privacy, terms, legal notice, 4mytarot.com) in the in-app Safari view; there is no address bar and no general browsing. Someone could follow links from our website onwards; if you want zero doubt, open those links in Safari (`Linking.openURL`) instead of the in-app browser. |
| User-Generated Content | **No** | Notes, moods and questions are private to the user; nothing is distributed to other users. |
| Social Media | **No** | No feed, likes or shares. |
| Messaging and Chat | **No** | Users cannot contact each other. The AI interpretation is a one-off text about a reading, not a chat or a companion. |
| Shared Location | **No** | No location at all. |
| Advertising | **No** | No ads. |

### Step 3: Content descriptors

Frequency: None / Infrequent / Frequent (Yes/No where Apple asks so).

| Section → descriptor | Answer | Reasoning |
|---|---|---|
| Mature Themes → Profanity or Crude Humor | None | |
| Mature Themes → Horror/Fear Themes | **Infrequent** | Death (skeleton rider), The Devil, The Tower, Ten of Swords: symbolic but can evoke fear of death or the supernatural. Shown only when such a card is drawn. → 9+ |
| Mature Themes → Alcohol, Tobacco, or Drug Use or References | None | Cups in the artwork are symbolic; no consumption is shown or discussed. |
| Mature Themes → Dating and Relationships | **None / No** | Apple's definition covers connecting real people or a virtual companion engaging in sexual or romantic content. "Love" is only a reflection topic; the AI text is a one-off reading, not a persistent companion. |
| Medical or Wellness → Medical or Treatment Information | None | No diagnoses or treatment. The disclaimer says the cards are no substitute for medical or psychological advice; health-related questions get a notice to see a professional, self-harm questions a help message instead of an interpretation. |
| Medical or Wellness → Health or Wellness Topics | **None** (judgement call) | Apple: "self-care or lifestyle recommendations … calorie tracking, dieting advice, exercise". Card texts give reflection prompts, not lifestyle advice; journal moods are self-notes, not health tracking. If you want to be conservative, answer Infrequent (→ 9+); it does not change the final 18+. |
| Sexuality or Nudity → Mature or Suggestive Themes | **Infrequent** | Romantic imagery (The Lovers), the chained couple of The Devil, "shadow work" spread themes. → 9+ |
| Sexuality or Nudity → Sexual Content or Nudity | **Infrequent** | Apple: "brief or partial nudity … mild romantic intimacy". The Star card shows a nude woman (non-sexual, classic tarot motif); The Lovers kiss. → **13+** |
| Sexuality or Nudity → Graphic Sexual Content and Nudity | None | |
| Violence → Cartoon or Fantasy Violence | **Infrequent** | Static, symbolic illustrations: Ten of Swords (figure pierced by swords, a little blood), Three of Swords (pierced heart), The Tower (figures falling). No interactive violence. → 9+ |
| Violence → Realistic Violence | None (judgement call) | The scenes are allegorical, not "lifelike situations". If the reviewer sees Ten of Swords as realistic, Infrequent → 13+, which equals the calculated rating anyway. |
| Violence → Prolonged Graphic or Sadistic Realistic Violence | None | |
| Violence → Guns or Other Weapons | **Frequent** | Apple lists swords explicitly. 14 of 78 cards (the Swords suit) show swords, so a reading often contains one. → 13+ |
| Chance-Based Activities → Gambling | **No** | No betting or wagering of anything of value. |
| Chance-Based Activities → Simulated Gambling | None | Drawing tarot cards is not betting or wagering. |
| Chance-Based Activities → Contests | None | |
| Chance-Based Activities → Loot Boxes | **No** | The subscription unlocks fixed spreads; nothing randomized is sold. Random card draws are free and not purchasable items. |

### Step 4: Additional information and override

- **Calculated rating:** 13+.
- **Override to Higher Age Rating → 18+.** Required because Terms §3.1 set the minimum age at 18 (Apple: "you must override to a rating that adheres to the requirements"). **TODO(client):** confirm that the Terms at https://4mytarot.com/en/terms/ (and the other languages) apply to the app; if you ever lower the minimum age in the Terms, the override can go, but the Gemini API terms would then need a different AI setup.
- **Made for Kids:** No.
- **Age Suitability URL** (optional): leave empty or use https://4mytarot.com/en/terms/.

## Google Play Console → App content → Content rating (IARC)

The IARC questionnaire changes over time and Google does not publish the question list; the Play Console shows it after you pick a category. The answers below cover the topics it asks about. **TODO(client):** answer in the console with these facts, then copy the resulting ratings into this file.

**Category:** the non-game category that fits a tarot reflection app (e.g. *Entertainment* or *All other app types*, depending on the list shown). **Not** Game, **not** Social/Communication, **not** Reference/News/Educational.

| Topic | Answer | Detail to give if asked |
|---|---|---|
| Violence | **Yes, mild, non-interactive** | Static illustrated tarot cards (Ten of Swords, Three of Swords, The Tower); fantasy/symbolic, not realistic; small amount of blood on one card; no violence against identifiable real people; the user does not perform violence. |
| Blood / gore | Minimal (one card), no gore | |
| Fear / horror | **Yes, mild** | Death (skeleton), The Devil (demon): images that might frighten young children. |
| Sexuality / nudity | **Nudity: yes, non-sexual partial nudity in artwork** (The Star); **sexual content: no** | |
| Language / profanity | No | |
| Controlled substances (drugs, alcohol, tobacco) | No | |
| Crude humour | No | |
| Gambling: real money | No | |
| Gambling: simulated, or themes | No | Tarot card drawing is not gambling; no stakes, no prizes. |
| Users can interact or exchange content | **No** | No chat, no sharing between users. |
| Shares user's location with other users | No | |
| Digital purchases | **Yes** | Optional auto-renewing subscription via Google Play Billing. |
| Unrestricted internet access | No (same judgement as Apple) | |
| Promotes or sells age-restricted products | No | |

**Expected outcome (estimate, not guaranteed):** the non-sexual nudity and mild fantasy violence typically lead to **ESRB Teen**, **PEGI 12**, **USK 12**, **IARC Generic 12+**, ClassInd 12; possible descriptors "Partial Nudity", "Fantasy Violence", "Fear", plus the interactive element "In-App Purchases". IARC may also come out lower (Everyone 10+ / PEGI 7) if the nudity is classed as artistic. Either way:

- **Target audience and content → age groups: 18 and over only.** Not "appealing to children". This matches the Terms and the Gemini terms and keeps the app out of the Families policy.

## Judgement calls for the client

1. **18+ instead of the calculated 13+.** It narrows the audience (Screen Time and family-sharing restrictions hide the app from minors) but is required by your own Terms. Alternative: lower the minimum age in the Terms; not recommended because of the AI provider's 18+ rule and because the website already gates every reading at 18+.
2. **The app has no 18+ gate for signed-out use.** The website asks for 18+ before every reading; the app asks only at registration. **TODO(client/dev):** add a one-time "I am at least 18" confirmation to onboarding (the website's `ageGate` texts exist in all six languages), so the app matches the Terms and the store rating.
3. **US app store age laws.** Texas (SB 2420) is in effect after the Fifth Circuit stayed the injunction in May 2026; Utah and Louisiana have similar laws. They oblige developers to use the store's age signals (Apple's **Declared Age Range API**, Google Play's **Age Signals API**) for users in those states. **TODO(client):** check with counsel whether you distribute in the US; if so, adopt the APIs and answer *Age Assurance: Yes*. Sources: [Apple, update for apps distributed in Texas](https://developer.apple.com/news/?id=8jzbigf4), [FPF comparison of the laws](https://fpf.org/blog/comparing-enacted-app-store-accountability-acts/).
4. **Card artwork.** The nudity on The Star is the single factor pushing Apple to 13+. A clothed Star would drop the calculated rating (not the 18+ override). Also see the artwork notes in `screenshots.md` (some cards show garbled AI-generated titles).
5. **Horror/Fear and Health/Wellness**: answered as Infrequent and None; both are borderline and neither changes the final rating.

## Sources

- Apple, age ratings values and definitions: https://developer.apple.com/help/app-store-connect/reference/age-ratings
- Apple, set an app age rating (override, EULA rule): https://developer.apple.com/help/app-store-connect/manage-app-information/set-an-app-age-rating
- Apple, updated age ratings (news): https://developer.apple.com/news/?id=ks775ehf
- Google Play, content ratings: https://support.google.com/googleplay/android-developer/answer/9859655 and https://support.google.com/googleplay/android-developer/answer/188189
- Gemini API terms (18+): https://aistudio.google.com/docs/terms
- 4mytarot Terms §3.1 (`legal.terms.section3_1_text` in `src/core/i18n/translations/en.ts`): "The use of the platform is only permitted for persons who have reached the age of 18."
