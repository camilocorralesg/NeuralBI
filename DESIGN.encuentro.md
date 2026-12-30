---
name: NeuralBI Encuentro
description: The website of NeuralBI. A person and a machine join hands to get the work done. Black ground, hands made of dots and the symbol’s own blocks to build with. After the phases, four fields of colour for what it is built with, and then daylight, in paper and ink with one colour at a time, until night falls and the hands come back for the form.
colors:
  ground: "#000000"
  ink: "#ffffff"
  ink-body: "#c4c8c2"
  ink-lead: "#a8a8a8"
  ink-quiet: "#a2a7a1"
  ink-quiet-lit: "#c6ccc4"
  ink-note: "#aeb5a9"
  ink-note-lit: "#d8ffa0"
  accent: "#c6ff34"
  block-off: "#06301f"
  block-mid: "#12915a"
  block-lit: "#b4f83a"
  block-warm: "#e2ff8c"
  block-leaf: "#58c46a"
  block-hot: "#fbffe6"
  block-edge: "#d8ffa0"
  symbol-light: "#a6f23c"
  dot-faint: "#3c4a3f"
  button-face: "#f1f2ee"
  button-ink: "#0a0b08"
  button-glass: "rgba(10, 12, 13, .62)"
  button-lamp: "rgba(198, 255, 52, .85)"
  button-off: "#1b1d1b"
  button-off-ink: "#a3a8a0"
  nav-ground: "#11130f"
  header-ground: "#11130f"
  drawing-ink: "#0c110d"
  field-bi: "#f2c811"
  field-bi-deep: "#ee9f0c"
  field-bi-pale: "#ffeb8a"
  field-apps: "#e879d9"
  field-apps-deep: "#dd5fc0"
  field-apps-pale: "#ffc4ea"
  field-automate: "#5b93ff"
  field-automate-deep: "#4683f3"
  field-automate-pale: "#a9d4ff"
  field-copilot: "#38d6b5"
  field-copilot-deep: "#24b7c0"
  field-copilot-pale: "#b4f7d2"
  field-ink: "#0a0a0a"
  field-paper: "#fffef8"
  stream-sap: "#3d95ff"
  stream-oracle: "#ff5f4a"
  stream-salesforce: "#31bdf7"
  stream-hubspot: "#ff8f5e"
  stream-azure: "#7a9bff"
  stream-fabric: "#34cf96"
  paper-ground: "#eceee6"
  paper-card: "#ffffff"
  paper-lead: "#4a5047"
  paper-line: "#b4baa9"
  paper-data: "#8b9184"
  paper-ink: "#0a0b08"
  disc-stone: "#c3ccba"
  plate: "#0e110c"
typography:
  display:
    fontFamily: "Archivo, system-ui, sans-serif"
    fontSize: "clamp(2.125rem, min(4.3vw, 7.4svh), 4.5rem)"
    fontWeight: 500
    fontStretch: "118%"
    lineHeight: 1.08
    letterSpacing: "-0.008em"
  headline:
    fontFamily: "Archivo, system-ui, sans-serif"
    fontSize: "min(clamp(2rem, 1.2rem + 2.2vw, 3rem), 8.4vw)"
    fontWeight: 500
    fontStretch: "118%"
    lineHeight: 1.04
    letterSpacing: "-0.008em"
  title:
    fontFamily: "Archivo, system-ui, sans-serif"
    fontSize: "clamp(1.75rem, 1rem + 2.1vw, 2.875rem)"
    fontWeight: 500
    fontStretch: "118%"
    lineHeight: 1.08
    letterSpacing: "-0.008em"
  lead:
    fontFamily: "Martian Mono, ui-monospace, monospace"
    fontSize: "clamp(.8125rem, .5rem + .5vw, 1rem)"
    fontWeight: 400
    lineHeight: 1.7
  body:
    fontFamily: "Archivo, system-ui, sans-serif"
    fontSize: "clamp(1.0625rem, 0.95rem + 0.4vw, 1.25rem)"
    fontWeight: 400
    fontStretch: "100%"
    lineHeight: 1.5
  ui:
    fontFamily: "Archivo, system-ui, sans-serif"
    fontSize: "1rem"
    fontWeight: 600
    fontStretch: "108%"
    lineHeight: 1.2
  note:
    fontFamily: "Martian Mono, ui-monospace, monospace"
    fontSize: ".8125rem"
    fontWeight: 400
    lineHeight: 1.3
rounded:
  block: "8.5%"
  pill: "9999px"
  disc: "50%"
spacing:
  gutter: "clamp(20px, 3vw, 40px)"
  container: "1320px"
  header: "72px"
  header-phone: "64px"
components:
  button-main:
    backgroundColor: "{colors.button-face}"
    textColor: "{colors.button-ink}"
    typography: "{typography.ui}"
    rounded: "{rounded.pill}"
    height: "50px"
    padding: "0 1.625rem"
  button-quiet:
    backgroundColor: "{colors.button-glass}"
    textColor: "{colors.ink}"
    typography: "{typography.ui}"
    rounded: "{rounded.pill}"
    height: "50px"
    padding: "0 1.625rem"
  button-small:
    height: "44px"
    padding: "0 1.125rem"
  button-disabled:
    backgroundColor: "{colors.button-off}"
    textColor: "{colors.button-off-ink}"
  nav-links:
    backgroundColor: "{colors.nav-ground}"
    rounded: "{rounded.pill}"
    padding: "0 1.5rem"
---

# Design System: NeuralBI, «Encuentro»

> **Read with [DESIGN.md](DESIGN.md).** Section 8 there holds what any site of NeuralBI starts from: the copy, the order of the sections, the picture engine, the checks. This file holds everything a visitor would recognise this one by. Where the two disagree, this file wins, and only for this site.
>
> **Status, 2026-12-29: it is the home.** That day the client asked for it (*«pon /encuentro como la home, borra las versiones que no fueron elegidas. El blueprint no lo borres»*). It is at `/`, and `/encuentro` leads there. Every section has one way of being told, the one that was chosen; the others were deleted, and where their copy is, in [BRIEF.md](components/lab/BRIEF.md), point 8. «El blueprint» is kept at `/lab/encuentro/blueprint/1`, on no page.
>
> **On 2026-12-30 it went live, and that same day seventeen habits of a template were taken out of it** (*«En mi web hay 17 problemas de diseño. Arréglalos uno por uno, sin tocar nada más»*). What was changed for each one, and the rule that is left of it, is in section 11.
>
> **It is the only site there is.** On 2026-12-24 the client asked to finish this one before starting another: *«Borra los otros prototipos. Primero desarrollemos bien esta opcion antes de pasar a la siguiente»*.
>
> **It is in three dimensions as far as the phases, and flat from there on.** On 2026-12-24, when every other site was asked to be drawn flat, the client set this one apart: *«para el primer estilo, las animaciones deben de mantenerse 3D (El bot y la mano)»*. On 2026-12-26 it was settled for the rest of the page: from «Servicios en Power Platform» on, *«seguiriamos en 2D o animaciones 3D mas sofisticadas sin depender tanto del scroll»*. Where a section is flat, The Flat Rule applies whole. The hands, the symbol, «Por qué NeuralBI» and the phases stay in space, and so do the hands of the closing.

## 1. Overview

**Creative North Star: "Hand in Hand"**

A robot's hand and a person's reach for the same thing, and that thing is NeuralBI's symbol. It is the offer in one picture: agents, apps and reports take the manual work, and people keep the decision. The headline says the same in words: *Inteligencia artificial al alcance de su equipo.*

The page is a day that begins at night. At first the ground is pure black, and the light has one source, the place where the two are about to touch. Two materials draw everything there: **dots** (the hands) and **blocks** (the symbol, and whatever gets built with it). When it is the turn of what NeuralBI builds with, the blocks open into **four fields of colour**, one for each product, and in them everything is drawn in ink. Under them it dawns: the client's systems, the industries and the results are **ink on paper**, with one strong colour at a time. Then night falls again, printed in dots, and the hands come back for the form. A visitor should be able to describe the site afterwards in one sentence: *the one where the hands touch and then build things.*

| On the screen | What it stands for | How it behaves |
| :--- | :--- | :--- |
| The robot's hand | What NeuralBI automates | Sorts, carries and places. It moves as a servo does: it holds a position, and goes to the next one in a third of a second |
| The person's hand | The client's team | Points, taps, approves. It is never quite still |
| The symbol | NeuralBI, where both meet | Burns, turns, and comes apart to become the work |
| The blocks | The work itself: data, weeks, a panel, a report, an app | Always the same 218, never more |
| The dots | What the hands are printed with | A bright place is a big dot. Under the pointer each one opens, and together they show the real hand |
| The four fields | The products: Power BI, Power Apps, Power Automate, Copilot Studio | Each one opens and shows its four characteristics. A drawing answers the pointer and never waits for the scroll |
| The lines (in the integrations) | The client's systems, and what each one brings | One is told at a time, in its colour, and that line grows as wide as its data |
| The sixteen products (in the industries) | What NeuralBI builds for each industry | Whole windows, tablets and phones, in ink on paper, at work. One strong colour each |
| The dot of ink (from the results to the closing) | What joins one section with the next | It prints the pictures, fills the disc of the one somebody is on, and grows until it is the night |

**Key characteristics**

- **Black as far as the phases.** In the opening, 14 to 20 % of the screen has any green in it and bright Volt covers about 1 %. The highest share of bright Volt after that is the message drawn on the panel, with 82 blocks lit. A tenth of the screen is the limit, so no drawing of the panel lights more than that one, and on no screen is a block of the panel larger than that allows (`largest`, in `work/plan.js`). «Cuatro campos» is the other way round: its fields cover most of the screen, and none of them is Volt. From there to the results Volt is only the symbol, on a plate of ink, and what a person has just approved, saved or pointed at.
- **One axis.** In the opening the words, the button, the symbol and the products stand on the same vertical line. The hands come in from the sides and point at it.
- **Precision against warmth.** The robot is hard, stepped and lit on its edges; the person is soft, folded and always moving a little. Neither is ever drawn in the style of the other.
- **A white button.** It is the one plain white surface of the site, so it is found at once.

### What changes from the base rules

| Rule in DESIGN.md | Here |
| :--- | :--- |
| The Measured Figures Rule (the mono is for what was measured) | The opening's lead is also set in Martian Mono: it is the machine's voice beside the person's. Only that paragraph |
| Shader Button | The Pill Button replaces it everywhere in this site |
| No arrivals on scroll | A pinned scene changes its words in place, as subtitles do (see Motion). Outside a pinned scene the rule stands, with one exception: a text waits for the blocks that fly across its place (The Words Wait Rule) |
| The Could Be Used Rule (what NeuralBI builds is drawn as the thing itself) | While it is being built, a thing is made of the symbol's blocks: it is a model, and nobody can read it. What makes up for it is that it works: it does what its sentence says, and at the same moment (The Same Breath Rule). «Cuatro campos» and the integrations show how each thing works, with no finished screen of one company. In the industries the rule stands whole |
| The True Black Foundation Rule, and no light grounds | It holds as far as the services. From the integrations to the results the ground is `#eceee6`, because the client asked for light there (2026-12-25) and chose it after seeing both (2026-12-27) |
| Aurora, SectionAtmosphere, EdgeBeam, bento glass cards | Not used. Depth comes from light on hands and blocks |

The 10 % Volt Rule, One Voice, Section Title, Sentence Case, Plain Names and One Action stand as written.

---

## 2. Colors

As far as the phases, one hue: from a green that is almost black to a white that is barely yellow. Colour says how much light something has, never what category it belongs to. After that, one strong colour at a time, and it always says what a thing is made with or where it comes from.

### Words
- **Ink** (`#ffffff`): headlines, the name of the product that is lit, labels on glass.
- **Body** (`#c4c8c2`): the paragraph under each reason and each phase.
- **Lead** (`#a8a8a8`): the opening's paragraph, untinted on purpose, so that the only colour above the fold is the light.
- **Quiet** (`#a2a7a1`): the products at rest, in the opening. It is the lowest grey for text on black. Where the products read over the glow of the symbol (any screen narrower than 23:20) it goes up to `#c6ccc4`.
- **Note** (`#aeb5a9`), **note lit** (`#d8ffa0`): what the picture writes beside itself, and the one that is an achievement. In a phase's sentence, the words that the picture is showing are `#d8ffa0`, and `#ffffff` once it has shown them.
- **On paper**: ink `#0a0b08`, and the lead, and what is only noted, `#4a5047`.

