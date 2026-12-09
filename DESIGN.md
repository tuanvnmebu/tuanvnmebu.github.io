---
name: Anh Tuan Le
description: Personal academic website of a computational-mechanics Ph.D. candidate, with a library of interactive course books.
colors:
  ink: "#14161a"
  slate-muted: "#4a4f5a"
  hairline: "#e2e5eb"
  binghamton-night-navy: "#1b3a6b"
  navy-deep: "#142d55"
  navy-mist: "#eaf0f8"
  paper: "#f7f8fa"
  white: "#ffffff"
  night-veil: "#091226"
  lamplight-gold: "#ffd48a"
  amber-badge-bg: "#fff4e0"
  amber-badge-text: "#8a5300"
typography:
  display:
    fontFamily: "STIX Two Text, Times New Roman, Times, serif"
    fontSize: "clamp(3rem, 8vw, 5.2rem)"
    fontWeight: 600
    lineHeight: 1.05
    letterSpacing: "-0.02em"
  headline:
    fontFamily: "STIX Two Text, Times New Roman, Times, serif"
    fontSize: "clamp(2.4rem, 5vw, 3.4rem)"
    fontWeight: 600
    lineHeight: 1.15
  title:
    fontFamily: "STIX Two Text, Times New Roman, Times, serif"
    fontSize: "2rem"
    fontWeight: 600
    lineHeight: 1.2
  body:
    fontFamily: "STIX Two Text, Times New Roman, Times, serif"
    fontSize: "19px"
    fontWeight: 400
    lineHeight: 1.6
  label:
    fontFamily: "STIX Two Text, Times New Roman, Times, serif"
    fontSize: "0.95rem"
    fontWeight: 400
    lineHeight: 1.4
rounded:
  tag: "6px"
  chip: "8px"
  button: "10px"
  card: "16px"
  panel: "18px"
  pill: "999px"
spacing:
  xs: "0.5rem"
  sm: "1rem"
  md: "1.6rem"
  lg: "2.4rem"
  container: "1080px"
components:
  pill-primary:
    backgroundColor: "{colors.white}"
    textColor: "{colors.binghamton-night-navy}"
    rounded: "{rounded.pill}"
    padding: "0.45rem 1.05rem"
  pill-ghost:
    backgroundColor: "rgba(255,255,255,0.12)"
    textColor: "{colors.white}"
    rounded: "{rounded.pill}"
    padding: "0.45rem 1.05rem"
  button-primary:
    backgroundColor: "{colors.binghamton-night-navy}"
    textColor: "{colors.white}"
    rounded: "{rounded.button}"
    padding: "0.5rem 1rem"
  button-primary-hover:
    backgroundColor: "{colors.navy-deep}"
    textColor: "{colors.white}"
  button-secondary:
    backgroundColor: "{colors.white}"
    textColor: "{colors.ink}"
    rounded: "{rounded.button}"
    padding: "0.5rem 1rem"
  chip:
    backgroundColor: "{colors.navy-mist}"
    textColor: "{colors.binghamton-night-navy}"
    rounded: "{rounded.chip}"
    padding: "0.35rem 0.8rem"
  card:
    backgroundColor: "{colors.white}"
    textColor: "{colors.ink}"
    rounded: "{rounded.card}"
    padding: "1.25rem 1.4rem"
  badge:
    backgroundColor: "{colors.amber-badge-bg}"
    textColor: "{colors.amber-badge-text}"
    rounded: "{rounded.pill}"
    padding: "0.2rem 0.6rem"
---

# Design System: Anh Tuan Le

## Overview

**Creative North Star: "The Campus Window"**

The three site pages are a window onto the Binghamton campus: an aerial photograph fills the whole viewport and stays fixed while the content moves over it. Autumn greets the visitor at the top; once they scroll, winter (the Bartle Library tower in snow) fades in behind the content. A deep navy veil sits between photo and text so white type reads cleanly, and everything a visitor must read in detail sits on white sheets of paper laid on that window.

The voice is academic and quiet: one serif family for everything, one navy accent, generous space, no decorative icons. Depth comes from paper on glass (white cards with soft shadows over the veiled photo), never from gradients or color blocks. Motion is limited to a slow photo cross-fade, panels that slide in once, and small lifts on hover; all of it switches off for readers who prefer reduced motion.

The ten course books under `books/` are reading surfaces with their own white-page design; this system covers only the Home, Research and Courses pages.

**Key Characteristics:**
- Full-viewport fixed campus photo (autumn, then winter on scroll) under a navy veil.
- White type directly on the photo for names, titles and one-line intros; white cards for anything read in detail.
- A single serif family (STIX Two Text) at every level.
- One accent: Binghamton Night Navy; Lamplight Gold only for links on the photo.

## Colors

A restrained palette: near-black ink and white paper, one navy accent, and a warm gold reserved for links set on the dark photo.

