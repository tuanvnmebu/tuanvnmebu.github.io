---
name: Anh Tuan Le
description: Personal academic website of a computational-mechanics Ph.D. candidate, with a library of interactive course books.
colors:
  ink: "#14161a"
  slate-muted: "#4a4f5a"
  hairline: "#e2e5eb"
  button-edge: "#c9cfda"
  binghamton-night-navy: "#1b3a6b"
  navy-deep: "#142d55"
  navy-mist: "#eaf0f8"
  paper: "#f7f8fa"
  white: "#ffffff"
  night: "#0c1a33"
  night-veil: "#091226"
  lamplight-gold: "#ffd48a"
typography:
  display:
    fontFamily: "Source Serif 4, Georgia, Times New Roman, serif"
    fontSize: "clamp(3.25rem, 8vw, 5.5rem)"
    fontWeight: 600
    lineHeight: 1.02
    letterSpacing: "-0.025em"
  headline:
    fontFamily: "Source Serif 4, Georgia, Times New Roman, serif"
    fontSize: "clamp(2.5rem, 6vw, 3.5rem)"
    fontWeight: 600
    lineHeight: 1.1
    letterSpacing: "-0.015em"
  title:
    fontFamily: "Source Serif 4, Georgia, Times New Roman, serif"
    fontSize: "clamp(1.625rem, 4vw, 2rem)"
    fontWeight: 600
    lineHeight: 1.2
  card-title:
    fontFamily: "Source Serif 4, Georgia, Times New Roman, serif"
    fontSize: "1.5rem"
    fontWeight: 600
    lineHeight: 1.25
  brand:
    fontFamily: "Source Serif 4, Georgia, Times New Roman, serif"
    fontSize: "1.25rem"
    fontWeight: 600
  lead:
    fontFamily: "Source Serif 4, Georgia, Times New Roman, serif"
    fontSize: "1.375rem"
    fontWeight: 400
    lineHeight: 1.55
  body:
    fontFamily: "Source Serif 4, Georgia, Times New Roman, serif"
    fontSize: "1.1875rem"
    fontWeight: 400
    lineHeight: 1.6
  card-text:
    fontFamily: "Source Serif 4, Georgia, Times New Roman, serif"
    fontSize: "1.0625rem"
    fontWeight: 400
    lineHeight: 1.55
  label:
    fontFamily: "Source Sans 3, Segoe UI, system-ui, sans-serif"
    fontSize: "0.9375rem"
    fontWeight: 600
    letterSpacing: "0.01em"
  caption:
    fontFamily: "Source Sans 3, Segoe UI, system-ui, sans-serif"
    fontSize: "0.875rem"
    fontWeight: 400
rounded:
  focus: "4px"
  caption: "6px"
  button: "10px"
  card: "16px"
  sheet: "18px"
  pill: "999px"
spacing:
  xs: "0.5rem"
  sm: "0.75rem"
  md: "1.5rem"
  lg: "3rem"
  xl: "4rem"
  gutter: "1.5rem"
  container: "1080px"
components:
  pill-primary:
    backgroundColor: "{colors.white}"
    textColor: "{colors.binghamton-night-navy}"
    rounded: "{rounded.pill}"
    padding: "0 1.25rem"
    height: "44px"
  pill-ghost:
    backgroundColor: "rgba(9, 18, 38, 0.5)"
    textColor: "{colors.white}"
    rounded: "{rounded.pill}"
    padding: "0 1.25rem"
    height: "44px"
  button-primary:
    backgroundColor: "{colors.binghamton-night-navy}"
    textColor: "{colors.white}"
    rounded: "{rounded.button}"
    padding: "0 1.1rem"
    height: "44px"
  button-primary-hover:
    backgroundColor: "{colors.navy-deep}"
    textColor: "{colors.white}"
  button-secondary:
    backgroundColor: "{colors.white}"
    textColor: "{colors.ink}"
    rounded: "{rounded.button}"
    padding: "0 1.1rem"
    height: "44px"
  sheet:
    backgroundColor: "{colors.white}"
    textColor: "{colors.ink}"
    rounded: "{rounded.sheet}"
    padding: "2.5rem 3rem"
  course-card:
    backgroundColor: "{colors.white}"
    textColor: "{colors.ink}"
    rounded: "{rounded.card}"
    padding: "1.4rem 1.6rem 1.6rem"
  photo-caption:
    backgroundColor: "rgba(9, 18, 38, 0.72)"
    textColor: "{colors.white}"
    rounded: "{rounded.caption}"
    padding: "0.35rem 0.75rem"
  navbar:
    backgroundColor: "rgba(12, 26, 51, 0.94)"
    textColor: "{colors.white}"
    height: "64px"
