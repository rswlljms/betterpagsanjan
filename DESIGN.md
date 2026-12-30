---
name: BetterPagsanjan
description: An independent civic guide for Pagsanjan, Laguna.
colors:
  primary: "#0032a0"
  primary-deep: "#002473"
  gold: "#ffc72c"
  selection: "#ffdf83"
  tooltip-shadow: "rgba(34, 42, 53, 0.14)"
  picker-shadow: "rgb(20 39 80 / 14%)"
  navigation-shadow: "rgba(20, 39, 80, 0.16)"
  ink: "#101010"
  graphite: "#242424"
  muted: "#515f72"
  paper: "#f6f8fb"
  surface: "#ffffff"
  border: "#dce3ec"
  source: "#eff6fe"
typography:
  display:
    fontFamily: "Figtree, ui-sans-serif, system-ui, sans-serif"
    fontSize: "3.5rem"
    fontWeight: 600
    lineHeight: 1.09
    letterSpacing: "-0.035em"
  display-mobile:
    fontFamily: "Figtree, ui-sans-serif, system-ui, sans-serif"
    fontSize: "2.5rem"
    fontWeight: 600
    lineHeight: 1.09
  display-compact:
    fontFamily: "Figtree, ui-sans-serif, system-ui, sans-serif"
    fontSize: "2.125rem"
    fontWeight: 600
    lineHeight: 1.09
  title-mobile:
    fontFamily: "Figtree, ui-sans-serif, system-ui, sans-serif"
    fontSize: "1.65rem"
    fontWeight: 600
    lineHeight: 1.25
  body:
    fontFamily: "Inter, ui-sans-serif, system-ui, sans-serif"
    fontSize: "1rem"
    fontWeight: 400
    lineHeight: 1.625
  supporting:
    fontFamily: "Inter, ui-sans-serif, system-ui, sans-serif"
    fontSize: "14px"
    fontWeight: 400
    lineHeight: 1.625
  map-label:
    fontFamily: "Inter, ui-sans-serif, system-ui, sans-serif"
    fontSize: "13px"
    fontWeight: 600
    lineHeight: 1.3
  caption:
    fontFamily: "Inter, ui-sans-serif, system-ui, sans-serif"
    fontSize: "12px"
    fontWeight: 400
    lineHeight: 1.35
rounded:
  marker-image: "5px"
  pill: "9999px"
  control: "8px"
  card: "12px"
spacing:
  small: "8px"
  gutter: "16px"
  panel: "20px"
  section: "48px"
components:
  button-primary:
    backgroundColor: "{colors.primary}"
    textColor: "{colors.surface}"
    rounded: "{rounded.control}"
    padding: "12px 24px"
---

# BetterPagsanjan design system

## Overview

BetterPagsanjan is an independent civic guide for Pagsanjan, Laguna. Residents should be able to find a service, understand what to prepare, and reach its source on a small screen. The waterfall and sun mark, local photograph and barangay map establish the place. Search and emergency access take priority.

## Colors

Use the tokens in `app/globals.css`. Deep logo blue marks links and primary actions. Gold marks a small detail in the photo caption. Use ink for headings, graphite for body text and muted slate for supporting information on light surfaces. Use white panels on pale paper and a blue tint for source attribution.

Reserve emergency red for urgent actions and warnings. Pair green or amber with a verification label and icon. The map also uses distinct marker shapes and a text directory. Normal text and placeholders need at least 4.5:1 contrast. Large text and control boundaries need at least 3:1.

## Typography

Use self-hosted Figtree for headings and Inter for reading and controls (matching BetterGov.ph). The homepage heading scales from 34px to 56px. Interior page titles scale from about 26px to 36px. Section headings are 24–30px. Use 16px for inputs and primary prose, 14px for supporting text and at least 12px for metadata. Balance headings and aim for 65–75 characters per line of prose. Allow long addresses to wrap.

## Layout

