# Developer log

Landing page for Dany Cotulio, who makes food, drinks and desserts for parties.
Plain HTML, CSS and JavaScript. No framework, no build step, no backend.
The site is in Brazilian Portuguese. This log and the code comments are in English.

## Run it

Double-click `index.html`, or serve the folder:

    python3 -m http.server 8000

Use a server (or the real host) to test the form. formsubmit.co does not accept messages from a page opened as a file.

## Before it goes live

1. **`js/config.js`**: put in Dany's real email, phone and area.
2. **Confirm the form once.** Send a test message. formsubmit.co emails Dany a confirmation link, and messages start arriving after she clicks it.
3. **Replace every placeholder.** They have a dotted underline on the page and `class="fill"` in `index.html`. Type the real value, then remove the class.
4. **Replace the three stories.** They are invented examples. Use real events, then delete the "Histórias de exemplo" note.
5. **Have Dany read the 30 reasons and the service texts.** They are promises made in her name. Change any that are not true.
6. **Add real photos** in `upload.html` and tick "Esconder as fotos de exemplo no site".

The name "Dany Cotulio" was taken from the project folder name. If it is wrong, replace it in `index.html` and `upload.html`.

## History

**Version 1 (2026-12-18).** Followed the curated reference (saba jam) for the visuals and used Chef Debby only for the menu and the form. Rejected: the design did not work.

**Version 2 (2026-12-18).** Follows the Chef Debby layout, in the curated colours. The page and all styles were rewritten. The form sending, photo storage and upload code were kept from version 1.

**Version 2.1 (2026-12-18).** Everything visitors and Dany read is now in Brazilian Portuguese: both pages, error messages, the email from the form, sample captions and image descriptions. Also adapted for Brazil: "Pedir orçamento" as the main button, prices in R$, Pix, dates as dd/mm/yyyy in the email, and the phone format.

## What follows Chef Debby

| Chef Debby | This site |
|---|---|
| Thin bar with tagline, phone and black "Email us" block | Same |
| Illustrated logo centred on pale wood | Same, with a new logo: cake, pot and glass |
| Solid menu bar with 7 items and dropdowns | Same, one dropdown. It stays on screen while scrolling |
| Full-width photo slides with centred white serif text | Same, with a pause button |
| Garland, serif statement and button on wood | Same |
| Coloured services band, 4 columns, line icons, outlined buttons | Same. The buttons open the form with that service ticked |
| Half-width photos with an overlapping double-framed card and herbs | Used for "Conheça a Dany" and the three stories |
| Dark photo band with white text | Used for the results table |
| Grid of thick-framed menu tiles | Used for the 30 reasons, 6 tiles of 5 |
| Five-column square photo grid | Same, with filters, captions and a viewer |
| Wide photo, title, garland, framed form | Same, with a shorter form |
| Vertical "Book now" tab | Same |
| Mobile: compact header, stacked photo and card, bottom bar | Same |

Her logo, icons, texture, photos and text were not copied. They belong to her business. The logo, icons, garland, wood texture, rosemary and sage here were drawn for this project.

## Colours

From the curated palette: cream `#F5F1E8`, ink `#121212`, charcoal `#1C1617`, olive `#978D42`, tomato `#EA553C`, blue `#6089A1`.

- Where Chef Debby uses burgundy, olive takes the bands and menu, and tomato takes the buttons.
- Olive, tomato and blue frame the 30 reasons.
- Olive and tomato also have deeper shades for small text and the areas behind it, because the originals are too light to read against cream or white. All are variables at the top of `css/style.css`.

Fonts: Playfair Display and Wix Madefor Text, the same families Chef Debby uses. Both are open licence and hosted in `fonts/`.

## Where each request is on the page

| Request | Section |
|---|---|
| Presentation of the work and what she sells | Opening, "O que a Dany faz", "Conheça a Dany" |
| Concrete problems she solves | "Problemas de festa que a Dany já resolveu" |
| The action she took, with measurements | "O que a Dany fez" in each story |
| Tangible result with metrics | Three figures in each story, and "O que você ganha" |
| 30 reasons to trust her | "30 motivos para confiar na minha mãe" |
| Many photos and videos she can upload | "Um pouco da comida e das festas da Dany" and `upload.html` |
| Form that sends an email | "Fale com a Dany" |

## Files

