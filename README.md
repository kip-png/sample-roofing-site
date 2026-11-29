# Sample roofing site

A sample website for a made-up roofing company in Huntsville, Alabama. I built it to show what I would put in front of a roofer's customers, and what the office would see behind it.

Wexley Roofing does not exist. Nobody asked for this site, nothing on it is client work, and bookings made on it are not sent anywhere.

## Why I built it

In October 2026 I checked the homepages of 40 contractor websites around Huntsville. That study is in my repo [local-business-website-review](https://github.com/kip-png/local-business-website-review). Among the 10 roofers, 8 had no way to book online that I could see, and 3 showed no pricing or financing.

Most of those owners already have a working website. The gap is the step after a homeowner decides to call: booking, quoting and follow-up. This site is the other half of that study. It is what I would build for a roofer.

## What is on it

| Page | What it does |
| --- | --- |
| `index.html` | The home page. A homeowner books a free inspection in three steps: what's wrong, a day and arrival window, then address and contact. Then they get a confirmation. |
| `estimate.html` | Five questions about the house and the roof, and an honest price range for a new roof. It says plainly that the real number comes from the inspection, and it mentions payment plans. |
| `storm.html` | What to do the first day after a storm, how an insurance claim usually goes, and how to spot a storm chaser. |
| `services.html` | What the company does and the three roofing materials it installs. |
| `owner.html` | The owner view. It is a demonstration of what the office sees when that booking comes in. |

Every page carries a small notice at the top that says it is a sample site for a made-up company and that bookings are not sent anywhere. On phones there is a Call, Text and Book bar at the bottom of the screen.

## The owner view

This is the part I care most about. When you finish a booking, the confirmation links to the owner view, and your booking is there. Next to it are three drafts written from it:

1. **A confirmation text** to the homeowner. The owner ticks four checks (name, day and window, address, no promises) before the approve button works.
2. **A first draft of the quote.** Every line has a Checked box. The quote cannot be approved until every line is ticked, and changing any number unticks that line again. The draft also flags what it could not know, such as a roof size that came from the homeowner's own estimate. It compares its total to the range the homeowner saw online.
3. **A follow-up reminder** if the homeowner has not answered two days after the quote goes out.

There is also a short list of questions the drafts could not answer, like whether an insurance claim has been opened.

In a real setup an AI assistant would write those drafts. Here they come from plain templates in `assets/owner.js`, so the demo runs anywhere with no account and no internet. The point is the same either way: the AI drafts, the owner checks every number, and nothing goes out without a person approving it. On this site nothing goes out at all.

## What works and what is simulated

**Works in the browser:**

- The whole booking flow, with step-by-step checks, plain error messages, and keyboard use.
- Booked days skip Sundays, Saturdays are mornings only, and some windows show as full.
- Add to calendar downloads a real `.ics` file.
- The estimator updates as you answer, and it accepts a roof size in squares if you know it.
- The owner view reads your booking and your estimate, and the approve buttons stay locked until the checks are done.

**Simulated:**

- Nothing is sent. Bookings and estimates are kept in your browser's `localStorage` so the owner view can show them. The confirmation link also carries the booking in the page address, in case storage is blocked. "Clear this booking" removes it.
- Which time windows are "full" is made up and changes by date.
- All prices are round, made-up sample numbers. They are not real Huntsville prices, and the site says so wherever a number appears.
- The drafts in the owner view come from templates, not from an AI model.

## The company is made up

I picked the name Wexley Roofing and then searched the web for it on November 29, 2026: "Wexley Roofing" on its own and with Alabama, Huntsville, and Tennessee, Georgia or Mississippi, plus "Wexley Roof", "Wexley Roofing Co" and wexleyroofing.com. I found no roofing company by that name. The only near matches were a facilities company in Texas, a neighborhood name in Indiana and a backpack brand. That was a web search, not a check of state licensing records.

Everything else is made up too:

- The phone number, (256) 555-0142, is in the 555-01xx range set aside for fiction.
- There is no street address for the company. Sample bookings in the owner view use "Example Ridge Dr".
- There are no customer reviews, licence numbers, awards, certifications, or partner brands. The footer says where a real roofer's licence and insurance details would go.
- The towns in the service area are real places in and around Madison County.

## Run it

Open `index.html` in a browser. There is no build step, no server and no tracking, and the site makes no requests to other hosts. Every link is relative, so it also works from a GitHub Pages project address. If your browser is strict about local files, run a small local server from this folder:

```sh
python3 -m http.server 8000
```

## How I checked it

I drove it in headless Chrome at 390, 1440 and 1920 pixels wide. The script completed a booking end to end (partly by keyboard at 1440), tried empty and bad inputs, downloaded the calendar file, ran the estimator, opened the owner view, and approved all three drafts. It also checked for console errors, requests to other hosts, sideways scrolling, clipped text and the reduced-motion setting. I also searched the files for long dashes and for real business names.

## How I built it

I use AI agents for this kind of work. I set the brief, the honesty rules above and what the owner view had to prove. The agents wrote the pages, drew the artwork and ran the browser checks.

## Credits

- **Archivo** by the Archivo Project Authors (Omnibus-Type), SIL Open Font License 1.1. Subset to Latin characters. License: `assets/fonts/OFL-Archivo.txt`.
- **IBM Plex Mono** by IBM, SIL Open Font License 1.1. Converted to WOFF2 with no other changes. License: `assets/fonts/OFL-IBM-Plex-Mono.txt`.
- **Icons** from Tabler Icons by Paweł Kuna, MIT License: alert-triangle, arrow-left, arrow-right, calendar-event, camera, check, clipboard-check, clock, cloud-storm, download, droplet, home, ladder, map-pin, menu-2, message, phone, receipt, shield-check, umbrella. License: `assets/LICENSE-tabler-icons.txt`.
- **Images.** There are no photos on this site. The shingle texture (`assets/shingles.svg`), the roof cut-away drawing, the logo and the favicon were drawn as SVG for this site.

## Limits

- It is a front end only. A real version needs somewhere for bookings to go and a person watching it.
- The estimator is a teaching tool with sample numbers, not a pricing model.
- It is light mode only, and it has not been tested with a screen reader or in Safari or Firefox.