### Light
The symbol climbs this ramp as it lights up: `#06301f` off, `#12915a`, `#58c46a`, `#b4f83a` lit, `#e2ff8c` on the faces that look at the light, `#fbffe6` at the hottest point, and its edges are drawn in `#d8ffa0`. A loose block goes a shorter way, with no lines: `#06301f` off, emerald (`#12915a` with less red in it), `#b4f83a` lit and `#fbffe6` in the middle of a face. The symbol lights what is around it in `#a6f23c`. A dot that nothing lights is `#3c4a3f`, and only shows near the pointer.

### Named Rules

**The One Fire Rule.** Each screen has one brightest point, and it is where the work is happening: between the fingertips, on the block being placed, at the week that has just been reached, under the finger that taps. A second light has to be clearly weaker.

**The Emerald Rule.** Little light is emerald. A lime that goes dark turns olive and then brown, so whatever gets less light loses its red before anything else: a block that goes out, what a lit one throws on its neighbours, what is seen in the floor. If a part of a picture looks olive or brown, it is wrong.

**The Black Stays Black Rule.** Where it is night, the ground is `#000000` from edge to edge. No haze, no gradient behind the words, no panel lifted off the ground with a grey. «Servicios en Power Platform» comes out of it only inside its four fields (The Whole Field Rule): around them, and between one and the next, it is still `#000000`. It is left twice and no more: at dawn, over the edge of the integrations, and at nightfall, over the results.

**The Borrowed Colours Rule.** The products' logos are the only thing with colours of their own, and the fields take theirs from them. At rest the logos are grey; they get their colour back while the light is on them, and they have it always in a field, on a square of ink.

### The four fields
Each product has the colour of its logo, taken up until ink reads on it. A field is never plain: it goes from its colour to a **deep** one towards its foot and to a **pale** one where its light is.

| | Its colour | Deep | Pale |
| :--- | :--- | :--- | :--- |
| **Power BI** | `#f2c811` | `#ee9f0c` | `#ffeb8a` |
| **Power Apps** | `#e879d9` | `#dd5fc0` | `#ffc4ea` |
| **Power Automate** | `#5b93ff` | `#4683f3` | `#a9d4ff` |
| **Copilot Studio** | `#38d6b5` | `#24b7c0` | `#b4f7d2` |

Words are `#0a0a0a`, and what is drawn is ink (`#0c110d`), paper (`#fffef8`) and mixtures of the ink with the field's own colour. Nothing else: no grey, no Volt, no colour of the field beside (`services/fields/colours.js`, `services/fields/pen.js`).

### The six systems
Each system has the colour of its logo, as the products do, taken up until ink reads on it, and the same three tones: its colour, a **deep** one and a **pale** one that its light goes between (`integrations/channel/tones.js`). Only the one that is being told has it.

| | Its colour | Deep | Pale |
| :--- | :--- | :--- | :--- |
| **SAP** | `#3d95ff` | `#2f7ff2` | `#a6d2ff` |
| **Oracle** | `#ff5f4a` | `#f5452f` | `#ffb3a3` |
| **Salesforce** | `#31bdf7` | `#1aa3ea` | `#b0e8ff` |
| **HubSpot** | `#ff8f5e` | `#fa7640` | `#ffcfb3` |
| **Azure SQL** | `#7a9bff` | `#4a86f5` | `#c3d2ff` |
| **Fabric** | `#34cf96` | `#1eb98a` | `#aef3d0` |

They stand in an order that keeps two blues, and two oranges, from being next to each other.

### Paper
From the integrations to the results (`integrations/calm/looks.js`; the page has the same tones, and a test compares them).

| | |
| :--- | :--- |
| **Ground** | `#eceee6` |
| **Cards, and the lines once something goes along them** | `#ffffff` |
| **Words** | `#0a0b08`, and the lead `#4a5047` |
| **A line with nothing in it** | `#b4baa9` |
| **The data of who is not being told** | `#8b9184` |
| **The plate of the symbol** | `#0e110c` |

The greys lean to green, as everything of this site does, and none of them has more than 22 of 255 between its channels.

**The One Colour Rule.** On the screen there is one strong colour, the one of the thing that is being told, and it means one thing. In the integrations it is what a system brings: it can be followed from its card to a piece of the report, a field of the app and the first thing the agent reads. The other five are of paper, with their logos in grey. Volt is not a second one: it is the symbol, and for a moment what a person has approved. *Why:* the first way of telling the integrations had six streams, three fields and a dawn on at once, 49 % of the screen in strong colour once it was done and up to 93 % on the way in, and the client said that it was a bombardment. Now it is 6 %, and 3 % while one gets there. With one colour, the colour says something.

In «Soluciones por industria» the colour is the one of the Microsoft product that each solution is made with: amber for Power BI, pink for Power Apps, blue for Power Automate and teal for Copilot Studio, the four of the fields (`services/fields/colours.js`). They were learned two sections before, and here they say with what each thing is made. Never two at once. The wall that covers them is ink, three tones of it (`#11140f`, `#151913`, `#1a1e17`) so that the tiles can be told apart, with the industries drawn in the bone of the page, `#eceee6`; the one that is pointed at is in the colour of its product. Of the axis, the product that is told has its icon on its colour, and its sentence is ink; the others are in the colour of the lead.

**The results go in one tone.** Ink, paper and one green grey, `#e4e7dc`, for the disc behind each picture, with Volt only on the disc of the card that has the pointer. *Why:* the first bentos had the six flat colours of the site at once (*«me parecen demasiado saturados de color, quiero algo cool y minimalista, con sensacion premium»*, 2026-12-28).

The closing is `#000000` again: the day that began in the integrations ends there, and a block of its symbol goes from `#252d26`, not there yet, to `#a4ada2`, put, and to Volt or white when both hands touch it. The blocks the footer is printed with are `#59634f` at rest; the light turns them Volt, and `#f1f4ee` where it is strongest.

**No violet.** Indigo is what a page gets when nobody chooses. The deep tones of Power Apps, Power Automate and Azure SQL leaned to it and were taken back to the hue of their logos, pink and blue (2026-12-30). No colour of the site is between 245 and 300 degrees.

**The Whole Field Rule.** A colour that is not the site's fills a whole field, from edge to edge, or is not used. It is never a border, a glow, a word or a detail on black. *Why:* the client's reference for this were cards of one strong colour each; a little of it here and there is what they had already turned down.

---

## 3. Typography

«Instrumento», as in DESIGN.md: Archivo for the words, Martian Mono for what is measured. This site keeps the base's calm: weight 500, 118 % wide, hardly any tracking.

- **Display**, the h1: two lines, centred, `clamp(2.125rem, min(4.3vw, 7.4svh), 4.5rem)`, `line-height: 1.08`. It is no bigger than that because the hands are the headline's equals. It is sized on the height of the screen as well as the width: a short laptop never loses the button. On a phone it is `6.8vw`, so each line stays whole.
- **Lead:** Martian Mono, `clamp(.8125rem, .5rem + .5vw, 1rem)`, `line-height: 1.7`, 34em at most, `#a8a8a8`.
- **Headline**, a section's title: the base's `--type-h2`, never wider than `8.4vw`, so that «Por qué NeuralBI» stays on one line at 320 px. Where it stands in a column of its own beside a picture (services and phases, on a screen wider than tall) it is `3.1vw` or `3.3vw` at the most: two clean lines, in both languages.
- **Title**, a reason: `clamp(1.75rem, 1rem + 2.1vw, 2.875rem)`, 500, 118 %, balanced lines.
- **Line breaks:** every title, and the line under a section's title, goes through `whole()` (`base/whole.js`), which ties short words and a denial to what follows them. *En producción / en semanas, / no en trimestres* breaks at the comma, never after *no*.
- **Body:** `--type-lead`, `line-height: 1.5`, 27em at most.
- **Controls:** 600 at 108 %.
- **Notes:** Martian Mono at `.8125rem` (`.75rem` on a phone). They name a thing or give a figure, and they are never a sentence.
- **Inside a product of the industries, and on any drawing on paper:** Archivo, at 500 to 700 for a figure or a title, and nothing under 11 px on any screen (The Rich And Read Rule).

---

## 4. Layout

**The opening** is one screen, centred. From the top: header (72 px, 64 on a phone), headline, lead, button, the symbol at two thirds of the height, and the five products at the foot. The robot comes in from the left, a little higher; the person from the right, a little lower. On a tall screen the hands stand one over the other, as in the fresco: the robot reaches down and the person up.

**The products at the foot** are what NeuralBI builds with, in this order: Fabric, Power BI, Power Apps, Power Automate, Copilot Studio. 28 px logos over their names, in a row. As soon as the screen is narrower than 23:20 the person's arm comes in along the foot, so the products stand in a column at the left, name beside logo (24 px on a phone, 22 when it is short). Two cases keep only the logos, with the names still read aloud: phones 350 px wide or less, and a phone lying down, where the column goes to the right side.

**After the opening** everything goes back to the container of DESIGN.md: 1320 px inside `clamp(20px, 3vw, 40px)`, and section titles on the left line.

**A pinned scene** keeps the words on one side and the hands on the other. The words go on the side the working hand does not come from: the robot works on the left, so its words are on the right; the person works on the right, so its words are on the left. The column of words is `min(31rem, 40vw)`. On a tall screen the words go over the scene, at 9 % of the height, and the scene takes what is left (see The Room for Words Rule in DESIGN.md).

**The Free Hand Rule.** Nothing written ever touches a finger. It is enforced in the code, not by eye. The scene reads the boxes of the words from the page and each hand looks for the smallest step aside that leaves 14 px of air around them, in every position it can take: at rest, drifting and leaning towards the pointer. The opening does it in `compose(width, height, words)` (`world.js`), the scenes in `arrange(layout, words)` (`work/plan.js`), and both measure with `hand/room.js`. A new scene with hands uses the same three functions and adds its sizes to the table in `test/lab/encuentro.test.js`.

On a screen wider than 1920 px the scenes grow with it, and the words begin farther out than the page's column does: `max(container, 68.8vw)`. In 1320 px they had no room beside the pictures.

**The row of fields** («Cuatro campos», `services/fields/`) is as wide as the screen, less 12 px at each side, with 8 px between one field and the next and corners of 28 px. It leaves the container on purpose; the title keeps to it, and is on the same line as the phases above.

| | Shut | One open |
| :--- | :--- | :--- |
| **Wider than tall** | Four columns alike. Name, promise, a drawing and the four names. Its height is `clamp(560px, 100svh - 200px, 820px)` | The open one takes the row and the rest are strips of 92 px, with the name along them, under the logo. In it, the drawing at the left with its words under it, and the other three as cards at the right |
| **Taller than wide** | Two and two, `clamp(720px, 100svh - 84px, 960px)`. Of the four names, the one that is being drawn | One over another: strips of 52 px, and in the open one the three cards at the foot |
| **A phone lying down** (540 px tall or less) | Four columns, a whole row in the screen, with one name each | As in the first, with strips of 60 px |

In a column of less than 290 px the name goes under its logo, away from the button.

**The section in daylight** (`integrations/calm/`) goes from side to side of the screen, with no panel around it: the ground is the page. It is a screen high (`clamp(680px, 100svh, 1120px)`), after a strip of black of 40 to 96 px. The six systems are at the left in 290 to 330 px, the plate of the symbol in the middle, and the three things that are made at the right, in 300 to 480 px and as high as the section. The plate is where the way of all six ends, from 120 to 176 px wide. At 1180 px or less the systems go in 274 px and the plate in 116. On a screen that is taller than wide the data fall: the six in a row with their names standing up, the plate across and one place at the foot for the three that are made, with their names over it as tabs (one over another they took more than two screens).

**The industries** (`sectors/story/`) are a screen high too, on the same ground and with no line between the two. The title is on the left and the four industries on the right, in one row. Under them, the headline of the industry, the row of products, 1010 px wide or more, with a piece of the one before and of the next one in sight, and under it the axis: four icons of 46 px on one line, from side to side, each with its product and its sentence. On a phone the row goes with the finger, and the axis stands up: the four icons on one line, and the sentence of the one that is told under them. Every industry takes the same height, so nothing under it moves when it changes: 1.1 screens at 1440×900.

**A product is never less than 1010 px wide on a computer.** At 960 px or less it keeps only the panels that tell it, that is how it is made for a phone, and on a computer that would throw away what was asked for (a test looks after it).

**The results** are 937 px high at 1440×900, with 24 px between the cards and the printed edge of the night, that goes over the end of the section. **The closing** is 1083 and the footer 617. **The blueprint**, that is on no page, has its words in 36 rem at the left and the sheets on the table at the right, 828 px high; and so are the questions, 854.

**A page of one screen** (`alone/`: the one of thanks and the one of an address that does not exist) has the header, its words at the top, the two hands with the symbol between them, what can be done next under it, and the footer. **The two of the terms** (`legal/`) have the same header and footer, and the text in a column of 46 rem.