| File | What it does |
|---|---|
| `index.html` | The landing page and all its text |
| `upload.html` | Dany's page for adding photos and videos. Not linked from the site, and marked `noindex` |
| `js/config.js` | Email, phone, area, and how the form sends |
| `js/main.js` | Menu, slides, gallery, photo viewer, booking form |
| `js/store.js` | Reads and saves photos. Used by both pages |
| `js/upload.js` | Upload page: resizing, list, ZIP download |
| `css/style.css`, `css/upload.css` | Styles |
| `media/gallery.js` | List of Dany's published photos. Written by `upload.html` |
| `media/samples.js`, `media/samples/` | Stand-in pictures |
| `media/uploads/` | Dany's published files end up here |
| `media/decor/` | Logo, wood, herbs, strawberry |

## Decisions

**Placeholders are zeros, not realistic numbers.** A made-up "98% happy clients" could go live by accident. `00%` with a dotted underline cannot be mistaken for a fact. For the same reason there are no invented client reviews or certification badges, which Chef Debby's site has. Add them when Dany has real ones.

**How the form sends email.** A page without a backend cannot send email alone, so there are two modes in `js/config.js`:
- `formsubmit` (default) sends in the background through formsubmit.co, a free third-party service. Guests' names, emails and notes pass through it.
- `mailto` opens the visitor's own email app with the message written. No third party, but the visitor has to press send.

If sending fails, the answers stay in the form and the visitor gets a button that opens the same message in their email app. While the email in the config is still `@example.com`, nothing is sent and the form says so. A hidden field stops simple spam bots.

**How uploads work.** Without a server, a browser cannot put files on a public website. So it takes two steps:
1. Dany adds pictures in `upload.html`. They are saved in that browser (IndexedDB), and the site shows them on that device only.
2. "Baixar para o site" creates `fotos-dany.zip`. Unzip it over the site folder and upload the folder to the host. Then everyone sees them.

She can also choose a fixed spot for a photo: the three slides at the top, her own portrait, the three stories, or the wide photo above the form.

Photos are shrunk to 1800 px and saved as JPG. Videos are kept as they are, with a warning above 40 MB. Clearing the browser data deletes pictures that were not downloaded yet.

If she will add pictures every week, replace step 2 with a hosted service.

## What was tested

In headless Chrome, with scripts:
- No sideways scrolling at 360, 390, 820 and 1440 px.
- Menu: dropdown, mobile menu. Slides: moving and pausing.
- Form: required fields, past dates, placeholder inbox, success and failure.
- Gallery: filters, video playback, next, sending a picture to the form.
- Upload: photos, a video, a text file and a broken image. Captions, fixed spots, removing.
- The ZIP: unzipped over a copy of the site and opened in a clean browser.
- `index.html` opened directly as a file.

Not tested:
- A real email. Success and failure used simulated replies, because there is no real address yet.
- Safari, Firefox and real phones.
- `mailto` mode in an actual email app.

## Sample pictures

None of these are Dany's food. Photos are from Unsplash (Unsplash License). Original: `https://images.unsplash.com/photo-<id>`

| File | Id |
|---|---|
| hero-food, ribs | 1544025162-d76694265947 |
| hero-drinks, cocktails | 1551024709-8f23befc6f87 |
| hero-desserts, berry-cake | 1535141192574-5d4897c12636 |
| banner, salad | 1540189549336-e6e99c3679fe |
| party, buffet | 1555244162-803834f70033 |
| portrait | 1528712306091-ed0763094c98 |
| platter | 1478145046317-39f10e56b5e9 |
| toast | 1519671482749-fd09be7ccebf |
| garden | 1519225421980-715cb0215aed |
| service-food | 1546069901-ba9599a7e63c |
| service-drinks | 1497534446932-c925b458314e |
| service-desserts | 1621303837174-89787a7d4729 |
| tarts | 1495147466023-ac5c588e2e94 |
| cream-jars | 1488477181946-6428a0291777 |
| raspberry-slice | 1565958011703-44f9829ba187 |
| chocolate-cake | 1578985545062-69928b1d9587 |
| salmon | 1467003909585-2f8a72700288 |
| beef | 1504674900247-0877df9cc836 |
| mint-lime | 1513558161293-cdaf765ed2fd |
| birthday-cake | 1464349095431-e9a21285b5f3 |
| blackberry | 1536935338788-846bb9981813 |
| long-table | 1511795409834-ef04bbd61622 |

- Strawberry: cut out of a CC0 photo, https://www.flickr.com/photos/27598017@N06/26204416658
- `clip-mixing.mp4` and `clip-fruit.mp4`: short silent cuts of USDA recordings on Wikimedia Commons, public domain ("20160708-AMS-LSC-9000-Farmers Market-Food Demo-Raspberry Salsa" and "Grape Spritzer Mocktail (20160909-AMS-LSC-9001)").