---

# Design System: Anh Tuan Le

## Overview

**Creative North Star: "The Campus Window"**

The three site pages (Home, Research, Courses, plus the 404 page) are a window onto the Binghamton campus. An aerial photograph fills the viewport and stays fixed while the content moves over it: autumn behind the cover, then winter once the reader scrolls. On Home the winter photo gets one authored moment, the winter window: an empty band where the night veil lifts and the Bartle Library tower shows, captioned, before the veil returns for the course cards. Research uses the winter photo throughout; Courses moves from autumn to winter as it scrolls.

Everything read in detail sits on white paper: one sheet for interests and education, one sheet for the research projects, and one card per course book. Names, page titles, one-line intros and section headings sit directly on the photo in white, over a night veil that is darkest on the left where the text column is. The voice is academic and plain: a screen serif for reading, a quiet sans for interface labels, one navy accent, generous space, no decorative chips, badges or avatars.

The course books under `books/` are reading surfaces with their own white-page design and STIX Two type for their mathematics; this system covers only the site pages.

**Key Characteristics:**
- Fixed campus photos (autumn, then winter) under a left-weighted night veil; one winter window on Home where the veil lifts.
- White type on the photo only for names, titles, one-line intros and headings; white sheets and cards for anything read in detail.
- Source Serif 4 for reading and headings, Source Sans 3 for interface labels, both self-hosted.
- One accent on white (Binghamton Night Navy); Lamplight Gold only for links and focus rings on the photo.

## Colors

A restrained palette: near-black ink on white paper, one navy accent, a night navy for the bars and the veil, and a warm gold kept for the photo.