**The whole home** is 16.1 screens at 1440×900: ten as far as the phases, and one for each section after them.

**No two sections in a row are laid out alike.** The words beside a scene; the plans that come up from under them; four fields from side to side; a circuit with its title alone; a row of products over their axis; six cards of three sizes, each one with its picture; two hands with the form at their foot. No section begins with a small label over its title. The bento of the results is the only grid of cards there is.

**The Title Belongs Below Rule.** Over a title there is always more air than between it and what it names. The headline of an industry has 26 to 40 px over it and 10 to 16 under it.

**The Pressed Is Round Rule.** Corners say what a thing is for. What is pressed is round: a pill, a field, the card of a system, a tab. What is read is straight: the three things that are made in the integrations have 6 px, a window of the industries .5 em, a panel .3 em, and a step of a flow 4 px. A phone, a tablet and the plate of the symbol have the corners of the real thing, and the cards of the results are round because they answer to whoever is on them. *Why:* with the same 24 px on everything, nothing said what could be touched.

---

## 5. Elevation: Light and Material

As far as the phases the page has no cards, no CSS shadows and no panels of glass, except the quiet button: things have depth because they are lit and because they stand in each other's shade. After them, what looks like a card is flat colour or paper on paper, and has no shadow either.

### The hands
Both were made again on 2026-12-25, after *«las formas no se ven muy bien y no se ve muy buena fisionomía ahí»*.

- **The person's** is a real shape: the right hands and forearms of the two realistic bodies of Blender Studio's Human Base Meshes, half of each, in one same pose; public domain (CC0), packed in 92 KB (`public/assets/lab/encuentro/hand.bin`, read by `hand/skin.js`). Knuckles, tendons, folds and nails are in the shape itself. Skin is browner on the back and pinker in the palm, redder at the joints and the tips, and it lets a little light through, so fingers glow at the edge when the symbol is behind them.
- **The robot's** is built in code, plate by plate (`hand/robot.js`): shells of white ceramic with eased edges, that go under where two of them meet, over the dark mechanics of the joints; bare metal in the pins, soft grey pads and a thin ring of light round each fingertip and round the wrist. It is a hand before it is a machine: the proportions of the person's, with its fingers a little longer and thinner.
- **Both** share one skeleton of 35 bones (`hand/skeleton.js`), so either can take any pose. 17 of them hold the hand. The rest only carry skin: one half way in the wrist and in every joint, so that a shut finger is not a bent tube; and the metacarpals of the ring and the little finger, along which the palm folds. A joint swells as it shuts (`SWELLS`).
- **Each has its own lamp** and casts its shadow on itself. Their forearms are long enough for any screen (380 mm for the person, 720 mm for the robot): on a wide one they dissolve into the black before its edge, on a tall one they leave through it. An arm never ends in sight.

**The Anatomy Rule.** A hand is right before it is good looking. These are what it is checked against, in every scene:

- **One finger works and the others give way.** Pointing, the robot shuts them in its fist with the thumb along it; pressing something from above, the person shuts them too. Spread out, they hide what is being pressed and look like a claw.
- **Each finger comes out of the shade of the one before it.** In a hand that reaches out the others shut little by little, each one close to the last (`reach` and `touch`, in `hand/poses.js`). With the middle one farther away, its base was in full light against the dark of the palm and looked like a separate piece.
- **Over a board nothing but the two fingers that hold a thing gets down to it.** The other three stay above (`TUCKED`).
- **It opens as much as the thing is wide.** The robot takes a piece with one pad to a side, and the two pads look at each other. The gap is worked out from the piece, and so is how the hand bends to keep them level (`pinching(gap, [bend, lean])`): it is never a pose that is more or less open. A block is 17 mm of hand in every scene (`HELD`, in `work/plan.js`), so it is taken the same way everywhere.
- **It is seen from the side that explains it.** The robot from its thumb, the person from the back or the side of the index. Head on, both are a bunch of tips.
- **Nothing goes into anything.** Neither a finger into another one, nor into the block it touches. A pad gives way a millimetre and a half at the most. It is measured on the shapes of the hands, while everything moves as it does in the page (`test/lab/hands.js`). On the bones alone all of it looked right, and some fingers were 9 mm inside what they held.
- **It goes up before it goes across.** A hand that has let something go lifts first, and then moves to the next thing: nothing of it goes through what stands on the way.
- **It is in the picture or out of it.** A hand that has done its part waits beside what it used, whole, or it leaves. The tip of one finger alone at the edge of the screen looks like a mistake.
- **At a phone's size it still has five fingers.** On the shortest screens the hands are 7 % smaller, and not cut.

### The dots
The lit hands are never shown as they are: they are **printed**, as a photograph is in a newspaper. There is a dot every 4.1 px at 1440, never less than 2.8 px, and every other row stands half a dot aside, so the rows are closer (√3/2 of a step) and no line of dots is seen across a finger.

- **The size of a dot is its light:** a radius of 17 % of the step in the shade and 56 % in the light, where the dots touch and the skin closes. A small one is brighter than what it stands for, so that together they give the light of the hand and not less. They start to grow as soon as there is any light (`smoothstep(0, .66)` of its tone, in `DOTS`). Until 2026-12-26 they waited: in the shade they gave about a quarter of the light there was, the palm was lost in the black, and a finger that goes behind it looked cut off.
- **The hand cuts its own dots.** At an edge each one ends where the finger does, so an outline is as clean as the shape. Whole, they made a staircase of every finger.
- **Over something lit a hand has a body** (`solid`, in `dots` of `world.js`). Under its dots is the hand itself, in little light (`UNDER`, 28 %), so nothing shines between them. And the dots that its outline cuts are open, so the edge of a finger over a white page is one clean line: before, it was a string of beads.
- **It takes on that body before the flash.** In the opening there is only black behind the hands, and they are dots alone. They get their body as the fingers come together, from .3 to .49 of the way (`close`, in `work/engine.js`), and with it the light they will have when the blocks come loose. When it all changed at the flash, the hands jumped.

**The Lens Rule.** Under the pointer every dot is a porthole: it opens on the hand that was there before it was printed, until all of them together show it, sharp, in a circle about 110 px in radius. It is the site's reward for touching. It works on every hand in every section.

### The blocks
The symbol is a grid 21 blocks tall with 218 of them filled. When a scene needs a tray, thirteen weeks, a panel or a cube, the same 218 fly there and sit down. None is added: what does not fit waits out of sight.

**In the symbol** they are a drawing: sharp cubes, dark green when they are off and Volt to white when they are on, with their real edges in thin lines (`symbol.js`). It throws rays, and a hand that stands in front of it stops them. Nothing else does: skin in full light is as bright, and it left a brown wedge behind the hand until its colour was asked for too (`develop`, in `shaders.js`).

**Loose, they are things** (`blocks.js`). In brackets, what each one is called there:

| | How it is made |
| :--- | :--- |
| **Shape** | A cube with its edges rounded 8.5 % in from each side (`ROUND`). Its faces hardly swell (`SWELL`, 2.2 %), and none lies quite straight: a reflection goes straight over a face and breaks a little from one to the next. They used to swell as much as they were rounded, and every block looked like a cushion |
| **Off** | Lacquer: a green that is almost black, under a clear coat. What gives it its shape is what it reflects: the lamp, in one band that goes over the whole board with one crisp side and one that fades (`card`), and whatever is lit nearby. The lamp stays where it is, so when the board leans the band travels over the faces. Round an edge the whole band fits in a pixel or two: there it is as soft and as weak as that (`fwidth`), or it would be a broken line of dashes. The edges are a little worn and take the lamp in a wider, weaker line. What is only the ground for something else is darker (`dark`) |
| **On** | Glass with a light inside, that stays in the middle of the block and moves in it as the block turns. Its light falls on the blocks beside it. Packed among others, it loses its light towards its foot, through emerald (The No Pole Rule) |
| **Shade** | One lamp for blocks and hands, up at the left. A shadow is sharp at the foot of what casts it and soft far from it. Where the lamp does not get to see, on any side or farther away, nothing is in the shade |
| **Between them** | What stands close around a place shuts its light out (`shut`): a gap is dark, and whatever stands on something sits on it |
| **A hole** | A place whose block has gone down by one: that block is its floor. The lit ones around it shine on its walls, less the deeper they go. A place is never left with nothing in it |
| **Floor** | Black lacquer (`floor`). All there is to see in it is the foot of what stands on it, for about one block, and then it is black again |
| **Tall** | A column is one block made longer (`long`), not a pile of them. It gives no light under the ones beside it: it would leak out between them |

**The No Neon Edge Rule.** The brightest place of a block is the middle of a face, never its outline. Where a rounded edge turns away from whoever looks, it takes less and less light and reflects less and less of it, lit or not. A solid with lines of light around it is what makes a picture look half done.

**The No Pole Rule.** A lit block among others is bright on its face and dark at its foot. Seen through a hole, the side of one that is lit all the way down is a strip of light with no meaning: that is what gave away that the hole had no bottom.

### The burst
The touch throws the symbol's 218 blocks out, and that is all there is in it: no sparks and no smoke. `thrown` (`work/plan.js`) says where each one goes, how it tumbles and how hot it still is.

- **They cool with the way they have gone.** White at the heart, then Volt, then emerald, and dark lacquer once they are far. Seen from the outside in, it is one picture of heat.
- **Few are near.** Six in a hundred come towards the eye and are large; most stay far and small. That is what gives it depth, and why it needs nothing else.
- **The contact lights them** on the sides that look at it (`spark`), and is almost gone when they are half way. White only where it is strong: a weak white is grey and a weak lime is brown.
- **It goes back the same way.** It depends on the scroll alone, so going up the page the blocks come home.

### Contact
**The It Touches Rule.** A finger that works on a block touches it: it stops at its face, and never goes into it. A block does not move before it is held. In the panel only blocks that belong to the drawing get pressed; the one under the finger goes down, those beside it answer, and the finger travels to the next one.

**The Meets It Rule.** What a hand takes comes up to it: a block rises .9 of its size (`RISES`) and is held over its middle (`GRIPS`). Over its new place it is let go, and gets into it by itself. *Why:* among its neighbours a block has no room at its sides for two fingers, and they went through them.

What the blocks throw on the hands is green light, never Volt: Volt on skin is olive.

### The pieces
In «Cuatro campos» everything is drawn with the same few shapes, seen from the front: a disc, a ring, a box, a line, a quarter of a disc, a triangle, a diamond, a clover, a pointer and a drop that melts into the ones beside it (`services/fields/pen.js`). They have a clean edge, no outline, no shadow and no light. A drawing is a list of them, always as many and in the same order, so any drawing can turn into any other piece by piece. They are painted in one canvas behind the words of the row, over the colour of the fields.

- **Three greys of the field.** `track` for what is only there, `deep` for what helps, `ink` for what matters, and `paper` for what is alive just now.
- **A field has a light** that wanders by itself and goes to the pointer when it is over it, and a fine grain, so that a large plain colour does not look like a hole in the screen.
- **A card is a shade of its field**, 10 % of ink. Under the pointer it lights up with 26 % of paper instead. The large place has 7 % of ink.

### The lines
In the integrations what joins two things is not a wire: it is a body, as wide as what goes through it. It has the material of a field (three tones, a light that wanders, a fine grain) and no outline and no shadow (`integrations/channel/paint.js`, `integrations/calm/lines.js`).

- **A way** is a straight piece, a quarter turn, a straight one, a quarter turn and another straight one (`shift`, in `trail.js`). It always leaves and arrives straight, for at least 10 px, so that where it meets a card there is nothing to join.
- **It is one shape with what it comes out of.** The card of a system opens into its stream, and the end that receives it opens the same way, with a curve of 14 px at the most (`mouth`). There is no seam, no socket and no arrow.
- **The six share the plate of the symbol**, and the one that is told takes more of it: the others make room for it.
- **What goes along it** are the data of its system, each one with a shape of its own, so that it can be told from the rest without its colour. What somebody saves or approves goes back the same way, as a tick.

### The film
Every picture goes through the shared film (DESIGN.md, section 8) with this recipe: halos `[.5, .8, 1, .9, .7]` from tight to wide, added at 3 %; four samples per pixel, because blocks have straight edges; at most 2 device pixels per CSS pixel and 3.2 million in all; grain .012, the lowest that still hides the steps of a dark gradient. Rays leave the symbol only where nothing covers it, and flare when the fingers touch. Four samples are not enough for a lit block on black: the last pass smooths the outlines of loose blocks, along the line and never across it, and leaves the dots of the hands round (`soft` and `dotted`, in `values` of `world.js`).