The shared container is at most 1200px wide. Gutters progress from 16px to 24px and 32px. Put the homepage search before the photograph on mobile. At 768px the image sits beside the search. Keep photo attribution linked to the author, license and original file. Show desktop navigation from 1024px. Keep Search and Emergency outside the mobile menu.

## Elevation & Depth

Separate content with white space and thin borders. Reserve stronger shadows for menus, map controls and the open assistant. The desktop assistant launcher appears only when there is room outside the reading column. Narrow screens use the Ask page.

## Shapes

Use 8px corners on actions and 12px on cards and the photograph. Use compact pills for badges. Aim for 44px or larger tap targets and visible keyboard outlines. Account for the sticky header when linking to a section.

## Components

- **Civic notices** use a pale blue panel on white. Limit the text column to 70ch. In wide panels, place links and downloads in a column on the right with 44px minimum targets. On phones and in narrow columns, let actions wrap below the text in reading order.
- **Emergency** keeps call links stationary and available in the initial HTML. Show the source and date. Only verified records get call actions. Keep conflicts and pending information visibly separate.
- **Header menus** use a single disclosure button for each section. Put the overview link first, then show icon links in two columns for longer lists. Use compact accordion rows on phones. Escape closes the current level and returns focus to its trigger.
- **Filter dropdowns** use a native select with a filter or calendar icon. Keep the device picker on touch screens. On supporting desktop browsers, mark the selected option with a check and a blue tint.
- **Discovery** pairs a labeled search field with a result count and native filter. Preserve the query when clearing a restrictive filter. Offer a guided route for residents unsure of the service name.
- **Government directory** keeps verified call and email links visible when office details are closed. Open the matching office for links from search and reporting. Keep source conflicts visible beside the official’s name.
- **Barangays** pairs the searchable PSA directory with a labeled map. Keep all profiles accessible in the list. Use approximate OpenStreetMap boundaries for orientation and identify the census year alongside population figures. On profiles, highlight the current barangay in gold, underline its map label and link the other areas to their profiles.
- **Service guides** link directly to available sections and the responsible office. Show printable checklists only for verified requirements. Retain the service name, sources, date and independent status in print. On the plain-language service chooser, use divided task rows, keep answers in the page without storing them, show a verified at-a-glance summary before opening the guide, and fall back to direct links without JavaScript.
- **Ask** starts with a labeled field, a short privacy reminder and four common requests. Keep emergency help and All services separate. Use the same tasks as the service guide to clarify ambiguous requests. Show one answer at a time with Back and Clear chat. In the desktop widget, keep the input and emergency action visible while the answer scrolls. Put the responsible office, verification date and source before the expandable guide sections. Label pending and possible matches. Offer Gemini only on explicit request for an eligible guide. Show the data disclosure and language dropdown before the summary button. Keep the selected language when readers switch sections within the same guide. Urgent messages display verified contacts immediately, even while a summary is pending.
- **Announcements** share the same review date and stale-content notice across the homepage and directory.
- **Search results** receive keyboard focus when a reader uses the arrow keys. Escape returns to the search field. Show uncertainty beside the record title, outside any shortened description. Keep links accessible while interactive filters load.
- **Civic map** labels verification at the facility level. All current pin coordinates are approximate. Cite the pin separately when its source differs from the facility record.
- **Weather** shows the full observation date once the reading is at least an hour old. Show the unavailable state for unsupported weather codes or invalid observation times.
- **Explore Pagsanjan** pairs each highlight with its source and check date. Label secondary references clearly. Keep each photo credit under its original ID so links from the homepage reach the photographer, license and original file.

## Do's and Don'ts

Write plain-language instructions and identify the office responsible for transactions. Never imply municipal ownership or acceptance of a request. Preserve visible focus, keyboard use, reduced motion and a readable emergency page without JavaScript. Use loading indicators only where content is pending. Avoid rotating links, decorative animation and full-screen loading overlays.

## Ordinances and resolutions

Use short editorial titles in the index. Keep published titles searchable and show them in full on record pages. Link verified PDFs separately from record details.
