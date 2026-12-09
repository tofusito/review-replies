# Google Review Replies (demo)

A static, browser-only demo that turns a Google review into **3 draft replies** for a small business to review, edit and publish. It uses fixed templates and simple keyword rules. There is **no server, no external dependency and no AI**.

**Live demo:** [https://tofusito.github.io/review-replies/](https://tofusito.github.io/review-replies/) (Spanish by default; use [?lang=en](https://tofusito.github.io/review-replies/?lang=en) for English).

Built by Manu · tofusito.

## Flow

```mermaid
flowchart LR
  A[Google review] --> B[Business pastes it into the demo]
  B --> C{Stars and tone}
  C -->|4-5| D[Thank-you drafts]
  C -->|1-2| E[Calm drafts + review warning]
  D --> F[Review, copy and publish]
  E --> F
```

## What it does

- Takes the review text, the customer's name (optional), the star rating (1-5), the type of business (restaurant, clinic, workshop, hair salon, shop, accommodation), the tone (friendly = *tú*, formal = *usted* in Spanish) and the business name.
- Detects simple topics in the review by keyword, in Spanish and English: waiting time, price, service/staff, cleanliness, food, result/repair, booking. Detected topics are shown as tags and woven into the drafts.
- Picks the reply style from the stars:
  - **4-5 stars:** thanks, mentions the topics, invites the customer back (wording depends on the business type).
  - **3 stars:** thanks for the honest feedback, notes the topics, offers to talk.
  - **1-2 stars:** shows a visible **"Review before publishing"** warning. The drafts thank the reviewer, express regret that the experience wasn't what they expected, and invite a **private conversation**. They do not admit liability, do not argue and do not promise refunds or compensation.
- Gives each draft a **Copy** button (Clipboard API, with a fallback for older browsers or non-secure contexts).
- Includes **3 example reviews** behind "Try an example": a 5-star restaurant review, a 1-star restaurant review (wait, price, service) and a 3-star workshop review.
- **ES/EN button**, Spanish by default. The language is kept in the URL (`?lang=en`). If the review box holds an untouched example, switching language also switches the example text.
- Responsive layout for desktop and mobile. No web fonts, no analytics, no network calls.

## How to use it

Open `index.html` in a browser, or serve the folder locally:

```sh
cd review-replies
python3 -m http.server 8765
# open http://localhost:8765/
```

Then paste a review (or click an example), set the stars, business type and tone, and click **Generate drafts**. Copy the draft you like, add one specific detail from the review, and publish it yourself from your Google Business Profile.

## Files

| File | Purpose |
| --- | --- |
| `index.html` | Page structure |
| `styles.css` | Styles (responsive, no external assets) |
| `app.js` | Translations, templates, keyword rules, copy and language switch |

## Limits

- It does **not** read or post reviews on Google. It only drafts text.
- Keyword detection is simple and literal. It does not understand negation or sarcasm: a review saying "the price was fair" can still be tagged "price". The topics only shape the wording; the star rating decides the style.
- Templates cannot know what really happened. Every draft must be read and adjusted by a person, especially 1-2 star reviews.
- The drafts are not legal advice. They are written to avoid admitting liability, but the business owner is responsible for what gets published.
- Formal tone in Spanish is applied with word-replacement rules (*tú* → *usted*). Unusual sentences may need a manual tweak.
- The customer's name is used as typed; there is no gender handling.

## What a custom setup (200-300 €) could add

- **Google Business Profile connection:** pull new reviews automatically and post the approved reply from one place.
- **Approval workflow:** every draft waits for the owner; 1-2 star reviews always require manual approval, with an alert by email or chat when a negative review arrives.
- **Optional AI:** an AI model rewrites the draft in the business's own voice and quotes a specific detail from the review, with the template version as a fallback. The AI key would be the business's own.
- Saved tone guide and reply history per business, and several locations.