**The No Render Rule.** If a hand looks like a 3D render, it is unfinished: it has to read as dots first and as a hand a moment later.

---

## 6. Components

### Pill Button (`components/lab/encuentro/PillButton.jsx`)

A plain face and a light that follows the pointer across it. It has no arrow: the words already say where it goes, and an arrow on every button says nothing.

| State | What it looks like |
| :--- | :--- |
| **Main** | `#f1f2ee` with `#0a0b08` text, 50 px tall, `1.625rem` at the sides, a 1 px white line on its upper edge |
| **Quiet** | Dark glass, `rgba(10, 12, 13, .62)` with a 12 px blur, a 1 px rim at 17 % white |
| **Small** | 44 px tall, `1.125rem` at the sides: the header's |
| **Hover and focus** | A Volt light (`rgba(198, 255, 52, .85)`, white at 24 % on glass) under the pointer, in .35 s |
| **Press** | `scale(.97)` in .16 s |
| **Working** | Three dots take turns every 1.05 s, like the ones the hands are made of, and `aria-busy` |
| **Off** | `#1b1d1b` with `#a3a8a0` text, no light |

The focus ring is 2 px of Volt, 4 px away. It is a link when it leads somewhere and a button when it does something. The light never lifts, tilts or moves the button.

**The picture knows about the button.** While somebody is near the main action, the fingers close 30 % of the gap and the symbol turns once every 2.4 s and burns 70 % brighter. When they leave, it finishes the turn it is in.

### Header (`base/Header.jsx`)
The sections at the left, in plain letters with nothing around them; the logo on the axis of the page, where the hands and the symbol are; and at the right only the language. **There is no button at the top**: the one of the opening is in sight, and two that do the same take from each other. The button comes with the header when it comes back. A page with no opening of its own (the two of the terms) asks for it from the start (`asks`). At 940 px or less the sections fold behind «Menú», over an opaque black panel.

**The It Comes Back Up Rule** (`base/comesBack.js`). The header leaves with the first screen, as any piece of the page, and comes back over the page when whoever reads goes up 56 px; 12 px down and it leaves again. Then it has a ground of its own, an ink pill (`#11130f`) that reads the same over black, colour and paper, and it carries the white button also on a phone, where the symbol stands for the logo. *Why:* the action was only on the first screen, and the form is some fifteen screens below (2026-12-29). A header that is always there takes 72 px from scenes that need all of them; whoever goes up is looking for something.

- **It only answers to a person.** A page that goes by itself to an address, or to what the keyboard has just reached, would find its title covered: it waits for the page to have been still for 180 ms and two pictures more.
- **The keyboard brings it** by getting to it, and it gets out of the way of what the keyboard reaches next. With its menu open, it stays.

### Words in both languages (`base/Both.jsx`)
**The First Word Rule.** Nobody reads the page first in a language that is not theirs. What is read on the first screen (the header, the headline, its line, its button and the notice) comes from the server in both languages, and before the first paint the page already shows only the visitor's; what is further down waits for its copy, unseen, instead of being read in English first. It never waits more than four seconds. *Why:* on a slow phone the headline was in English for two seconds, and then changed (2026-12-29). No cookie is needed for it: the notice says there are none.

### Products
Five logos, lit one after another every 1.9 s: the logo gets its colours back, rises 3 px and its name turns white. With reduced motion they are all lit. A row at the foot or a column at the left, by the shape of the screen (see Layout).

### Captions
The words of a pinned scene are plain text in the page. They change in place: the one that goes has left before the next one comes, so two are never read at once. Words that come up across something already written, as the second reason does over the note of its row, are only seen once they have gone past it (`pastNote`).

### Notes
What the picture writes beside itself (*Sus bases internas*, *En producción: de 2 a 8 semanas*, *Un trimestre: 13 semanas*). They follow the thing they name and are hidden from screen readers, which already have the paragraph.

### Field and characteristic («Cuatro campos»)
- **A field is an `article` with a button for a name**, that opens it and shuts it and says so in `aria-expanded`. While it is shut the whole field takes the press. `+` turns into `×`. One at a time.
- **Its four characteristics are a list of buttons.** In a shut field they are their names, with a dot before the one that is being drawn; going over a name with the mouse draws it, and pressing it opens the field with that one in the large place. In an open one they are the drawing and the three cards, each with its drawing at work, and `aria-pressed` says which one is large.
- **A card that is pressed changes places with the large one**, and each keeps the pieces it had: they are seen to cross.
- **The large drawing answers**: to the pointer, that does something true in it, and to a press, that has it told again.
- **Escape** shuts the field and goes back to its button. `#powerBi`, `#powerApps`, `#powerAutomate` and `#copilotStudio` open theirs.
- **The page moves only for who has just opened one**, and only if part of it is out of the screen.

### System, report, app and agent (the integrations)
- **Each system is a button** that is as large as its card: its logo, its name and what it brings. It is told by going over it, with the keyboard or with a press, and `aria-pressed` says which one. What was there goes in .14 s and what is new is there at .34: whoever goes over a system sees its three things at once. By itself it goes on to the next one every 10.4 s; while somebody is on the section the same one is told again.

- **Each one has its own line**, under the name of what is made: what that board, that app or that agent does for that system (`does`, in `CALM_WORDS`).
- **Going over one of the three cards** leaves the other two at .6, and a board answers the pointer with what is under it.
- **On a phone, and on a screen that stands,** the three share one place, with their three names over it as tabs. Each one has its part of a turn of 20.2 s, and the tab that is pressed stays.
- **Who gets there with the keyboard** finds it all done, and does not wait for the way in.

### Industry and story (the industries)
- **The four industries are drawn on a wall of tiles** (16 by 12 tiles each: a truck, a bank, a factory and a shop), each with its name under it. The tiles turn over under the pointer, and the industry it is over is lit in its colour. Pressing it opens the wall from there. With the keyboard they are the tabs at the right of the title.
- **The tabs** are in one white pill 54 px tall (50 at 1180 px and under); the ink goes from one name to the other in .42 s. Arrows, Home and End work, as in any `tablist`. On a phone they go under the title, from side to side, and each name is never under 13 px.
- **The story is an axis** with the four icons of Power Platform and no hours. Each stop is a button: the logo of its product on a disc of 46 px, its name and its sentence. A line of 3 px in ink goes from one to the next as far as the product that is shown has got.
- **They follow one another until somebody chooses.** Under the products, always: *Datos de ejemplo*.

### Product of an industry (`products/`)
- **A window, a tablet or a phone**, 80 em wide and 44 tall, with everything in it in em: it is as big as its place. In a place of 960 px or less it has another layout, 28 em wide, with only the panels that tell the story (`data-extra` marks what goes). In one of 300 px or less the letters go at 82 % of their width and stay at 11 px.
- **From three to eight panels** on `--screen`, with .3 em corners, in a window of .5 em. The one that matters now is tinted with 22 % of its colour.
- **A tick says that a task is done**, inside of an app, and is not put before a sentence as an ornament. Where eight of them repeated the same thing (the pallets of the truck, the list of the driver) they are the box itself, that takes the colour, and lines of text.
- **What the person presses** is ink, and takes the colour of the product once it is done.
- **At rest it is at its end**, with what was proposed already accepted.

### Sheet of the blueprint
- White paper with a 6 px corner, a little turned while it is behind, with its name and its number. *Documento de ejemplo* is always in sight. The front one stays 5.2 s; whoever chooses one keeps it.

### Disc (the questions, on no page)
- A round `button` with its state in `aria-expanded`. Shut, it has the question; when another one takes its room, a word (*Plazos*). Open, the question goes up and the answer is under it, on the disc's own colour.
- It has weight (`questions/weight.js`): it falls, it can be thrown, and the one that grows pushes the others. No two are ever nearer than 3 px.
- **The search is not a machine that answers.** It says which of the four has more to do with what was written (`questions/find.js`), and when none does, it says so and takes the question, already written, to the form.

### Form of the closing
- The fields and the errors of the published form, that go to the same address (`closing/useLead.js`). If it fails, what was written stays, the blocks stay and it says what to do.

### Footer (`foot/`)
- The one of the published page: the same hill, the same living mark at its top and the same word at the end. **What there is to say and where to go is one line**: the logo, the year, whose the trademarks are, Privacidad, Términos, Contacto and LinkedIn, the only one with an arrow, because it leaves the site. *Why:* it is a site of one page, and the four columns led to twelve articles of Microsoft Learn.
- **It is printed with blocks** (`foot/field.js`), on one canvas under everything: thick under the mark, thinner down the hill until there are none, and as many as fit inside the letters of the word. They light up near the pointer, and a press sends a light from there.
- **A line of Volt, 2 px, grows under a link** when the pointer is over it, as the one under the sentence that is told in the industries.

### The hands without a graphics card (`closing/Plain.jsx`)
Two pictures and the symbol in a drawing between them, that do in two dimensions what the scene does: they come nearer, touch it and leave it lit. The closing and the pages of one screen use the same one.

### A page of one screen (`alone/Alone.jsx`)
The page of thanks and the one of an address with no page. They have the hands of the closing (`closing/meet.js`) and not a picture of their own.

- **Thanks** (`Thanks.jsx`): the hands are still on the whole symbol, that is lit, as the form left it; after 1.1 s they leave it, in 1.5 s, and it stays lit. It says what happens now and when, that is what the site already promises.
- **An address with no page** (`Missing.jsx`): the symbol is empty, and it leads to the home and to the form.
- Both are in the visitor's language, the title of the tab too. *Why:* until 2026-12-29 whoever wrote in Spanish was thanked in English, in the design of before.

### The terms (`legal/Legal.jsx`)
The privacy policy and the terms of service, word for word as they were, on black, with the header and the footer of the site. The text is only in English, and says so to whoever reads in Spanish.

### Icons (`icons/`)
**The Own Icon Rule.** Every icon of the site is drawn for it (`icons/paths.js`): full and not in outline, with straight ends, on a sheet of 24, of one piece and of the colour of the letters beside it. They are cut as the blocks and the ink of the pictures are. `icons/index.jsx` has them as components, and the drawings on paper take them from the same place (`icon`, in `paper/sheet.js`). A new one is drawn there; a library of icons is not brought back, and a test looks after it. *Why:* the ones of before were the ones that come with every template.

### Notice (`notice/Notice.jsx`)
One low sheet of ink at the bottom that says what is measured, with two buttons alike: to say no is as easy as to say yes. It is on every page of the site. On a low window (780 px or less) the closing brings its hands closer, so that the form and its button are in sight with it.

### What builds in «Por qué NeuralBI» and the phases
- **Tray, weeks and panel**: 15×14 blocks, thirteen columns of 16, and a panel 14 blocks across that draws bars, a line, a message or a list.
- **The case at the tray** (`work/job.js`): the lit blocks are the data of one case, a square of 3×3 with three holes, one in each row and each column. The three that are missing are lit too, scattered over the tray. The robot takes them one by one to their holes; the figure flashes, once, and the next case comes on. It used to move one lit block among many, and nobody could say why. On a phone, or beside a text, the cases only use the places that no word covers.
- **A sentence that lights up** (`services/Sentence.jsx` and `services/telling.js`): the text of each phase, whole from the start, with two or three pieces of it that change colour in .45 s while the picture shows them.
- **Three names that can be pressed** (`phases/PhaseWords.jsx`): the name of each phase is a button with nothing around it, and a 2 px Volt ring when the keyboard gets to it. It tells the phase again. Where there is only room for one, the three are written in the same place: the one that is on carries `aria-current` and is the only one that takes a press, and a name that the keyboard gets to before the page does brings the page to it (`base/arrive.js`, `phases/bring.js`).

---

## 7. Motion