### Primary
- **Binghamton Night Navy** (#1b3a6b): primary buttons, card titles on research cards, chips and tag text, links on white. **Navy Deep** (#142d55) is its hover state.

### Secondary
- **Lamplight Gold** (#ffd48a): links that sit on the photo (hero tagline, intro paragraphs, "All courses"); it reads warm against the night veil.

### Neutral
- **Ink** (#14161a): body text and card titles on white.
- **Slate Muted** (#4a4f5a): descriptions, secondary lines in lists.
- **Hairline** (#e2e5eb): dividers inside cards and lists.
- **Navy Mist** (#eaf0f8): chip and tag background.
- **Paper** (#f7f8fa): the frame behind each course map image.
- **White** (#ffffff): cards, panels and all text set on the photo.
- **Night Veil** (#091226): the overlay over the photos, at 45–62% (autumn) and 62–74% (winter) opacity.
- **Amber badge** (#fff4e0 background, #8a5300 text, #f1d39c border): the "In progress" status badge only.

### Named Rules
**The One Accent Rule.** Navy is the only accent on white; gold appears only on the photo. No other hues are introduced.

**The Veil Rule.** Text never sits on a photo without the navy veil; snow is bright, so the winter veil is always darker than the autumn one.

## Typography

**Display Font:** STIX Two Text (with Times New Roman, Times, serif)
**Body Font:** STIX Two Text
**Label Font:** STIX Two Text

**Character:** A scholarly Times-style serif shared with the books and their mathematics (MathJax uses STIX Two as well), so the site and the courses read as one body of work.

### Hierarchy
- **Display** (600, clamp(3rem, 8vw, 5.2rem), 1.05, −0.02em): the name on the Home cover only.
- **Headline** (600, clamp(2.4rem, 5vw, 3.4rem)): page titles on Research and Courses, in white on the photo.
- **Title** (600, 2rem): section headings (Research interests, Education, Latest courses); card titles at 1.4–1.55rem.
- **Body** (400, 19px, 1.6): all running text; hero tagline at 1.3rem; intro text capped near 760–820px.
- **Label** (400, 0.8–0.95rem): kicker line, chips, tags, buttons, list secondary lines.

### Named Rules
**The One Family Rule.** Hierarchy comes from size and weight, never from a second typeface.

## Layout

A single centred column of at most 1080px. Home is a full-height cover (100svh minus the 64px navbar) followed by two blocks: a white panel with two columns (Research interests | Education) and the Latest courses heading with two course cards. Research is a two-up grid of project cards (minimum column 420px) plus a full-width methods card; Courses is a two-up grid of course cards (minimum column 440px). Spacing steps: 0.5rem inside chip rows, 1rem between related items, 1.6rem between cards, 2.4rem between blocks. Below 760px everything collapses to one column, the avatar moves above the name and shrinks to 120px.

Scroll snapping (proximity) aligns the cover and each block to the top on Home; the background cross-fade triggers after about 45% of a viewport.

## Elevation & Depth

Depth is paper over glass: the photo is the ground, the navy veil the glass, and white cards float above it with one soft ambient shadow. Cards have no border lines; the shadow alone defines their edge.

### Shadow Vocabulary
- **Card rest** (`box-shadow: 0 14px 34px rgba(0, 0, 0, .22)`): research and course cards on the photo.
- **Card lift** (`box-shadow: 0 20px 44px rgba(0, 0, 0, .3)` with a 3px upward shift): course cards on hover.
- **Panel** (`box-shadow: 0 18px 44px rgba(0, 0, 0, .25)`): the Home facts panel.

### Named Rules
**The Edge-or-Shadow Rule.** A surface gets either a hairline border or a shadow, never both.

## Shapes

Softly rounded everywhere: 6px tags, 8px chips, 10px buttons, 16px cards, 18px panels, fully round pills and avatar. No sharp corners, no side stripes.

## Components

### Buttons
- **Shape:** gently rounded (10px) on cards; fully round pills (999px) on the cover.
- **Primary:** navy fill, white text, 0.5rem 1rem padding ("Read online →").
- **Secondary:** white fill, ink text, light border ("PDF").
- **Cover pills:** white pill with navy text for the main action; ghost pills (12% white fill, white border) for the rest.
- **Hover:** primary darkens to Navy Deep; ghost pills brighten their fill.

### Chips
- **Style:** Navy Mist background, navy text, 8px radius; used for research interests. Tags on course cards are the smaller 6px version.

### Cards / Containers
- **Corner Style:** 16px (cards), 18px (panel).
- **Background:** white; course cards have a Paper frame around the course map image.
- **Shadow Strategy:** Card rest / Card lift (see Elevation).
- **Border:** none.
- **Internal Padding:** 1.25–1.6rem.

### Navigation
- **Style:** see-through navy bar (55% Night Veil with a 10px backdrop blur) with white links; site name left, Research · Courses · email · GitHub right; collapses to a menu on phones.

### Campus Cover (signature)
The Home cover: kicker line, the name in Display, a two-sentence tagline, three pills and the round "AL" initials avatar, all set in white on the veiled autumn photo, with a circular scroll cue at the bottom.

## Do's and Don'ts

### Do:
- **Do** keep text on the photo short (names, titles, one-line intros) and white with a soft text shadow; put anything longer on a white card.
- **Do** keep the darker winter veil (62–74%) whenever the winter photo is behind text.
- **Do** use the navy accent for one primary action per card.
- **Do** honour `prefers-reduced-motion`: no cross-fade transition, no bobbing cue, no slide-in.

### Don't:
- **Don't** nest a card inside another card or panel.
- **Don't** combine a hairline border with a wide shadow on the same surface.
- **Don't** use a coloured stripe down one side of a card.
- **Don't** apply this photo-and-veil treatment to the course books; they keep their white reading pages.