### Primary
- **Binghamton Night Navy** (#1b3a6b): primary buttons, links and focus rings on white, the strong cover pill's text. **Navy Deep** (#142d55) is its hover.

### Secondary
- **Lamplight Gold** (#ffd48a): links on the photo (tagline, intros, "All courses →", 404 links), the active-page underline in the navbar, focus rings on dark surfaces, and text selection.

### Neutral
- **Ink** (#14161a): headings and body text on white.
- **Slate Muted** (#4a4f5a): descriptions, metadata, secondary lines.
- **Hairline** (#e2e5eb): dividers inside sheets and lists; **Button Edge** (#c9cfda) outlines the secondary button.
- **Navy Mist** (#eaf0f8): hover fill of the strong cover pill.
- **Paper** (#f7f8fa): the frame behind each course-map crop.
- **Night** (#0c1a33): navbar and footer bands (94% opaque), the page colour before the photos load.
- **Night Veil** (#091226): the overlay above both photos, 82% at the left edge to 46% at the right (68% flat on phones), lifting to 30% of that inside the winter window.

### Named Rules
**The One Accent Rule.** On white, navy is the only accent; gold appears only on the photo and on dark bars.

**The Veil Rule.** Body text never sits on a photo without the veil; every text-on-photo pair measures at least 4.5:1 against the brightest 5% of pixels behind it (3:1 for headings).

## Typography

**Display and body font:** Source Serif 4 (with Georgia, Times New Roman, serif), self-hosted variable font with optical sizes.
**Label font:** Source Sans 3 (with Segoe UI, system-ui, sans-serif), self-hosted variable font.

**Character:** a contemporary screen serif that reads as scholarly without the dated low x-height of Times, paired with its sans companion for navigation, buttons, metadata and captions, so reading text and interface text never compete.

### Hierarchy
- **Display** (600, clamp(3.25rem, 8vw, 5.5rem), 1.02, −0.025em): the name on the Home cover only.
- **Headline** (600, clamp(2.5rem, 6vw, 3.5rem), 1.1): page titles on Research, Courses and 404.
- **Title** (600, clamp(1.625rem, 4vw, 2rem)): section headings (Research interests, Education, Selected courses, the four course groups).
- **Card title** (600, 1.5rem, 1.25): course-card and research-project titles.
- **Lead** (400, 1.375rem, 1.55): the cover tagline and page subtitles, capped near 36–40em.
- **Body** (400, 1.1875rem, 1.6): running text; **Card text** (400, 1.0625rem) for card descriptions.
- **Label** (Source Sans 3, 600, 0.9375rem, +0.01em): navbar, buttons, pills, metadata, "Current projects →".
- **Caption** (Source Sans 3, 400, 0.875rem): the winter-window caption.

Sizes are in rem against the reader's browser setting (Quarto's fixed 17px root is reset to 100%).

### Named Rules
**The Two Voices Rule.** Serif for anything read; sans for anything clicked or scanned as metadata. No third family.

**The No Eyebrow Rule.** Nothing sits above a heading as a label; the heading carries its own weight.

## Layout

One centred column of 1080px with a 1.5rem gutter (1rem on phones); the navbar and footer contents align to the same column. Home: a full-height cover (100svh minus the 64px navbar), the facts sheet (two columns: Research interests | Education), the winter window (70vh, 56vh on phones), then Selected courses (two cards). Research: title and one-line intro on the photo, then one sheet with the four projects in a 2 × 2 grid divided by hairlines and a Methods and tools list. Courses: title and subtitle on the photo, then four groups (Solid mechanics; Fluids, heat and coupling; Numerical methods and computing; Molecular and soft matter), each a two-up grid of cards with a 440px minimum column.

Rhythm: 0.5–0.75rem inside groups, 1.5rem between related items, 3rem between columns, 4rem between blocks. Below 760px everything is one column.

## Elevation & Depth

Paper over glass: the photo is the ground, the veil the glass, and white sheets and cards float above it with one soft ambient shadow and no border. The navbar and footer are solid night bands, not glass; there is no blur anywhere.

### Shadow Vocabulary
- **Card** (`box-shadow: 0 14px 34px rgba(0, 0, 0, .22)`): sheets and course cards. Cards do not lift on hover; only the title link and buttons respond.

### Named Rules
**The Edge-or-Shadow Rule.** A surface gets a hairline border or a shadow, never both.

## Shapes

Softly rounded: 4px focus rings, 6px caption plate, 10px buttons, 16px cards, 18px sheets, fully round cover pills and scroll cue. No side stripes, no gradients on surfaces.

## Components

### Buttons
- **Cover pills** (44px tall): white pill with navy text for the main action (Research); dark translucent pills with a white edge for Courses and email.
- **Card buttons** (44px tall, 10px radius): navy "Read online →" and a white "PDF" with a light edge; each carries the book title for screen readers.
- **Focus:** 2px gold ring on dark surfaces, 2px navy ring on white, 3px offset.

### Cards / Containers
- **Sheet:** white, 18px radius, card shadow, 2.5rem × 3rem padding (1.75rem × 1.4rem on phones).
- **Course card:** a 170px crop of the book's overview map on a Paper frame (decorative, not a link), then title link, a metadata line ("12 chapters · In progress" in Source Sans 3, status in italic), the description, and the two buttons.

### Navigation
- Solid night bar, white serif brand left, Source Sans links right (Research · Courses · Email · GitHub, each with text); the current page is underlined in gold. Always pinned. On phones it collapses to an opaque night menu.

### Winter Window (signature)
An empty 70vh band on Home between the facts sheet and Selected courses. While it fills the middle of the screen and nothing below has arrived, the veil lifts to show the Bartle Library tower; a small caption plate names it. The veil returns quickly before the next heading reaches the screen.

## Do's and Don'ts

### Do:
- **Do** keep text on the photo short and white, with links in Lamplight Gold; put anything longer on a white sheet or card.
- **Do** measure every new text-on-photo pair against both photos before shipping (4.5:1 body, 3:1 headings).
- **Do** keep one primary navy action per card.
- **Do** honour `prefers-reduced-motion`: no cross-fade or veil transition, no cue nudge, no rise-in.
- **Do** regenerate course-card crops and chapter counts with `python3 tools/make_course_cards.py` after adding a book.

### Don't:
- **Don't** nest a card inside a card or sheet, or put chips, badges or status pills on cards.
- **Don't** place a label or kicker above a heading.
- **Don't** use blur, glass or gradients on surfaces; the only gradient is the photo veil.
- **Don't** use scroll snapping on the site pages.
- **Don't** apply the photo-and-veil treatment to the course books.