| Moment | What happens | Time |
| :--- | :--- | :--- |
| **Arrival** | The hands come in from the sides while the dots come on from the edges to the fingertips | 1.9 s |
| | The blocks gather into the symbol, which starts to burn | from .7 to 2.2 s |
| **At rest** | The robot changes position in steps; the person's fingers drift; the symbol sways and breathes | without end, and it can be paused |
| | The light goes through the products | 1.9 s each |
| **Pointer** | Dots grow 30 % near it, the lens opens, the hands lean a little towards it | follows |
| **Press** | A ring runs over the dots at 760 px per second and dies away | about 1.5 s |
| **Touch** | The fingers meet: one flash, once, and the symbol bursts into its blocks (section 5) | .5 of a screen of scroll |
| **On to the tray, the weeks and the panel** | The blocks are thrown: they go up 3 to 9 % of the screen and come down on their place. What is written beside them comes on when the last one has gone by | the way the page goes from one to the next |
| **The robot at the tray** | It takes a block, carries it and puts it down | 3.3 s each, three to a case |
| | The figure is whole and flashes; the hand goes home; the next case comes on, from the old one outwards | 3.3 s |
| **The panel** | The finger lifts, goes to the next block, presses it and gives way as it lands | .55 s to go |
| **From the panel to the phases: the go-ahead** | The finger goes to the end of the tick and gives it its last touch. The board begins to fall, takes the finger with it a little way and goes on alone, on its back and on its own foot, faster and faster | the page moves it: .72 of a screen of scroll |
| | It hits the floor. A blow of light goes over it from its middle, its head comes up again a little, and it breaks in three as the title of the phases is read | by itself: the light goes at 1250 px per second, and all is quiet in under a second |
| | Each third becomes one of the three plans, from the side it goes to | half a screen of scroll |
| **From the phases to the fields: the landing** | When the row gets to 74 % of the screen, the blocks of the three symbols leave by themselves. Each one flies in an arc, turns to the front and lands on its place of a field: 54 to a field, 216 in all | .78 s each, the last one leaves at .72 |
| | Where it lands it opens into a tile, first pale and then its field's colour. With the last one the fields are whole and the drawings come out | .42 s; 1.9 s from the first block to the last tile |
| | Going back up, when the row is under 86 % of the screen, it is undone | nearly twice as fast |
| **A field opens** | It grows to take the row with a wave of light from where it was pressed, and the others close to strips. The pieces of its drawing go to the large place, and the other three come out of it | a spring with no bounce, about .7 s; the pieces, .72 s each and .34 s between the first and the last |
| **Its words** | They come in when the pieces have gone by | from .45 s to .7 s after the press |
| **A shut field** | It goes from one of its four drawings to the next, the pieces of one becoming the other. It waits while the pointer is over it | every 7.5 s, and never two fields at once |
| **A drawing at work** | It tells its characteristic and begins again | 3 to 11 s each |
| **From the fields to the daylight** | The section comes up as the edge of a planet: a hair of light with the four colours of the fields, that opens and gets straight until it is day | the ground is there in 1.7 to 2.5 s |
| | The symbol is made on its plate, thin lines go out of it to both sides, and the systems and the three cards open. There it waits until the symbol is in sight | 1 s |
| | The data go: the lines swell, the symbol fills up with Volt and the colour of who is told gets to the three ends | 1.6 s. All of it, 3.8 to 4.5 s; going back up, 2.4 times as fast |
| **A turn** | What the system brings gets to the board (from 1.5 s); in the app somebody does three things and saves (5); the agent is asked, works, proposes (4.2) and somebody approves (6.8). What was saved and what was approved go back to their system, each one as a tick, in 1.5 s | 10.4 s; 20.2 where only one is seen at a time |
| **The wall between the integrations and the industries** (`WALL`) | The tiles turn from the seam down, at 980 px per second, and the title is behind them as they go by. Over the products they stay and draw the four industries, that move in four pictures | Each tile, .3 s. It asks for 2.6 s and then opens by itself; 1.4 more each time another one is pointed at. It does not begin until the integrations have dawned |
| | From one industry to another the tiles cover the products (2300 px per second), show the new one and open again | .34 s covered |
| **A rich product** | Something happens, it is worked out, there is a proposal, a hand accepts it and what comes of it is there | 12.5 to 14.8 s each. One case, four of them |
| **The sheets of the blueprint** | They are dealt on the table and take turns at the front | 5.2 s each |
| **The discs** (on no page) | They fall, settle and the third one opens by itself | 1.7 s to fall; it opens at 2.1 |
| **Night falls** | It grows out of the middle of the light ground, and both hands come in | as the closing gets to the screen |
| **The symbol of the closing** | Each letter that is written puts blocks in it and brings the hands nearer. On sending they touch it and it lights up whole | as it is written; then 1.9 s, and on to the page of thanks |
| **The hill of the footer** | It rises out of the night of the closing and brakes softly, and its blocks come out from the mark to both sides | 1.1 s, once, when it is seen |
| **The light of the mark** | Each time its animation makes it whole, a light goes down the hill, along its rim and through the letters of the word | at 1.6 s of every loop of 6; 640 px a second |
| **The robot reads the plan** | It taps the five pieces of the symbol that lies down, one by one, and each one answers | as the page brings the phases |
| **The robot builds** | It takes a piece from the plan, carries it and fits it, from the lowest one up | 1 s each; five in all |
| **A phase that is asked for again** | It undoes what it did, five times as fast, and does it again | .5 to 1.5 s to undo |
| **The header comes back** | It comes down over the page when whoever reads goes up, and leaves faster than it came | .42 s, and .26 |
| **After the form** | The hands are on the symbol, that is lit, and leave it | 1.1 s, and 1.5 |

### How things move
- **The robot steps.** Hold, go, hold. A third of a second to go, two to three seconds to hold.
- **The person drifts.** Two slow waves per joint, never in time with each other.
- **The wrist leads.** From one pose to the next the wrist goes first and the fingers come after it, as in any arm that moves. All at once, a hand is a puppet.
- **A hand leaves with the page.** If somebody goes on before the robot has finished, it goes out of the picture with whatever it had in its hand. It is never left over the next scene.
- **What has weight gives the same answer on every screen.** A block that is pressed and a hand that swings are springs worked out exactly (`createWeights`, `blocks.js`), so they do the same at 30 pictures a second as at 144.
- **It Brakes, It Never Bounces.** Everything gets to its place once and stays: the springs are at their critical point and what grows goes to its size and no further (`brake`, in `services/fields/scenes/move.js`). Something that goes past its place and comes back is a toy, and this is the work of a company. DESIGN.md already asked for it; since 2026-12-30 the code does it too.
- **Nothing fades in because it has been scrolled to.** What comes is what tells something: a hand, a block that lands, ink that is printed, a wall that turns over, the night. A title, a list and a form are there from the start. The words over a pinned scene change in place, because it is their turn; the ones of the integrations wait for their card to be there.
- **The blocks fly with luck.** Each has a number of its own that decides when it leaves and how high it goes, so a crowd of them never moves as one. In a straight line they looked as if they were dragged; in an arc they are thrown. They ease in and out, tumble once, and land flat. From the panel on they go in order, side by side (The No Crossing Rule). What the scroll moves goes with `smooth(0, 1, way)`. The base's `easeInOut` is steeper, four times as fast half way, and applied twice, or to a flight that the page moves, the blocks jump: no block goes over 4 % of the screen while the page goes on by .5 % of it.
- **The words do not move.** They change in place or stand still.

### The way from one section to the next
**The Handover Rule.** A section begins with what the last one left on the screen. The touch lets the blocks go, and the blocks become the next thing; the panel that was tapped falls, breaks in three and is three plans; the blocks of those three land and open into four fields; the light of day comes up from under the fields with their four colours; the pictures of the results are printed over the paper of the industries, and with the same dots night falls. If the last picture has to fade out before the next one starts, the transition is not designed yet.

**The One Dot Rule.** From the industries to the footer the thread is a dot of ink. It prints the pictures of the results, it fills with Volt the disc of the one somebody is on, and it grows until it is the night of the closing. *Why:* on 2026-12-29 *«asegurate de que haya una buena animacion de transicion entre secciones»*. The first half of the page is joined by the blocks of the symbol, and the second had light sections one under another with nothing between them. One thing that changes size says that it is the same page; three effects would have said the contrary.

| From, to | What happens | Values |
| :--- | :--- | :--- |
| **Industries, results** | The cards are there from the start, with their words, and each picture is printed when it is seen: the dots grow from one corner to the other until it is there | 1.25 s a card, 0.12 s between one and the next (`results/moving/reel.js`) |
| **Results, closing** | The night falls printed: black dots that grow from the middle of the edge outwards until there is no paper left, and in them are the words. The edge stays printed, 76 to 116 px of it, over the light ground | 1.7 s (`closing/dusk.js`). The hands and the symbol come in while it falls; the words do not come: the night uncovers them |
| **Closing, footer** | The hill rises out of that same night, and the light of the mark goes down it | As it was |

**The Once Rule.** Each of these is played once, by time, when the section comes into the window, and never with the scroll. Going back up finds everything done. Whoever comes in by an address further down, goes by very fast or does not want motion finds the end of it, and nobody waits for a transition to read. When it is over it is not painted any more: the canvas of the night keeps only the strip of its edge, still (a test counts the pictures: at first it went on being painted for ever, and nobody would have seen it).

### Reduced motion
The hands are in place, touching where the story needs it, and the symbol is whole and lit. As the page goes on, the picture changes from one finished still to the next. Nothing flies, and every phase has already done its work. Nobody's hand is in sight before its own scene is. The fields are there from the start, each drawing at the moment that tells it best (`still`, in its scene), and they change shape at once. The integrations have their ground from the start, and the board, the app and the agent at the second that tells them best (8.6 of their turn): up to date, saved and approved. The products of the industries are at theirs too, with what was proposed already accepted, and none follows another by itself; there is no wall. The discs are in their places with one open, and the hands of the closing are in sight from the start. The results are printed from the start, and the night of the closing has already fallen. The header comes back with no movement, and on the page of thanks the hands have already let go.

### Without a GPU
The page is an ordinary one, and each scene shows the picture it ends with (`Still.jsx`, that nobody else sees nor downloads). The three of «Manos a la obra» go from one side of the screen to the other, because that is where the arms come from, with the words in the room the hands leave them and the same short notes; on a screen that stands they go under the words, with a picture of their own. The three phases have one each. They are taken from the scene itself, in black, asked for less motion and with no words on it. If a scene changes, its still is made again (`public/assets/lab/encuentro/act-*`, `light-*`). «Cuatro campos» has one for each characteristic (`fields-*`), on its colour and with nothing written, except the one that writes a word, that is made in both languages; the fields still open and change places. The integrations need no still: their ways are an SVG in the page, from the same figures and in the same colours (`integrations/calm/plain.js`), and so are their three drawings. Nor do the sixteen products of the industries, the discs, or the footer. The hands of the closing are then two pictures of 51 and 66 kB, taken from the scene of the opening (`close-robot`, `close-person`), with the symbol drawn between them (`closing/touch.js`). The results show the last picture of each scene, in greys, with all of their words (`moving.webp`), and the night grows as a circle, that the styles draw.

---

## 8. The sections

Each one has a page of its own in the lab, that ends with it, and `/` has them all. What the ways that were not chosen looked like, and why they were not, is in [BRIEF.md](components/lab/BRIEF.md).

### From the opening to «Why NeuralBI»: «Manos a la obra»
**1. Manos a la obra** (chosen) (`work/`), at `/lab/encuentro/1`. The three reasons and their words are the site's own (`t.manifesto`). The fingers touch and the symbol comes loose into its 218 blocks, and the same two hands build with them. The robot finds the data that a case is missing and completes it; both meet at week 8 of 13; the person taps a panel that answers. With the opening it is 7.7 screens.

**Why this one, of three.** It is the only one where the reason and the picture are the same thing: it does not illustrate that the agents work on the client's data, it shows them doing it. It also leaves the site a vocabulary (two hands and a set of blocks) that the next sections go on with. Its price is its length.

### «Cómo entregamos, en tres fases»: «Plano, obra y luz»
**1. Plano, obra y luz** (chosen) (`phases/light/`), at `/lab/encuentro/fases/1`. The three phases and their words are the site's own (`t.methodology`). This is what the two hands do together, and it is where the site says who does what. It was chosen on 2026-12-24 (*«Para este caso me quedo con la 3»*), and on 2026-12-26 it was moved to right after «Por qué NeuralBI», with another way into it (*«que la transicion […] sea diferente»*). It is the same symbol three times, one to a phase, all in sight at once: a plan, a work half done and one that is lit. 2.5 screens at 1440×900 and 3.1 at 390×844.

| | |
| :--- | :--- |
| **1. Auditoría y Diagnóstico** finds what holds the rest back and draws the plan | The robot taps the five pieces of a symbol that lies down, one by one, and each one answers |
| **2. Arquitectura y Desarrollo** builds | It stands up the pieces of the second symbol, from the lowest to the highest, so that none has to go through another. It never lets go of the fifth: that one is the work still to be done |
| **3. Despliegue y Escala** hands it over | The person stands the third one up all at once, by its top, and it lights up from its base |

Over a phase, the light goes to it and it does its work again; a press on it, or on its name, does the same, and with the keyboard they are three buttons. `#protocol` leads to the title.

**The go-ahead («El visto bueno», `phases/light/fall.js`).** The last reason is that people adopt it from day one, and what they do on the panel is say yes: from there on it is the work that is told. So the way is one gesture, and the title says what it has done, *en tres fases*, as the board breaks in three.

| Of the way that the page takes it | |
| :--- | :--- |
| 0 to .12 | The finger goes to the end of the tick, wherever it was, and the panel draws the tick from under it (`TICK`, `SPOT`) |
| .15 | The board begins to fall. It goes as whatever falls: `1 − t^2.3` |
| .42 | The finger lets it go. Until then it is on the block, about 3 mm into it at the most, as in any press |
| .42 to .69 | The title comes on, where the words of the panel were. On a tall screen it waits until it is over the board |
| .76 | It is on the floor. From here the clock takes it: the blow and the break. It does not bounce |

- **It is rigid, and turns on its own foot.** In the first version it bent as paper does. A board of blocks is heavy, and a thing that bends has no weight. Whoever looks goes up a little and round it meanwhile, and that takes it from standing to lying in one move.
- **It breaks by a crooked line** (`CRACK`, in `phases/light/plan.js`) into 68, 68 and 82 blocks, that is a symbol each and, for the last one, its base. The three come apart first and slide after, so that no tooth goes through another: there is never less than .02 of a block between them.
- **Going back up the page** it is whole again before it stands, and it stands up as it fell.
- **With less motion** there are two stills, the panel with its finger and the board on the floor, broken.

**What it has.** On a computer the three phases are read without moving, one beside another. It says who does what in one look: the robot is over the first two, and the person's hand is on the one that is lit. **What it costs:** its symbols are small, and on a phone they are seen one at a time.

Measured at the nine sizes: nothing written is under 4.5:1 (5.9:1 at its weakest), bright Volt is at its most on the panel before it falls (5.6 % on a wide screen and 7.3 % on a tall one), and it goes at 144 pictures a second on a laptop with a good graphics card. It has not been seen on a real phone.

### «Servicios en Power Platform»: «Cuatro campos»
**1. Cuatro campos** (chosen) (`services/fields/`), at `/lab/encuentro/servicios/1`. The four products and their words are the site's own (`t.arsenal`), except the line under the title, that the client asked to have in one: *Cuatro productos, a su medida.* (`FIELDS_LEAD`; it fits in one line at 320 px). The names of the characteristics and the sentence of each are in `FIELD_WORDS`, and wait for the client's approval. It goes after the phases.

**The idea.** Each product is a field of its own colour, and whoever visits opens the ones they want. Nine ways of telling this section had been built and none stayed. On 2026-12-26 the client said what the published one has that they did not: *«no se muestra un dashboard falso con datos de una representaicon en especifico, sino que cubre cada punto o permite abrir cada zona para ver las caracteristicas diferentes […] Sin mockups definitivos»*. So here what is drawn is how a characteristic works, with no figure, no name and no finished screen of anybody.

**Each product moves in its own way**, and that is how they are told apart without reading:

| | What it is made of | Its four drawings |
| :--- | :--- | :--- |
| **Power BI** (`scenes/powerBi.js`) | Dots. A figure is many of them, and what is told is how they gather | **Modelo semántico**: one figure in the middle, and six reports that show that very one. **Direct Lake**: a report that goes over the data as a window, and in it the dots stand up as bars; the data never move. **Seguridad por fila**: who looks changes, and with them the rows that can be read. **Narrativa con IA**: the trend falls, and what drops from it writes *porque* |
| **Power Apps** (`scenes/powerApps.js`) | Blocks that fit and snap | **Canvas y model-driven**: a screen that is pulled by its corner from phone to desk, and everything in it finds its place. **Componentes React**: the standard square does not go into the gap; one is cut for it, and the whole wall comes to life. **Dataverse y APIs**: what one system says goes into the base and comes out in the shape of each of the others. **Sin conexión**: the signal goes, the work piles up in order, and it all goes out at once when it is back |
| **Power Automate** (`scenes/powerAutomate.js`) | Tracks, and something that goes along them without waiting | **Flujos en la nube**: one thing arrives and twenty tracks run together. **RPA**: a pointer fills in an old form, and from farther away there are fifteen at it. **Minería de procesos**: the work piles up at a narrow place, the glass finds it and it opens. **Reintentos**: the gate is shut, it goes round with more and more room, and gets through |
| **Copilot Studio** (`scenes/copilotStudio.js`) | Drops that part, stretch and melt into one another | **Respuestas con fuente**: the agent takes a line out of a page, and each keeps the other's mark. **Acciones**: what it says turns into switches, and it turns them on. **Orquestación de agentes**: a job comes in, the coordinator parts into six, each does its own, and what goes out is whole. **Límites**: a skin that takes in what is allowed and pushes back the rest |

**What the pointer does is true of each one.** Whoever pushes a dot of the figure pushes it in the six reports; carries the report over the data; chooses who looks by the row they point at; moves the day the trend falls; pulls the screen by its corner; turns the pieces of the wall; chooses which system speaks; cuts the signal; fills in the forms, all at once; carries the glass; keeps the gate shut; takes a page out; turns a switch; leans the agents towards them; and tries to get through the limit, that gives way and does not open. A press has any of them told again: the pieces go back to where they began, and in *Flujos en la nube* and *Orquestación de agentes* another job comes in.

**How it is painted.** One canvas for the whole row and three small programs: the ground of a field and its plates, the pieces, and the drops that melt. The page says where everything goes, and the engine (`services/fields/engine.js`) reads those boxes and gets there by itself; the words are HTML over it. Each drawing is a function of the time and of the pointer, that is told how much room it has, and it fills it standing or lying. The engine is a chunk of its own, fetched when the row is a screen and a half away.

**What was measured** on 2026-12-26, on the build, at the nine sizes and in both languages, shut and with the fields open: the weakest text is at 4.6:1, nothing is cut and nothing goes over the edge. The section is 1.1 screens on a computer, 1.3 on a phone and 1.8 on the smallest one; it does not grow when a field opens. Three graphics engines paint its sixteen stills alike (.01 % of the pixels). **What it costs:** opening one thing among four is a known gesture, and what makes it this site's own is what is drawn inside. It has not been seen on a real phone.

### «Integraciones con sus sistemas»: «Horizonte»
**1. Horizonte** (chosen) (`integrations/calm/`, and `ways/horizon.js` for the way in), at `/lab/encuentro/integraciones/1`. Chosen on 2026-12-27, in light, and approved on the 28th (*«Excelente como quedo integraciones, me gusta»*). It comes up as the edge of a planet: a hair of light with the four colours of the fields, that opens and gets straight until it is day (`#eceee6`). It goes at the pace of who looks: it waits with the circuit laid until the symbol is in sight, and who arrives by an address or by the menu finds it done.

Over it there is only its title. What was said under it, the names of the systems and of what is made, is read in the drawing itself. In its place, under the plate of the symbol, where all the data go through, is the answer to what everyone asks there: *Todo corre dentro de su tenant de Microsoft. Sus datos no se comparten con modelos públicos de IA.*

**What is made at the ends has to be understood.** Each system has its own three (*«que muestren tableros, distintas apps y distintos agentic flows de acuerdo a cada hover sobre cada sistema»*), and no two of the eighteen are laid out alike:

| | The board (`boards.js`) | The app (`apps.js`) | The agent (`flows.js`) |
| :--- | :--- | :--- | :--- |
| **SAP** | The warehouse from above, stock that falls to the point of order, and what runs out first | Three boxes on their shelf and a phone that scans them | Three suppliers compared at once, and one that stays |
| **Oracle** | From income to profit in steps, and what is left to close | The bank and the books, two lists joined by lines | A glass goes round the entries until one does not add up |
| **Salesforce** | A funnel of dots, that pile up where it is slow | Accounts on a board, and one that is dragged to its stage | A decision with three ways out, and the message it writes |
| **HubSpot** | Areas for each channel, and the best hour of the week | A calendar where a campaign is moved to another day | Three versions that compete, and one is kept |
| **Azure SQL** | Four tables with how they move and how they are | A list that is edited in its own cell | A query with its mistake, and the same one put right |
| **Fabric** | Loose shapes that get in order and end up as bars | A catalogue where something is certified and shared | One that shares out a question and three that answer |

**The Three Seconds Rule.** Whoever looks at one of these for three seconds can say what it does. If it needs its line to be understood, it is drawn again.

They tell one story at the same time (`turn.js`), and there is still nobody's figure in them (The Mechanism Rule): no scale, no amount and no month.

**The paper kit** (`encuentro/paper/`) is what they are all drawn with: a drawing is a function of the second it is at that gives back a list of shapes (`sheet.js`), the letters are measured before they are written (`type.js`), and the parts are the same everywhere: the icons of the site, white cards, chips, a pointer, a phone and a tablet (`parts.js`, `charts.js`). Nothing written in them is under 11 px on any screen.

**The symbol is a live 218-block nucleus (`integrations/calm/engine.js`).** On its dark ink plate (`#0e110c`), the 218 blocks no longer pulse uniformly: as each accelerated packet of the active system hits the calibrated entry port, the intake blocks briefly absorb the active system's colour, a directional processing wave sweeps from emerald through Volt (`#c6ff34`) to warm white (`#fbffe6`), and the three exit ports pulse Volt into Reports, Apps and Agents. When a saved or approved check races back along its luminous Volt trail, a reverse shockwave sweeps across the 218 blocks before landing on the originating system card. Going over any of the three cards at the right puts it before the other two; what can be pressed are the six systems.

### «Soluciones por industria»: «Un caso»
**1. Un caso** (chosen) (`sectors/story/`, and `products/`), at `/lab/encuentro/industrias/1`. One problem for each industry, told on an axis with the four icons of Power Platform. Each stop is what a product does, and it is told while that product works. A wall of tiles brings it. On 2026-12-28 it was chosen among five, with conditions: *«Me quedo con un caso, pero que no muestre horas, que el storytelling sea diferente, necesito que cuides la integracion el con resto de la pagina […] asegurate de incorporar una transicion interactiva y creativa entre ese flujo de integraciones y este de industrias»*, and *«retira tambien este texto debajo de los industries»*, of the line that told what the case was. It is the only one that said why the four are needed together, that is what NeuralBI sells.

**The sixteen rich products.** Each one has the presentation of its kind, and none of them looks like another: a control board of four countries, a truck that fills up pallet by pallet, an invoice beside its customs form, a map where a route changes, a credit file on a phone, a net of accounts, a line of machines with the heat of a pump, a preform measured under a glass, that same pump part by part, a return on a phone, an agreement that is corrected line by line. The words of each industry come with its four products (`words/industries/*-products.js`).

**The One Case Rule**, here: the four products of an industry tell **one case**, and its figures are the same in the four. It is not announced: neither a line that says what the case is nor the hour of each thing, that were taken out because they were asked for so. What ties the four are the figures, and the words that go from one sentence to the next. Logistics is order 4821, twenty-four pallets of resin from Monterrey to Bogotá; finance, application 2231, for twelve million; the plant, work order 5531, a bearing; retail, a raincoat in a week of rain. A test adds them up (`test/lab/encuentro-products.test.jsx`).

**The Wall Asks Rule.** Between the integrations and the industries there is a wall of tiles that turn over, with the four industries drawn on it (`sectors/story/wall.js`, `tiles.js`). It asks which one is yours before it shows anything, and it opens from the one that is pressed. Whoever does nothing sees it go on by itself, and whoever has no pointer, or does not want motion, finds the products there. It never has nothing under it: the axis is in sight while it asks, and it opens at once when 16 % of it has left by the top, because whoever goes on without choosing has already answered. *Why:* on 2026-12-28 the water that joined the two sections was taken out (*«no quiero que sea con el flujo»*). A stream had already told the integrations, and here it said the same again. The tile is the block of the symbol, turned over: it is of this site, and it is not used in the section before.

**The No Hours Rule.** The axis has the icons of the four products and what each one does, and never the time of day. *«me gustaba como estaba antes el tema de los iconos de power platform en el eje horizontal, solo que no lo queria con las horas»*.

**The Night First Rule.** Nothing under a section is lit before the section above it is. Whoever goes down faster than the integrations are laid finds the night going on, never the industries in daylight (`integrations/calm/joint.js` is where one tells the other). *Why:* it was seen that way, and it broke the only transition that the page has from black to light.

**The products are built with one kit, that comes first and once** (`products/index.js`). If each industry brought its own copy, its styles would win over those of the products that were already there, and their panels would come apart as one goes from one industry to another.

**What was kept from the mockups of the home:** the story of each one, and how much there is in them. **What was not:** letters of some 6 px, a palette for each and a mono for every word.

**The Proposal Rule.** Every product ends with a proposal and a button that a person presses, in ink until then and in its colour afterwards. *Why:* what the company says is that the machine does the work and the person decides, and here it is seen sixteen times without being written once.

**The Rich And Read Rule.** It takes the place of «two or three pieces», that made them too simple. A product can have as many panels as the real thing would, on three conditions: nothing written is under 11 px, there is one colour, on what the story is about at that moment, and everything else is grey. In a narrow place what goes is whole panels, never the size of the letters.

**The sample says so.** Figures are needed here, because a report without them is not one. They are few, round, add up from one product to the next, belong to nobody, and *Datos de ejemplo* is always under them. They have days and never hours, and the bar of a phone has its signal and its battery and no clock. The coasts of the map of logistics come from Natural Earth, that is in the public domain.

The four headlines and their texts were approved on 2026-12-27. The sixteen sentences of the stories (`story`), the notes, the «today» of each product and what is read inside them wait for the client's approval (`words/industries/`).

**The board of ten ideas** (`/lab/encuentro/industrias`, `encuentro/industries/`) has the mockups of the home of before in ten frames. It is only of the lab, and it is there still. In it the mockups take these colours by **The Daylight Paper Stage Rule**: paper `#f1f3ee` and white cards, ink `#0c110d`, emerald `#0b7444` for what goes well, a graphite `#0e110c` edge on tablets and phones, and Volt on the one action of each screen.

### «Lo que cambia en su empresa»: «Tinta animada»
**1. Tinta animada** (chosen) (`results/moving/`), at `/lab/encuentro/resultados/1`. On 2026-12-28 the figures went out because they were not real, and that same day the client asked for a bento in their place. Twelve were made in three rounds: five in full colour, that were *«demasiado saturados»*; five in one tone, of which two were kept; and those two again. On 2026-12-29: *«Me quedo con Tinta animada, borra los otros bentos»*. The other eleven were deleted; where their copy is, in [BRIEF.md](components/lab/BRIEF.md), point 6 quater. On 2026-12-30 the bento was a list for a few hours, because a tool that looks for the habits of a template said so, and it came back the same day: *«sí quiero que lo mantengas, me parece un falso trigger de slop»*. It is not to be taken apart again.

It says six things (`words/encuentro-results.js`), and each one was already said by the site: one figure for everyone, nobody copies data by hand, an agent that does the task, the team uses it from the first day, in production in 2 to 8 weeks, and the data stay in the tenant. Each has a scene of 2.8 s printed live in black dots, that does what its words say: a slab with a ball on it brings three bars to one height; sheets go by themselves from one pile to the other; the finger of the robot ticks the tasks that come; the hand of the person presses the button and it answers; a calendar goes from two weeks to eight; a ball tries to leave the padlock and cannot. The disc behind is filled with Volt, dot by dot, from where the pointer came in. Each card says its advantage with an example (*Ventas y finanzas abren reportes distintos y ven la misma cifra.*), short enough to leave the picture its room at any width. It carries no sample data and no figure of anybody.

**The Still Until Touched Rule.** Once they are printed, nothing in the results moves by itself. Every picture is finished; the one that has the pointer over it (or a finger, that taps it) plays its scene (`useHover.js`, `quiet.js`, that paints only while something changes). *Why:* *«las animaciones deberian de hacerse solo con el hover para no marear al usuario»*. It also means that whoever never touches it has lost nothing. The scenes begin and end in the same picture, so while the pointer stays on a card its scene waits 0.9 s and is played again. When the pointer leaves, it goes back to rest.

**The One Tone Rule.** A section has ink, paper and the greys between them, or one hue and its shades. Volt is one small thing, where the pointer is or on what has just been done. *Why:* what makes the two pictures that were sent as an example look expensive is what they leave out.

**The Printed Film Rule.** The scenes are worked out beforehand, in space, with the hands of the site, and kept as films in greys: above, the tone; below, what of it is solid. The dots are printed over them in the page (`reel.js`), at the size of the screen of whoever looks, so the ink is as sharp as the letters and never a video with dots in it. *Why:* a film with the dots already in it goes soft at any other size, and weighs several times more.

Ink `#0a0b08` on `#ffffff`, the disc `#e4e7dc`. Dots at 45°, 3 px apart (2.5 on a phone), in step with the points of the screen so that they make no bands. A hand that comes in by an edge ends in dots that get smaller, never in a cut. Films of 448×896 at 30 pictures a second, 84 pictures, from 33 to 120 kB each, 315 kB in all, that are fetched when the section is near; at rest, `moving.webp` (92 kB). On a phone the first card is 448 px high and the others 208. From 1180 px down the pictures of the wide cards take 72 % of their height and not 86, because the words need more lines.

**Nothing is painted behind the page.** The hands of the opening stay in one picture that is stuck behind all of it. They stopped only once the four fields were over them, and whoever came by an address further down, or by the menu, never made that happen: the scene went on being painted under everything. Since 2026-12-29 it also rests when the row of fields has gone up off the screen (`past`, in `services/fields/landing.js`), and going back up to it finds the fields finished.

### What was proposed before: «El blueprint»
*«creo que va a ser mejor eliminarla, quiero que me sugieras una seccion de reemplazo […] ya que las cifras mostradas no son reales»* (2026-12-28). The section of the figures is not in this site, nor in its menu.

**1. El blueprint** (`blueprint/`), at `/lab/encuentro/blueprint/1`. The first thing that whoever writes receives: the document that the site already promises in 5 business days. Its four sheets are on the table, *Su plataforma, hoy*, *Qué la frena*, *Qué construir* and *Alcance e hitos*, and each one can be read. «Tinta animada» took its place, so it is on no page. It is kept until the client says whether to use it somewhere else or to delete it, and whether these are the sheets that are really handed over.

**The True Or Nothing Rule.** Nothing on this site says that something happened if it cannot be shown to whoever asks: no percentage, no number of clients, no testimony. In its place goes something that the visitor can check: what they get, when, and what it looks like. *Why:* the person who signs asks where a figure comes from, and one that has no answer takes away the trust that all the rest has earned. When there is a case with the client's name and permission, it goes here.

### The questions, answered where they come up
Since 2026-12-30 the page has no section of questions. Each of the four was asked because something was missing in the place where one thinks of it, and there it is said now:

| The question | Where it is answered |
| :--- | :--- |
| What Power Platform is | Under the title of the services: *Cuatro productos, los mismos datos.* The four fields say the rest |
| How NeuralBI is not like other firms | Under «Por qué NeuralBI» |
| How long a project takes | Under «Cómo entregamos, en tres fases» |
| Whether the data are safe | In the integrations, under the plate that all of them go through |

**The Answered In Place Rule.** A doubt is answered where it comes up, in the sentence that is read there. If a list of questions seems to be needed, a section is not saying what it should.

**1. Cuatro discos** (`questions/`), at `/lab/encuentro/preguntas/1`, on no page and kept. Chosen on 2026-12-28 among three prototypes (*«Para preguntas me quedo con discos»*). Each question is a disc with weight. They fall and one opens by itself. The one that is open grows until its answer fits, and pushes the others away.

What is written in the search makes the disc that has more to do with it grow, and Enter opens it. If none does, *Escríbanosla* takes the question to the form of the closing, already written. The questions and answers are the published ones (`t.faq`); the short names and the words of the search are new (`words/encuentro-questions.js`).

**The Read First Rule.** A thing with weight is for playing, and an answer is for reading: the open disc cannot be dragged by its text, and nothing written is ever turned. With the keyboard they are four buttons in order.

### «Cierre y formulario»: «Se tocan»
**1. Se tocan** (chosen) (`closing/`), at `/lab/encuentro/cierre/1`. Chosen on 2026-12-28 (*«para el cierre y formulario me quedo con se tocan»*). It ends as it began. Night falls over the light ground, printed in dots, and the two hands of the opening come in with the symbol between them, with only its middle lit. What the visitor writes puts its blocks, from the middle out, and brings the hands nearer. On sending, both touch it and it lights up whole.

Its words say what the opening does not: what whoever writes receives and when. *En 5 días hábiles tiene el blueprint de su proyecto.* The form stands on the black itself, with no box around it.

**The Same Hands Rule.** The hands are the ones of the opening, alive: the same engine, skin, dots and light (`world.js`, `closing/meet.js`, `closing/fill.js`), and the light of the symbol falls on them as it fills up. *Why:* until 2026-12-28 they were two pictures that moved, and it showed: *«Mejora el look visual de los brazos en la parte del formulario, no se ven igual de bien que en el hero ni en la otra seccion»*. It is the one place after the phases with the scene in space, and it does not move with the scroll. The pictures are only for where there is no graphics card. The words, the fields and the errors are the published ones (`t.footerCta`), and it goes to the same address and to the same page of thanks.

**The Theirs Fills It Rule.** The symbol is filled by what the visitor writes, never by itself. *Why:* it says that the thing in the middle is made between two, and that one of them is whoever is reading. An empty symbol is not a mistake: it is the invitation.

### The footer
*«manten el footer actual, la forma, la animacion del logo, la palabra al final, retoca y mejora ciertos elementos de diseño ademas de la transicion ahi, tambien el look del logo […] Pero no hagas cambios sobre la base actual»* (2026-12-28). So this site has its own (`foot/`), and the footer of the published page is as it was.

| | What stays | What is better |
| :--- | :--- | :--- |
| **The hill** | Its curve | It rises over the ground of the closing itself, with no band between the two; it is printed with the blocks of the symbol, and has a rim of light that is strongest at its top |
| **The living mark** | Its animation, at the top of the hill | It is larger and sits on the hill, and where it comes apart its shape stays there, quiet, so the top is never empty. Each time it is whole, its light goes down both sides |
| **Where to go** | Four columns: twelve guides of Microsoft, the legal pages, the mail and LinkedIn | One line: the legal pages, the mail and LinkedIn (2026-12-30) |
| **The word at the end** | NeuralBI, from side to side | It is drawn by a line when it is seen, and is full of blocks: the light of the mark ends its way there, and the pointer lights the ones it goes over |

### The whole page
`/` is `encuentro/Site.jsx`: the header, everything from the opening to the footer (`encuentro/Whole.jsx`) and the notice, with nothing of the lab in it. The pages of the lab that go down to the footer use the same `Whole`, so there is one page and not two that have to be kept alike. The lab asks search engines to stay away, and nothing on the site leads to it.

Measured on 2026-12-29, on the build: 625 kB the first screen and 1.2 MB the whole walk (of JavaScript, 212 kB as `next build` counts it: 12 over the limit of `DESIGN.md`, section 8); the headline is there in 1 s on this computer and in 1.1 with a quarter of its processor; the page moves by .003 of a screen while it loads; and with the motion paused, or a scene out of sight, nothing is painted.

### The rules that came out of it

**The Mechanism Rule** («Cuatro campos»). A drawing shows how a characteristic works, with nobody's figures in it. Two checks: cover its name, and somebody who knows the product says which one it is; and nothing in it can be read as data of a company. The only word that is drawn is *porque*, that is what an explanation begins with.

**The One Family Rule.** The four drawings of a product are made of the same thing and move in the same way: dots, blocks, tracks, drops. A new characteristic keeps to its family. *Why:* sixteen drawings with sixteen inventions are a drawer of icons; four families can be told apart from across the room.

**The Same Pieces Rule.** Nothing appears or fades where something else could become it. A drawing that takes the place of another is made of its pieces, and one that changes size is the same one all the way. Words never go with them: they wait, and come in when the pieces have gone by.

**The True Answer Rule.** What the pointer does in a drawing is something that its characteristic does. If it only made it wobble, it is left out.

**The No Crossed Lines Rule** (the integrations). Two ways never cross, whichever system is being told and at any size: the ones that bend to the same side do it one after another, first the ones nearer to where they go (`integrations/calm/lines.js`). Where six things join, a crossing is what makes a diagram look like a tangle, that is the very thing NeuralBI takes away. A test looks for one at four sizes.

**The Own Way Rule.** What comes from a system keeps to its own part of every way and ends in seats that are always its own. Nothing is sent to the first free place. *Why:* it is what lets one source be followed to the end, and it is true: a report knows where each of its figures comes from.

**The Understood At A Glance Rule** (the integrations in daylight). Whoever sees a drawing for three seconds with its name covered has to be able to say what it does: *it updates*, *somebody saves it*, *it asks for permission*. Shapes that become other shapes are pretty and say nothing. *Why:* *«no hacen mucho sentido las de reportes y agentes»*, of drawings that kept every other rule in this file.

**The Two-Tone Mark Rule** (2026-12-27). The central 218-block symbol in `integrations/calm/engine.js` (and its CSS fallback in `Calm.module.css`) renders strictly in the brand's own two-tone split from `PIECES[piece].volt`: `#c6ff34` Electric Volt on pieces 0–2 (diagonal spine and left/right vertical dumbbells) and `#ffffff` pure white on pieces 3–4 (upper-right and lower-left branches), never monochrome lime. *Why:* *«que el logo tenga los colores de la marca y no todo sea verde lima… y que según el hover de la herramienta las animaciones mostradas en el panel derecho cambien».*

**The Same Breath Rule.** The picture and the sentence say the same thing at the same moment. While something happens, the words that name it light up, and they stay white once it is done. They are pieces of the site's own text, letter by letter and both read one clock (`services/telling.js`). Nobody needs them lit to read the sentence.

**The It Answers Rule.** Whatever looks as if it could be pressed, can be: with the pointer, with a finger and with the keyboard, and it answers with something that is true of the case. If it does nothing, it is not drawn as a button.

**The Never Empty Rule.** There is always a picture. One stays until the words of the next are over it, and the next is there before it goes. If the page goes by and there is nothing but black and words for more than a moment, somebody will think it is broken.

**The Told Once Rule.** A story begins when there is room to see it, is told once and stays at its end, with everything that explains it in sight. It is told again only for whoever asks, and then it first undoes what it did. With several in sight they take turns. A picture that is paused, or still for who asked for less motion, is already at its end.

**The Last Hand Rule.** The last thing that happens in a story with hands is the person's. The robot does its part, lets go and leaves by where it came from, and what it made stays lit with whoever it was made for.

**The No Crossing Rule.** Blocks do not go through each other. Of any two on their way, the one that was more to a side gets there more to that side (`phases/untangled.js`). They leave from the foot, the group opens out by 35 %, and half way each one is 38 % smaller. Going back up the page they take the same way.

**The Words Wait Rule.** Whatever flies across the place of a text makes the text wait. The title comes on when the last block has gone by, and nothing is read before the title. On a tall screen the title of the phases goes up over the panel, so it is gone before it gets to it (`clearOf`, in `phases/rest.js`).

**The Out Before the End Rule.** Whatever holds on to the screen goes out before the end of its section gets there, from the foot up, and what can be pressed in it leaves the tab order as well (`lastLight`, in `work/boards.js`). Nothing is ever cut by an edge.

**The Order Shows Rule.** What a story ends with has to look more in order than what it began with: whole columns, a path from one end to the other, bars that grow. Lit blocks with no order are read as noise, however exact they are.

**The Weight Rule.** What falls, falls whole: it does not bend, it turns on the edge it stands on, it goes faster and faster and it stops at once. The page makes it fall and can stand it up again; the blow, and all that it shakes, goes on by itself. It breaks on the floor, never in the air, and its parts come apart before they go anywhere. *Why:* the first board that lay down bent like a sheet, and nobody could tell what it was made of nor why it fell (`phases/light/fall.js`).

### What the ways that were not chosen taught
Nine ways of telling the services, five of the integrations, five of the industries, two of «Por qué NeuralBI», two of the phases and eleven of the results were built and are gone. These are the reasons, that hold for what comes next:

- **Glass in isometry looks unfinished.** Plates with a line of light around them, that float with a glow under them, were turned down twice (*«parecen AI slop»*). What is a screen is drawn as a screen, from the front, and finished.
- **A dashboard with the figures of one invented company does not sell.** In the services the visitor wants to open each characteristic and see how it works. A whole product, with its figures, only has its place where one case is told, and there it says that it is a sample.
- **Two or three pieces are too few.** The products of the industries were *«muy sencillos»* until they had as many panels as the real thing.
- **Three seconds.** Shapes that turn into other shapes are pretty and say nothing: whoever looks has to be able to say what a drawing does.
- **All the colours at once are a bombardment**, twice over: in the integrations and in the results.
- **What moves by itself in every card makes people dizzy.** In a grid, only the one under the pointer moves.
- **A transition does not repeat the one before.** The water told the integrations, and in the industries it said the same again.
- **A wire goes from edge to edge.** From the middle of a card to the middle of the next it looks like a piece of loose string.

### How one section goes on from another
`work/engine.js` takes `sequels`: what the panel's blocks do next, on the same canvas and in the same light. Each one says where they are in every picture (`block`), how they are seen (`view`: the lamp, the floor, how near) and how far the change has gone (`gone`). Each story is in a `plan.js` with nothing that draws: it can be asked about any second, and that is how a still is made and how `test/lab/encuentro-phases.test.jsx` and `test/lab/encuentro-fall.test.jsx` go through all of it.

They are not part of the first load. A page gives the function that brings its engine (`() => import('./engine')`), and it is called once the opening has been on the screen for three seconds or the page has left it. Until it comes, the words of the section are read over black, one at a time, and whatever the page says to it is kept for it (`tell`). If it cannot be brought in three tries, whoever has got there finds the page as it is without a GPU. So a page imports nothing from its engine nor from what it draws with.

Two sections in a row are a chain (`chained`, in `work/chain.js`), and it is asked as if it were only one. Each engine is told how far the next one has taken its blocks (`leaves`), and can ask the one before how they were there (`before`); between two ways of looking at them, `seenBetween` goes from one to the other without a jump. Only what can be seen is worked out. An engine can say five things more. `board` and `push`, the first of them: where the panel is while it takes it, and what the finger of the person does on it meanwhile. `frees`: when the hand of the panel has to go, if it is not with the last of its blocks. `stays`: for how much of the way of the next one the blocks are still its own. `along`: how many screens of the page have gone by since it began, that the one before reads as `passed` to keep its last scene in its place meanwhile. The next section is one more engine in that chain, and its page is the one of the last section with `then` (`services/fields/Fields.jsx`). The last engine can also take the hands of the one before with it (`hands`, that is given them) and say when the page covers all of the picture (`hides`): from then on nothing in space is painted, and the graphics card only has the fields to do.

From one picture to the next, as from the fields to the integrations, it is the same with less: the row says in each frame where its fields are, with what light and whether they are whole (`integrations/channel/spill.js`), and the next picture, that begins 30 px over the end of the row, goes on from there. The row does not know who reads it.

Where a section is a picture of its own, as the fields are, two canvases meet. What they share is a small object (`services/fields/meeting.js`): the engine of the blocks moves it on in seconds (`services/fields/landing.js`) and the one of the fields paints as many tiles as have been landed on. Neither knows the other, and either can be late: the blocks do not leave until the fields are ready to take them, and whoever is ready last wakes the other (`tell`, `wake`). *Why:* in a page that stands still nobody else would, and who jumped straight to the section with less motion found it black.

What the phases are made with is in four files: how far the page has gone with them (`phases/rest.js`), a story that goes on by itself, waits and goes backwards when it is asked for again (`phases/story.js`), in what order the pieces of the symbol are put together (`phases/phases.js`) and how a crowd of blocks changes places without crossing (`phases/untangled.js`).

---

## 9. Designing the next section here

Answer these before drawing anything:

1. **Which hand does what?** If it can be automated, the robot does it. If it is a decision, the person does.
2. **What do the blocks become?** One object a visitor names at a glance, built with the same 218.
3. **What was on the screen just before?** That is what this section is made from.
4. **What can the visitor do, and what does it say about the business?** If the section says the same without it, leave it out.
5. **What is left on a phone, in a still and with no GPU?** The words, all of them, in order, each beside a finished picture.

**The Quiet Section Rule.** Two scenes with hands never go one after the other. After a pinned scene comes a section at rest, of about the page's normal height. The hands mean something because they are not always there. It is bent once, since 2026-12-26: «Por qué NeuralBI» and the phases have hands, one after the other, because the client asked for that order. With the go-ahead between them they are read as one story: what people get, their yes and how it is delivered. From «Servicios en Power Platform» on nothing is moved by the scroll, so that the page does not feel endless: each section is about one screen, not pinned, that begins by itself and answers the pointer. The hands come back in the closing, and mean something there because nobody has seen them for five sections.

The vocabulary already built, to reuse before inventing: the poses (all of them in `hand/poses.js`; the person's `palm`, that receives a thing, and `walk`, on two fingers, are in no scene now), the solver that puts a fingertip exactly where it is told (`hand/skeleton.js`), the room a hand takes on the screen (`hand/room.js`), the loose blocks and their floor (`blocks.js`), the symbol lying down, standing up and in five pieces that open like a page (`phases/light/plan.js`), a board that falls and breaks (`phases/light/fall.js`), blocks that go from one thing to the next (`phases/untangled.js`), a sentence that lights up with its picture (`services/telling.js`), a pen of flat pieces that turn into one another (`services/fields/pen.js`), a picture that reads its places from the page and gets there by itself (`services/fields/engine.js`), blocks that land and open into anything that can be cut in tiles (`services/fields/landing.js`), a body that goes along any way, as wide as it is told at each point (`integrations/channel/trail.js`, `integrations/channel/paint.js`), lines that make room for the widest (`integrations/calm/lines.js`), a report, an app and an agent of any size, that are asked for a second of their story (`integrations/calm/drawings.js`), windows, phones, flows and conversations to build any product with (`products/kit.jsx`), tiles that turn over and draw (`sectors/story/tiles.js`), discs with weight (`questions/weight.js`), a scene printed in dots (`results/moving/reel.js`), sheets on a table (`blueprint/`), a symbol that is filled with what is written (`closing/fill.js`) and a page of one screen with the hands (`alone/Alone.jsx`).

---

## 10. Do's and Don'ts

### Do:

- **Do** keep the ground at `#000000` where it is night, and give each screen a single brightest point.
- **Do** build every object of the first half out of the symbol's own blocks.
- **Do** let the robot do the repetitive part and the person the decision, every time.
- **Do** end with what was made in the person's hand, and with the robot out of the picture.
- **Do** make every hand answer the pointer with the lens.
- **Do** say in the page, as text, whatever the picture says, and light the words while it says them.
- **Do** leave every picture finished: at rest, paused, still and on the way back.
- **Do** use the white button for the one action, and glass for anything else.
- **Do** leave one strong colour on the screen, and make it mean one thing.
- **Do** say that a figure is a sample wherever there is one, and make it add up, from one screen to the next.
- **Do** show what the visitor will get, and when, where another site would put a percentage.
### Don't:
- **Don't** show the hands outside the dots, except under the lens.
- **Don't** give the robot a face, a body, a name or a voice.
- **Don't** let the hands shake: it is the consultancy cliché this company is up against. They touch, build and point.
- **Don't** pose the robot above the person as if it gave the orders.
- **Don't** bring in waves, silk or gradients of light, nor a metal rule. The materials are three: dots, blocks and ink, on black, on a field or on paper. A fourth one would make it another site.
- **Don't** draw light around a block. What shines is its face.
- **Don't** use the products' colours outside their logos, their fields and, one at a time, the product of an industry that is made with it.
- **Don't** draw a figure, a chart or a name in a field, or at the end of a line, that could be taken for a client's.
- **Don't** cross two lines, nor end one in an arrow: what joins two things comes out of one and gets into the other.
- **Don't** put a word over a hand, or a hand over a word.
- **Don't** write a result, a number of clients or a testimony that nobody can check.

---

## 11. The seventeen habits of a template

*«En mi web hay 17 problemas de diseño. Arréglalos uno por uno, sin tocar nada más»* (2026-12-30). They are what a page has when nobody has decided it. None of them comes back without a reason written here.

| | What there was | What there is |
| :--- | :--- | :--- |
| 1 | An arrow in every button | None. One only where a link leaves the site |
| 2 | The same header over every section | No two in a row are laid out alike (section 4) |
| 3 | A tick before a sentence | An example of what somebody does. In an app that is drawn, a tick is a task that is done |
| 4, 11 | The results as a bento of six cards | **It stays**, because the client wants it: *«me parece un falso trigger de slop»*. It is the only grid of cards of the page |
| 5 | A section of questions | Each answer is where the doubt comes up (The Answered In Place Rule) |
| 6 | The same round corners in every box | The Pressed Is Round Rule |
| 7 | A closing that repeated the opening, with its form in a box | What whoever writes receives, and when; the form on the black itself |
| 8 | Logo, links in a pill, button | The links at the left, the logo on the axis, and no button while the one of the opening is in sight |
| 9 | (It did not have it.) A colour is always the one of a product or a system | The same |
| 10 | Springs that went past their place | It Brakes, It Never Bounces |
| 12 | Icons of a library | The Own Icon Rule |
| 13 | Words and lists that faded in | Only what tells something moves |
| 14 | A headline nearer to what was over it | The Title Belongs Below Rule |
| 15 | Three deep tones that leaned to violet | Pink and blue, the ones of their logos |
| 16 | Four columns of links | One line |
| 17 | Volt also where it said nothing | Volt is the colour of the logo and stays: the button, the symbol, what is alive. Another colour for the company is a decision of who owns it |
