# PilatesLab: Complete Full Stack Website, Booking & Credit Wallet Build Prompt

> **How to use this prompt:** Copy and paste this entire document into a new Google Antigravity AI chat to build **PilatesLab** from scratch using **Next.js 15 (App Router)**, **Vercel**, **Upstash Redis**, and **Xendit (IDR)**. Every visual token, studio content section, bilingual `ID | EN` translation rule, mobile viewport safeguard, API route, Redis data model, and end to end booking flow is specified below.

## 1. Project Overview, Studio Philosophy & Business Goal

Build a complete, production grade full stack website, interactive booking engine, member credit wallet portal, and studio admin console named **PilatesLab** for a luxury **Boutique Pilates, Yoga & Recovery Studio** operating in Indonesia (flagship Jakarta & Bali aesthetic).

### Brand Positioning & Studio Identity
* **Brand Name:** **PilatesLab**
* **Tagline (EN):** `Move with Precision. Recover with Intention.` *(sub label: `Reformer Pilates · Mindful Yoga · Thermal Recovery`)*
* **Tagline (ID):** `Gerak Penuh Presisi. Pulih Sepenuh Hati.` *(sub label: `Reformer Pilates · Yoga Mindful · Terapi Pemulihan`)*
* **Audience:** Urban wellness seekers, founders, professionals, athletes, expectant and postnatal mothers, and boutique fitness enthusiasts who want small group Reformer Pilates (max 12 beds per studio), grounding Yoga & Breathwork, and science backed Thermal Contrast Recovery (Infrared Sauna & Cold Plunge) inside one calm, architectural sanctuary.
* **Currency Standard:** **100% Indonesian Rupiah (`IDR` / `Rp`)** across the entire application, including all pricing cards, per class calculations, add ons, promo discounts, Xendit hosted invoices (`currency: "IDR"`), printable receipts, credit ledgers, and Admin revenue dashboards. Format every amount cleanly with Indonesian dot thousand separators (for example: `Rp 295.000`, `Rp 1.650.000`, `Rp 3.850.000`).
* **Language Standard (Persistent Global `ID | EN` Toggle):** Support complete **Bahasa Indonesia (`ID`)** and **English (`EN`)** switching across **every single page** (Public Website, Schedule, Checkout, Member Portal, and Admin Console). The selected language MUST persist seamlessly across all route navigations and full page reloads.
* **Strict UI Copywriting & Punctuation Rule:** **NEVER use em dashes, en dashes, or unnecessary `-` symbols anywhere in rendered website copy, headings, labels, buttons, tooltips, or notifications (in both EN and ID).** Use clean periods, commas, colons, slashes (`/`), pipes (`|`), or middots (`·`) instead. Write clean spaced phrases in UI text (for example: `Full Stack`, `First Timer`, `Drop In`, `Check In`, `Top Up`, `Add On`, `All Access`, `12 Hour Policy`, `1 to 12`).

### Mandatory End to End Studio Funnel (All 4 Stages Connected Live)
Every stage must be genuinely interactive, state connected, bilingual (`ID | EN`), and persisted in **Upstash Redis** (never static marketing mockups):

```text
Stage 1: Membership Tiers & Class Packs (/ and /memberships)
   ↓  (Selected membership tier, class pack, or intro ritual carried forward in IDR)
Stage 2: Reformer, Yoga & Recovery Class Booking (/schedule and /book)
   ↓  (Interactive Reformer Bed #1 to #12 / Recovery Pod picker + live Waitlist;
       members with credits confirm instantly, or guests carry held spot to checkout)
Stage 3: Class Pack & Membership Checkout (/checkout)
   ↓  (IDR add ons, promo code, digital liability waiver e signature, Xendit IDR payment
       with Sandbox fallback, instant receipt & auto provisioned wallet credits)
Stage 4: Member Credit Wallet Login & Portal (/member/login and /member)
   ↕  (Live multi bucket credit balances, Reformer bookings, 12 hour auto refund cancel engine,
       .ics invites, expiry alerts, guest passes, membership freeze & IDR receipts)
Back Office Operations: Studio Admin & Front Desk Console (/admin/login and /admin)
       (2 way real time sync via Upstash Redis: live check in, waitlist promotion,
        timetable builder, manual credit adjustments, Xendit IDR ledger & bilingual CMS)
```

## 2. Visual Branding & Design System (Inspired by `https://moonstudio-pilates.rezerv.co/`)

Replicate the exact serene tonal DNA, earthy oat and taupe palette, flat architectural hierarchy, pill geometry, and warm boutique luxury feel of **Moon Studio Pilates**, elevated into a full flagship Pilates, Yoga & Recovery experience.

### Brand Vibe & Non Negotiable Aesthetic Rules
* **Vibe:** **Warm Minimalist Luxury / Japandi Tonal Wellness** (grounded, sunlit, architectural calm).
* **Warm Tonal Canvas (Not Stark White, Not Dark Mode):** Anchor the entire website, booking pages, member portal, and admin console on warm oat beige (`#DFD5C2`), layered with dusty camel (`#C9B5A0`) and mocha taupe (`#BB9C84`) surfaces. **Do NOT build a dark mode gym template, neon fitness theme, or sterile clinical white SaaS layout.**
* **Flat Tonal Hierarchy:** Avoid heavy drop shadows. Separate cards and modules through intentional tonal surface layering (`#DFD5C2` canvas vs `#C9B5A0` framing vs `#BB9C84` cards vs crisp `#F6F1E7` inner panels) and generous whitespace. Only the sticky header and floating WhatsApp concierge button carry a subtle ambient shadow (`0px 4px 7px rgba(0, 0, 0, 0.05)`).
* **Full Pill & Softly Rounded Geometry:** All primary and secondary CTA buttons use full pill borders (`border-radius: 80px`). Main cards use `20px` radius, photo cards use `12px`, and nested detail panels or bed picker chips use `8px` to `12px`.

### Exact Color Palette (Design Tokens)

Define these exact tokens in `app/globals.css` and Tailwind configuration:

| Role | Hex / CSS Value | RGB | Usage |
| :--- | :--- | :--- | :--- |
| **Primary Canvas (Warm Oat Beige)** | `#DFD5C2` | `rgb(223, 213, 194)` | Main page background across all marketing, booking, portal, and admin views; nested fact panels inside taupe cards |
| **Header & Footer (Dusty Camel)** | `#C9B5A0` | `rgb(201, 181, 160)` | Sticky navbar (`72px` desktop / `64px` mobile), mobile slide drawer, footer canvas, tonal section dividers |
| **Primary Accent & Card Surface (Warm Mocha Taupe)** | `#BB9C84` | `rgb(187, 156, 132)` | Primary solid CTA buttons, membership & package outer cards, timetable class rows, active accent pills, filter bars |
| **Soft Cream Lift (Portal / Inner Panel)** | `#EDE5D6` & `#F6F1E7` | `rgb(237, 229, 214)` | Crisp readable form inputs, checkout cards, invoice receipt panels, and member/admin data panels while staying 100% warm tonal |
| **Deep Espresso Accent** | `#5B3415` | `rgb(91, 52, 21)` | Circular brand emblem, editorial serif highlights, premium badge accents, active focus rings, warm hover depth for `#BB9C84` |
| **Primary Ink & High Contrast Accent** | `#000000` | `rgb(0, 0, 0)` | Primary headings, body text on oat/taupe surfaces, outline button borders, active timetable date pill background, mobile sticky bar |
| **Pure White & Inverted Photo Ink** | `#FFFFFF` & `#010101` | `rgb(255, 255, 255)` | Text on `#BB9C84` solid buttons, text on dark photo overlays, inverted white CTA pills on hero photos (with `#010101` ink) |
| **Muted Text Opacity Scale** | `rgba(0, 0, 0, 0.65)` & `rgba(0, 0, 0, 0.50)` | Opacity based black | Sub labels, class durations, remaining spot counts, footnotes, helper text (matches Moon Studio's tonal opacity pattern) |
| **Photo Scrims** | `rgba(1, 1, 1, 0.30)` (hero) & `linear-gradient(transparent 0%, rgba(0, 0, 0, 0.65) 100%)` (cards) | Translucent dark overlay | Guarantees AAA contrast for white text layered over warm studio photography |
| **Borders & Hairlines** | `rgba(0, 0, 0, 0.12)`, `#EDEDED`, `#C4C4C4`, `#FFFFFF` (footer rule) | Subtle structural strokes | Clean card edges, form fields, timetable dividers, and footer separators |
| **WhatsApp Concierge FAB** | `#40C351` | `rgb(64, 195, 81)` | Floating bottom right WhatsApp inquiry pill (`#FFFFFF` icon & label) |
| **Warm Semantic Status Tokens** | `#2E6F40` / `#E3F2E7` (Confirmed / Available), `#9A5B13` / `#FBEED7` (Waitlist / Expiring Soon), `#9E2A2B` / `#F9E4E4` (Full / Late Cancel / Expired) | Earthy muted tones | Reformer bed availability, credit expiry badges, Xendit payment statuses, and attendance check ins |

### Typography System (Load via `next/font/google`)
Mirror Moon Studio's geometric clarity paired with boutique editorial warmth:

| Element | Font Family | Desktop Size | Mobile Size | Weight | Line Height |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **Studio Wordmark & Editorial Accents** | `Cormorant Garamond`, serif | `26px` to `48px` | `22px` to `32px` | `600` / `700` | `1.15` |
| **Hero Headline (`H1`)** | `Poppins`, sans serif | `42px` to `48px` | `28px` to `34px` | `800` | `1.25` |
| **Section Headings (`H2`)** | `Poppins`, sans serif | `30px` to `38px` | `24px` to `28px` | `800` | `1.30` |
| **Card Titles (`H3`)** | `Poppins`, sans serif | `18px` to `20px` | `16px` to `18px` | `700` | `1.35` |
| **Body & Nav Copy** | `Poppins`, sans serif | `15px` to `16px` | `14px` to `15px` | `400` (`600` bold) | `1.60` |
| **Buttons, Badges & Metadata** | `Poppins`, sans serif | `13px` to `14px` | `13px` to `14px` | `500` to `700` | `1.20` |

### Signature UI Component Grammar
* **Brand Mark:** Minimalist circular crescent & balanced arch emblem in `#5B3415` espresso paired with `PilatesLab` in `Cormorant Garamond` bold (`#000000`), cleanly scaled for both desktop and compact mobile headers.
* **5 Pill Button Variants (`border-radius: 80px`, min tap height `44px`):**
  1. *Primary Solid CTA (on `#DFD5C2` / `#F6F1E7`):* `#BB9C84` fill, `#FFFFFF` text, hover darkens smoothly to `#5B3415`.
  2. *Inverted White CTA (on photo hero & banners):* `#FFFFFF` fill, `#010101` text, hover tints `#F6F1E7`.
  3. *Secondary Outline CTA (on light/oat surfaces):* Transparent fill, `1px solid #000000`, `#000000` text, hover fills `#000000` with `#DFD5C2` text.
  4. *Secondary Outline CTA (on photo overlays):* Transparent fill, `1px solid #FFFFFF`, `#FFFFFF` text.
  5. *Active High Contrast Pill (selected timetable date, selected bed, sticky mobile bar):* `#000000` fill, `#DFD5C2` or `#FFFFFF` text.
* **Tonal Package Cards (Moon Studio Inspired):** Outer rounded `#BB9C84` shell (`border-radius: 20px`, `padding: 20px`) containing clean header & IDR price on top and an inset `#DFD5C2` (`border-radius: 12px`, `border: 1px solid #EDEDED`) perk facts box below with clean checkmark icons and full width CTA pill.

### Bespoke Local Studio Photography (Generate inside `public/images/`, Zero Broken URLs)
Generate 5 cohesive, warm graded, sunlit commercial editorial photographs (no embedded text, no watermarks, limewash plaster arches, light oak wood, neutral cream/latte/espresso athleisure):
1. `public/images/hero-reformer-studio.jpg` (16:9): Sunlit luxury boutique Reformer Pilates sanctuary with illuminated warm cream arched walls, rows of light oak wooden Pilates reformers with soft beige/blush upholstery, sheer linen curtains, and terracotta indoor plants.
2. `public/images/modality-reformer.jpg` (4:3): Small group Reformer Pilates session in a serene warm oat toned studio, instructor guiding graceful spinal extension on light oak reformers.
3. `public/images/modality-yoga.jpg` (4:3): Sunlit mindful Vinyasa and restorative yoga space with warm plaster walls, oak flooring, cork blocks, linen bolsters, and calm morning light streaming through arches.
4. `public/images/modality-recovery.jpg` (4:3): Architectural Nordic Japandi thermal recovery suite featuring a warm cedar wood Infrared Sauna beside a sleek stone Cold Plunge tub, travertine bench, neatly rolled beige linen towels, and soft ambient glow.
5. `public/images/studio-lounge.jpg` (16:9): Boutique wellness reception and herbal tea lounge with travertine counter, ceramic matcha cups, folded organic towels, grip socks display, and warm afternoon light.

### Strict Mobile Viewport & Zero Clipping Standard (`320px` to `430px`)
Mobile perfection is mandatory across every single page, modal, drawer, and interactive widget:
* **Zero Horizontal Overflow:** Apply `overflow-x: clip` on `html` and `body`, ensure every flex/grid child uses `min-w-0`, and never use fixed pixel widths wider than `100%` without responsive breakpoints.
* **Header & Bilingual Toggle on Mobile:** Keep the mobile sticky navbar sleek (`height: 64px`) showing only 3 elements with comfortable spacing: (1) compact `PilatesLab` logo, (2) compact `ID | EN` segmented pill toggle (always 1 tap away!), and (3) crisp hamburger menu button opening a full height `#C9B5A0` drawer containing all nav links, `Member Login`, and `Book a Class`. Zero wrapping or cut off text.
* **Touch Targets & Form Ergonomics:** All buttons, tabs, date pills, and inputs must be at least `44px` tall. All text inputs and selects MUST use `font-size: 16px` on mobile to prevent automatic iOS Safari viewport zoom.
* **Timetable & Filters on Mobile:** Render the 7 day date bar and modality filter pills as smooth horizontal snap scrollers (`overflow-x-auto snap-x`, subtle edge padding, zero page widening) with clean single column class cards underneath.
* **Reformer Bed / Recovery Pod Map on Mobile:** Never shrink a wide desktop floor plan into unreadable tiny boxes or cut off the right edge. On screens `< 768px`, render the 12 Reformer beds in a clean centered 2 column studio aisle layout (`Beds 1 to 6` left, central walkway label, `Beds 7 to 12` right) with `48px+` tap tiles, clear legend above, and a safe area padded sticky bottom booking summary bar (`padding-bottom: max(16px, env(safe-area-inset-bottom))`).
* **Tables & Modals on Mobile:** Inside `/member` and `/admin`, convert wide data tables (credit ledger, bookings, invoices, front desk check in rosters) into clean stacked tonal cards on `< 768px` instead of truncating columns. Every modal or drawer uses `max-h-[90dvh] overflow-y-auto` and `w-[calc(100vw-24px)] max-w-lg` so no close button or submit CTA is ever cut off.
* **Portal & Admin Mobile Navigation:** Use a clean sticky mobile tab bar or slide over drawer in `/member` and `/admin` with comfortable padding so users can switch between all wallet and operations tabs effortlessly on small phones.

## 3. Comprehensive Boutique Pilates, Yoga & Recovery Website Content & Section Map

Make the public website genuinely informative and authoritative for prospective wellness members, explaining **what** each modality does, **how** movement and recovery work together, **what to expect** on their first visit, and **why** PilatesLab is worth a recurring membership.

### Global Sticky Header (`#C9B5A0`, `72px` desktop / `64px` mobile)
* **Left:** `PilatesLab` circular emblem + wordmark linking to `/`.
* **Center (Desktop):** `Studio`, `Classes & Recovery`, `Memberships`, `Timetable`, `Instructors`, `FAQ`.
* **Right:** Persistent **`ID | EN`** segmented pill toggle + Outlined Black Pill (`Member Login` / `Masuk Member` → `/member/login`) + Solid Taupe/Black Pill (`Book a Class` / `Pesan Kelas` → `/schedule`). When logged in, displays a live compact **Wallet Credit Pill** (for example: `15 Credits · Wallet`) linking directly to `/member`.

### Complete 14 Band Homepage (`/`) + Dedicated Pages
1. **Top Slim Studio Announcement Bar (`#5B3415` espresso bg, `#F6F1E7` text, CMS editable):**
   * Example (EN): `New Member Exclusive: 3 Reformer Classes + 1 Thermal Recovery Session for Rp 890.000 · Claim Intro Ritual →`
   * Example (ID): `Khusus Member Baru: 3 Kelas Reformer + 1 Sesi Terapi Pemulihan Rp 890.000 · Ambil Paket Intro →`
2. **Full Bleed Architectural Hero (`hero-reformer-studio.jpg` + `rgba(1,1,1,0.30)` overlay):**
   * Editorial eyebrow pill: `BOUTIQUE REFORMER PILATES · YOGA · THERMAL RECOVERY`
   * Bold `Poppins` 800 `H1`: *"Sculpt Your Body. Calm Your Mind. Restore Your Energy."* (with natural Indonesian counterpart when `ID` is active).
   * Concise value subcopy explaining small group Reformer classes (max 12 beds), restorative Yoga, and private Infrared Sauna & Cold Plunge suites under one roof.
   * Dual Hero Pill CTAs: Inverted White Pill (`Book a Class` → `/schedule`) + White Outline Pill (`View Memberships` → `/memberships`).
   * **Integrated 4 Stage Interactive Flow Dock** resting smoothly at the base of the hero (`#EDE5D6` rounded `20px` card, 4 clickable steps with arrows, stacking cleanly into a 2x2 grid on mobile):
     1. `Membership Tiers` (`/memberships`)
     2. `Reformer & Class Booking` (`/schedule`)
     3. `Class Pack Checkout` (`/checkout`)
     4. `Credit Wallet Login` (`/member/login`)
3. **The PilatesLab Philosophy & Three Pillar Method (`#DFD5C2`):**
   * Left: `studio-lounge.jpg` (`12px` radius) paired with studio ethos card.
   * Right: Rich explanation of why boutique Pilates, Yoga, and Thermal Recovery belong together:
     * **Pillar 1: Contemporary Reformer Pilates:** Spring loaded resistance on custom light oak reformers builds deep core stability, lean muscular endurance, pelvic floor health, and spinal alignment with low joint impact.
     * **Pillar 2: Mindful Yoga & Breathwork:** Intentional Vinyasa sequencing, Slow Align mobility, and Restorative Yin unlock fascia tension and regulate the nervous system.
     * **Pillar 3: Thermal Contrast Recovery:** Alternating between Full Spectrum Infrared Sauna (`60°C to 70°C`) and filtered Cold Plunge (`8°C to 10°C`) reduces soreness, boosts circulation, elevates mood, and deepens sleep quality.
4. **Studio Standards & Proof Strip (Tonal `#BB9C84` rounded container, `#000000` & `#FFFFFF` highlights):**
   * 4 clear pillars (responsive 2x2 on mobile, 4 columns desktop):
     * `Max 12 Beds` (Intimate Reformer room with personalized form cues)
     * `48+ Weekly Sessions` (Morning 06:30 to Evening 20:00 classes & recovery slots)
     * `Infrared + 8°C Plunge` (Private hygienic contrast therapy recovery pods)
     * `100% Flexible Wallet` (Transparent credit tracking, instant rescheduling & 12h refunds)
5. **Complete Modality & Class Catalog (`#DFD5C2`, `/classes` anchor & full cards):**
   * Interactive modality filter tabs: `All` | `Reformer Pilates` | `Yoga & Breath` | `Thermal Recovery` | `Private 1:1`.
   * 8 rich boutique class cards with studio imagery (`modality-reformer.jpg`, `modality-yoga.jpg`, `modality-recovery.jpg`), intensity meter (`1 to 5` dots), duration (`50 min` or `45 min`), level (`Beginner Friendly`, `All Levels`, `Intermediate`), credit cost (`1 Reformer Credit`, `1 Yoga Credit`, `1 Recovery Credit`), **What You Will Experience** bullets, equipment/props used (Reformer Carriage, Sitting Box, Pilates Ring, Toning Balls, Jumpboard, Cork Blocks, Infrared Cabin), and direct CTA **`See Times on Timetable →`** (pre filters `/schedule`!).
   * Included Signature Classes:
     1. *Reformer Foundations* (Level 1, 50 min, 1 Reformer Credit: ideal first timer introduction to breath, carriage control, and spring settings)
     2. *Reformer Sculpt & Burn* (Level 2 to 3, 50 min, 1 Reformer Credit: athletic tempo, targeted glute/core endurance, Pilates ring & light weights)
     3. *Reformer Jump & Cardio* (Level 2, 50 min, 1 Reformer Credit: low impact plyometric jumpboard intervals for lymphatic flow and stamina)
     4. *Prenatal & Postnatal Gentle Reformer* (Specialized, 50 min, 1 Reformer Credit: pelvic floor rehab, diastasis safe core work, trimester tailored props)
     5. *Slow Align Vinyasa* (All Levels, 60 min, 1 Yoga Credit: fluid breath linked flow emphasizing joint longevity and posture)
     6. *Restorative Yin & Sound Bath* (Gentle, 60 min, 1 Yoga Credit: deep supported holds with bolsters plus crystal singing bowls for nervous system reset)
     7. *Thermal Contrast Recovery Suite* (Private Pod, 45 min, 1 Recovery Credit: solo or duo private Infrared Sauna + Cold Plunge + shower ritual)
     8. *Private 1:1 Posture & Rehab Reformer* (Bespoke, 50 min, Custom Pack / Add On: individualized biomechanical assessment and injury recovery)
6. **Why Combine Movement + Recovery? & Interactive "Find Your Ritual" Matcher (`#C9B5A0` soft tonal band):**
   * Left: Clear **Optimal Weekly Ritual Guide** showing how members structure a balanced week (for example: `Mon & Wed: Reformer Sculpt` · `Thu: Slow Align Yoga` · `Sat: Reformer + 45m Contrast Recovery`).
   * Right: Interactive **3 Question "Find Your Ritual" Recommender Card (`#F6F1E7`, `20px` radius):**
     * Q1: Primary Goal (`Core Strength & Toning` / `Flexibility & Stress Relief` / `Athletic Recovery & Energy` / `Complete Body Transformation`)
     * Q2: Pilates Experience (`Brand New First Timer` / `Occasional Mover` / `Experienced Reformer Regular`)
     * Q3: Target Weekly Visits (`1 to 2x / week` / `3 to 4x / week` / `5+x / week`)
     * Outputs an instant personalized weekly schedule recommendation + matched IDR Membership Tier or Class Pack with a direct CTA button carrying that selection to `/checkout` or `/schedule`.
7. **Stage 1: Membership Tiers & Flexible Class Packs (`#memberships` & dedicated `/memberships` page):**
   * Highlighted **First Timer Intro Offer Card** (top spotlight in `#5B3415` espresso border & `#F6F1E7` card):
     * **Intro Discovery Ritual:** `3 Reformer / Yoga Credits + 1 Thermal Recovery Credit` · Valid 14 days from first booking · **`Rp 890.000`** *(normally `Rp 1.355.000`, save 34%, limit 1 per new member)* → **`Claim Intro Pack →`** (`/checkout?plan=intro-discovery`)
   * Interactive Pricing Tabs: **`Monthly Memberships`** | **`Flexible Class Packs`** | **`Recovery & Private Passes`**
   * **Tab A: Monthly Memberships (Recurring IDR Tiers):**

     | Tier | Monthly Price (IDR) | Included Credits & Access | Perks & Policies |
     | :--- | :--- | :--- | :--- |
     | **Essential Flow** | **`Rp 2.250.000`** / month | `8 Flexible Credits` / month (Reformer or Yoga · `Rp 281.250` / class) | 14 day advance booking window; 10% off Recovery Suite add ons; 1 complimentary guest pass per quarter; 12h free cancellation |
     | **Signature Unlimited** *(Most Popular)* | **`Rp 3.850.000`** / month | `Unlimited Reformer & Yoga` + `2 Thermal Recovery Credits` / month | 21 day priority booking window; 1 complimentary guest pass per month; 1x free 14 day travel freeze per year; priority waitlist auto promotion; complimentary towel & herbal tea bar |
     | **Ritual All Access** *(VIP Sanctuary)* | **`Rp 5.250.000`** / month | `Unlimited Reformer & Yoga` + `Daily Thermal Recovery Suite` (up to 12/mo) | 30 day VIP advance booking; 2 complimentary guest passes per month; 2x free travel freezes per year; complimentary PilatesLab organic grip socks on signup; 15% off Private 1:1 sessions & retail |

   * **Tab B: Flexible Class Packs (Wallet Credit Bundles, Zero Auto Renewal):**

     | Pack | Total Price (IDR) | Credits Deposited | Effective Rate | Validity |
     | :--- | :--- | :--- | :--- | :--- |
     | **Single Drop In** | **`Rp 360.000`** | `1 Reformer / Yoga Credit` | `Rp 360.000` / class | 30 days |
     | **5 Class Flow Pack** | **`Rp 1.650.000`** | `5 Reformer / Yoga Credits` | `Rp 330.000` / class | 60 days |
     | **10 Class Signature Pack** *(Best Value)* | **`Rp 3.050.000`** | `10 Reformer / Yoga Credits` | `Rp 305.000` / class | 90 days |
     | **20 Class Studio Pack** | **`Rp 5.600.000`** | `20 Reformer / Yoga Credits` | `Rp 280.000` / class | 180 days |

   * **Tab C: Thermal Recovery & Private 1:1 Packs:**
     * *Single Contrast Recovery Session (45 min):* **`Rp 275.000`** (`1 Recovery Credit`, 30 days)
     * *5 Session Recovery Pack:* **`Rp 1.250.000`** (`5 Recovery Credits`, `Rp 250.000` / session, 90 days)
     * *Private 1:1 Reformer Assessment (1 Session):* **`Rp 650.000`** (50 min)
     * *Private 1:1 5 Session Rehab & Form Pack:* **`Rp 2.950.000`** (`Rp 590.000` / session, 90 days)
   * Every card includes **dual action pills**:
     * Primary (`Select & Checkout →` → `/checkout?plan=<slug>`)
     * Secondary (`Browse Timetable First` → `/schedule?plan=<slug>`)
   * **Expandable Full Comparison Matrix:** Clean collapsible table comparing Reformer access, Yoga access, Recovery credits, booking window, guest passes, travel freeze, and cancellation refund rules.
8. **Thermal Recovery Sanctuary Deep Dive (`#DFD5C2`, `modality-recovery.jpg`):**
   * Dedicated educational feature explaining the 4 step **45 Minute Contrast Protocol** (`15m Full Spectrum Infrared Sauna → 3m 8°C Cold Plunge → 15m Infrared Sauna → 3m Cold Plunge + 9m Botanical Shower & Electrolyte Tea`), hygiene filtration standards (UV + ozone continuous water sanitation), solo vs duo private pod booking, and direct button **`Reserve a Recovery Pod →`** (`/schedule?modality=recovery`).
9. **Live Today & Tomorrow Timetable Preview (`#EDE5D6`):**
   * Pulls real upcoming sessions from Upstash Redis (`GET /api/schedule`) showing class time, name, instructor, modality pill, live beds left (for example: `4 of 12 beds left`), and 1 click **`Pick Reformer Bed →`** opening `/schedule` directly on that class.
10. **Meet the Certified Instructors (`#DFD5C2` & `/instructors`):**
    * 4 realistic bilingual instructor profiles with clean portrait cards, certifications, languages (`ID · EN`), teaching style, and **`View Classes →`** linking to `/schedule?instructor=<id>`:
      1. *Sinta Wijaya* (Studio Director · STOTT Pilates Certified · Reformer Foundations & Prenatal/Postnatal)
      2. *Alya Mahendra* (Lead Athletic Pilates Coach · Polestar Pilates · Reformer Sculpt & Jumpboard)
      3. *Dimas Pratama* (RYT 500 Yoga & Breathwork Guide · Slow Align Vinyasa & Restorative Sound)
      4. *Clara Santoso* (Sports Recovery & Mobility Specialist · Contrast Therapy Protocol & Private 1:1 Rehab)
11. **First Timer Guide, Luxury Amenities & Studio Etiquette (`#C9B5A0`):**
    * 4 clean tonal info cards answering everything nervous first timers wonder:
      * *What to Wear & Mandatory Grip Socks:* Fitted comfortable athleisure; grip socks required on all Reformers for safety and hygiene (bring yours or add PilatesLab Organic Grip Socks for `Rp 165.000`).
      * *Arrival & Reformer Setup:* Arrive 10 minutes before your first session so your instructor can adjust footbar height, straps, and spring resistance to your body.
      * *Sanctuary Amenities:* Private rainfall showers, botanical body care, Dyson hair dryers, chilled eucalyptus towels, complimentary filtered electrolyte water & ceremonial matcha bar, secure keypad lockers.
      * *Fair 12 Hour Cancellation & Waitlist Policy:* Cancel anytime up to 12 hours before class and your credit returns automatically to your wallet. Full classes support 1 click Waitlist with instant auto promotion.
12. **Private 1:1, Bridal & Corporate Wellness Sessions (`#DFD5C2`):**
    * Concise boutique inquiry card for private group reformer buyouts, prenatal series, and company wellness mornings, with an interactive quick inquiry modal persisted to Upstash Redis (`POST /api/inquiries`) + direct WhatsApp option.
13. **Member Reviews Carousel (`#EDE5D6`):**
    * 6 authentic bilingual reviews from real sounding Jakarta/Bali members (mentioning Reformer comfort, infrared sauna + cold plunge energy, smooth credit wallet booking, and attentive instructors) with responsive 1 card mobile / 3 card desktop controls.
14. **Comprehensive Studio FAQ Accordion (`#DFD5C2`) + Studio Locations & Dusty Camel Footer (`#C9B5A0`):**
    * 10 expandable bilingual FAQs (beginner friendliness, Reformer bed picking, credit wallet expiration, 12 hour cancel refund rule, Xendit payment methods like QRIS/BCA VA, pregnancy safety, cold plunge temperature, membership travel freeze, guest passes, parking/location).
    * Location block featuring flagship studio details (*PilatesLab Senopati, Jakarta Selatan* · Mon to Fri `06:30 to 20:30`, Sat to Sun `07:00 to 19:00` · Valet & basement parking), direct contact info, quick links (including `/member/login` and `/admin/login`), `ID | EN` toggle reminder, copyright, and floating `#40C351` WhatsApp Concierge pill.

## 4. Interactive 4 Stage Funnel, Member Credit Wallet & Studio Admin Specifications

All funnel routes (`/memberships`, `/schedule`, `/checkout`, `/member/login`) display a crisp top **4 Step Funnel Progress Bar** (`1. Membership / Pack` → `2. Book Spot` → `3. Checkout` → `4. Credit Wallet`) scaled cleanly for mobile (compact numbered pills on small screens, full labels on desktop) and translated live by the `ID | EN` toggle.

### Stage 2: Reformer, Yoga & Recovery Booking (`/schedule`)
* **Top Controls:**
  * 7 day interactive date selector strip (active date uses `#000000` fill and `#DFD5C2` text, matching Moon Studio).
  * Filter pills: **Modality** (`All`, `Reformer`, `Yoga`, `Recovery`), **Instructor**, and **Level**.
  * Live Member Credit Banner (when logged in: shows remaining Reformer / Yoga / Recovery credits right at the top; when guest: offers quick `Sign In` or `Explore Intro Pack Rp 890.000`).
* **Class Session Rows (`#BB9C84` outer card with `#F6F1E7` details):**
  * Shows start time, duration (`50 min` / `45 min`), class title, modality badge, instructor name, studio room (`Studio A: Oak Reformer` / `Studio B: Zen Yoga` / `Recovery Suite`), live remaining capacity (`4 / 12 spots left` or `Full · 2 on Waitlist`), credit cost (`1 Reformer Credit`), and action button (`Pick Reformer Bed` / `Pick Recovery Pod` / `Join Waitlist`).
* **Interactive Visual Reformer Bed & Recovery Pod Picker Modal/Drawer:**
  * Opens smoothly when clicking any session (`max-h-[90dvh] overflow-y-auto`, zero mobile cutoff):
  * **For Reformer Classes (12 Beds):** Visual studio map showing the `Instructor Platform & Mirror` at top, `Left Aisle: Beds #1 to #6`, central walkway, and `Right Aisle: Beds #7 to #12`.
    * Available beds: `#F6F1E7` border `#5B3415`, hover `#BB9C84`.
    * Booked beds: muted `#C9B5A0` opacity 50%, disabled lock icon.
    * Selected bed: `#000000` fill with `#FFFFFF` text + checkmark (`Reformer #4 Selected`).
  * **For Yoga Classes (16 Mat Spots):** Clean 4x4 studio mat map (`Mat #1 to #16`) adapting to 4x4 compact touch tiles on mobile.
  * **For Recovery Suite (4 Private Thermal Pods):** 4 spacious pod cards (`Pod A: Infrared + 8°C Plunge`, `Pod B: Infrared + 10°C Plunge`, `Pod C: Duo Contrast Suite`, `Pod D: Red Light + Compression Lounge`).
  * **Smart Booking Action Path (Two Seamless Outcomes):**
    1. *Logged in Member WITH Eligible Credits:* Click **`Confirm Booking (Use 1 Credit)`** → calls `POST /api/bookings` → atomically verifies bed availability & deducts 1 credit from the matching Redis wallet bucket → shows instant confirmation card with Reformer Bed #, `.ics` calendar download, and **`View in My Credit Wallet →`** (`/member`).
    2. *Guest OR Member WITHOUT Eligible Credits:* Click **`Hold Bed #4 & Choose Class Pack →`** → creates a 15 minute Redis bed hold (`holdId`) and routes straight to `/checkout?holdId=<id>&sessionId=<id>&spot=<num>&plan=<suggested-pack>` so they can buy credits and auto confirm that exact Reformer bed in one smooth step!
  * **Waitlist Flow (When Session is Full):** Click **`Join Auto Waitlist`** → adds member to FIFO waitlist in Redis (`POST /api/waitlist`) and displays their live queue position (`#1 in Waitlist`).

### Stage 3: Class Pack & Membership Checkout (`/checkout`)
* **Context Handoff:** Automatically reads `?plan=`, `?holdId=`, `?sessionId=`, and `?spot=` query params. If arriving with a held Reformer spot, displays a prominent warm banner: **`Holding Reformer #4 for Reformer Sculpt (Tomorrow 08:30) · Completes automatically after payment`** with a live countdown timer.
* **2 Column Responsive Layout (Single Column on Mobile with Collapsible Summary):**
  * **Left Column:**
    1. **Plan / Pack Switcher:** Lets user switch between *Intro Discovery Ritual (`Rp 890.000`)*, any *Monthly Membership*, *Class Pack*, or *Recovery Pack* in IDR.
    2. **Optional Boutique Add Ons (Checkboxes in IDR):**
       * `PilatesLab Organic Grip Socks (+Rp 165.000)`
       * `Private 1:1 Posture & Reformer Assessment (+Rp 650.000)`
       * `Single Contrast Recovery Pass (+Rp 275.000)`
    3. **Promo / Referral Code Input:** Live validation (include working demo promo codes: `WELCOME10` for 10% off class packs, `PILATESLAB50` for `Rp 50.000` off any order above `Rp 500.000`).
    4. **Member Account Details:** If not logged in, collects Full Name, Email (becomes Wallet login email), WhatsApp Phone (`+62`), Password (creates real Member account), and optional Physical / Injury Notes (for example: `Lower back sensitivity` or `Prenatal 2nd trimester`). If already logged in, auto fills cleanly.
    5. **Digital Liability Waiver & Studio Policy E Signature:** Scrollable bilingual summary (health declaration, mandatory grip socks, 12 hour cancellation policy, thermal sauna & cold plunge safety) + required consent checkbox + typed **E Signature** input with live signature preview and timestamp.
    6. **Xendit IDR Payment Checkout:**
       * Clean payment channel preview badges (`QRIS`, `Virtual Account: BCA · Mandiri · BNI · BRI`, `E Wallet: OVO · DANA · GoPay`, `Credit / Debit Card`).
       * Clicking **`Pay Rp X.XXX.XXX with Xendit`** calls `POST /api/xendit/create-invoice`:
         * **When `XENDIT_SECRET_KEY` is configured:** Creates a real Xendit Invoices API v2 hosted invoice (`currency: "IDR"`) and redirects to Xendit Checkout, returning to `/checkout?status=success&ref=<externalId>` where the app verifies payment status and activates the wallet.
         * **When running without live Xendit keys (Sandbox Fallback Mode):** Opens an authentic, clearly labeled **Xendit IDR Sandbox Payment Simulator Modal** letting the tester pick `QRIS`, `BCA Virtual Account`, or `GoPay` and click **`Simulate Paid Webhook`** to trigger the exact same server side activation & wallet provisioning flow!
  * **Right Column (Sticky Order Summary in IDR):** Itemized subtotal, promo discount, add ons, **Total Due Today (`Rp ...`)**, credits to be deposited immediately upon payment, validity expiry date, and studio guarantees.
* **Post Payment Celebration State:**
  * Displays paid IDR Invoice Receipt (`INVPL2026001`, printable), deposited credit summary (for example: `+10 Reformer Credits Added`), confirmed Reformer Bed # (if checkout started from a held class), and primary CTA **`Open My Credit Wallet →`** (already authenticated into `/member`!).

### Stage 4: Member Credit Wallet Login & Portal (`/member/login` & `/member`)
* **Login Page (`/member/login`):**
  * Clean warm oat & cream card styled identically to PilatesLab's brand with persistent `ID | EN` toggle.
  * Supports logging in with any newly registered account from `/checkout` **PLUS** a visible **"Test Accounts (Demo Access)"** box right on the login screen for effortless testing:
    * **Mock Active Member (1 Click Fill or Instant Login):** `member@pilateslab.id` / `pilates2026` (*Nadia Kusuma · Signature Unlimited + Credit Packs*)
    * **Mock Pack & Expiry Test Member (1 Click Fill or Instant Login):** `raka@pilateslab.id` / `pilates2026` (*Raka Pratama · 2 credits left, 1 expiring in 5 days*)
    * **Subtle Footer Link:** `Studio Staff? Open Admin Login →` (`/admin/login`)
* **Member Portal Shell (`/member`):**
  * Warm tonal top bar (`#C9B5A0`) with `PilatesLab` logo, `ID | EN` toggle, member greeting, active tier pill, quick button **`Book a Class`** (`/schedule`), and Sign Out.
  * Clean responsive navigation (left sidebar on desktop, sticky mobile tab bar / drawer on mobile):
    1. **Credit Wallet Overview:**
       * 3 visual **Credit Balance Cards**: `Reformer Credits`, `Yoga / Mat Credits`, and `Thermal Recovery Credits` showing active balance, nearest expiration date, amber warning badge if expiring within 7 days, and **`+ Top Up Credits`** button (routes to `/memberships`).
       * **Active Membership Summary Strip:** Current tier, renewal date, remaining guest passes, and 1 click **`Request Travel Freeze`**.
       * **Weekly Movement & Recovery Consistency Chart (`recharts`):** 6 week stacked bar chart (`Reformer` in `#BB9C84`, `Yoga` in `#C9B5A0`, `Recovery` in `#5B3415`) showing total classes completed & current streak.
       * Quick list of Next 2 Upcoming Bookings with Reformer Bed #.
    2. **My Bookings & Waitlist:**
       * Filter tabs: `Upcoming`, `Waitlist`, `Past & Cancelled`.
       * Each booking card displays date, time, class name, instructor, studio room, exact **Reformer Bed # / Recovery Pod #**, status pill, **`Download .ics Invite`** (`GET /api/bookings/[id]/ics`), **`Reschedule`**, and **`Cancel Booking`**.
       * **Live 12 Hour Cancellation Policy Engine (`DELETE /api/bookings/[id]`):**
         * If >12 hours before class start: confirms free cancellation, releases the Reformer bed back to the timetable, auto promotes the #1 waitlist member if present, and **instantly refunds +1 credit** into the member's Redis wallet & ledger!
         * If <12 hours before class start: shows a clear amber late cancel warning dialog before confirming (releases the bed without refunding the credit, logged transparently in the ledger).
    3. **Credit Ledger & Expiry Tracker:**
       * Full filterable history (`All`, `Purchases`, `Bookings`, `Refunds`, `Admin Adjustments`) showing date, description, credit bucket, delta (`+10`, `-1`, `+1`), balance after, and expiry dates. Stacked card layout on mobile.
    4. **Membership, Freeze & Guest Passes:**
       * Upgrade or switch monthly tier, schedule a 7 to 14 day travel freeze (`POST /api/member/freeze`), or generate a unique 1 time **Buddy Guest Pass Code** (for example: `PLGUEST742`) to share with a friend.
    5. **Billing & IDR Receipts:**
       * Complete history of Xendit IDR transactions with invoice ID, payment channel (`QRIS`, `BCA VA`, `GoPay`, `Card`), amount (`Rp ...`), status (`PAID` / `PENDING`), and printable **Digital Receipt Modal**.
    6. **Profile, Preferences & Liability Waiver:**
       * Update phone, preferred Reformer bed number (`#1 to #12`), physical/injury notes visible to instructors during check in, preferred language (`ID` / `EN`), and view the timestamped signed digital waiver.

### Back Office Operations: Studio Admin & Front Desk Console (`/admin/login` & `/admin`)
Synced live via **Upstash Redis** with every public page, timetable slot, member wallet, and Xendit invoice.

* **Admin Login (`/admin/login`):**
  * Clean warm tonal login card with visible **Mock Studio Admin Credentials** for testing (`admin@pilateslab.id` / `admin2026`, *Sinta Wijaya · Studio Director*) AND a 1 click **`Login as Demo Admin`** button.
  * Secured via Redis TTL admin session (`pilateslab:session:<token>`) enforced by a strict `requireAdmin` helper on all `/api/admin/**` routes.
* **8 Complete Studio Admin Modules (Mobile Responsive with Zero Clipping):**
  1. **Studio Overview & Analytics:**
     * Live KPIs computed from Upstash Redis: **Monthly Revenue (IDR)**, **Active Monthly Members**, **Today's Average Class Fill Rate (%)**, **Total Active Credits in Wallets**, and **Waitlist Demand**.
     * `recharts` visualizations: 7 Day Attendance by Modality (`Reformer`, `Yoga`, `Recovery`) and Daily IDR Revenue Breakdown.
     * Live **Studio Activity Feed** (new Xendit IDR payments, bookings, waitlists, cancellations, new member signups).
  2. **Front Desk Check In & Class Roster:**
     * Pick any session today/this week to see the live Reformer bed / Recovery pod assignments, member names, waiver status, and **injury/prenatal alert badges**.
     * 1 click front desk actions per attendee: **`Check In`**, **`Mark No Show`**, or **`Cancel & Refund Credit`** (`PATCH /api/admin/bookings/[id]`).
     * Side panel showing the class **Waitlist Queue** with 1 click **`Promote to Open Bed`** (`POST /api/admin/waitlist/[id]/promote`).
  3. **Timetable & Class Schedule Builder:**
     * Create new Reformer, Yoga, or Recovery sessions (`POST /api/admin/schedule`), edit instructor/room/capacity/time, or cancel a session (with automatic credit refund to booked members!).
  4. **Members & Credit Wallet Manager:**
     * Searchable roster of all members (seeded mock members + anyone signed up via `/checkout`), plus **`+ Add Walk In Member`**.
     * **Member Detail Drawer:** View active membership, booking history, waiver status, and **Manual Credit Wallet Adjuster** (`POST /api/admin/members/[id]/credits` to grant complimentary credits, extend expiry, or deduct credits with an audit note that appears live in the member's `/member` ledger!).
  5. **Xendit Billing & IDR Invoice Ledger:**
     * Shows live Xendit configuration status (`Live / Test Connected` vs `Sandbox Fallback` without exposing secrets) + copyable Webhook URL (`/api/webhooks/xendit`).
     * Full IDR invoice ledger with `externalId`, Xendit payment channel, status (`PAID`, `PENDING`, `EXPIRED`), **`Sync Status from Xendit`**, and **`+ Issue Custom IDR Xendit Invoice`** (for private 1:1 packs or corporate events).
  6. **Instructors & Inquiries Manager:**
     * Add/edit instructor profiles (bilingual `EN` & `ID` bios, certifications, specialties) and manage Private 1:1 / Corporate Wellness inquiries submitted from the website.
  7. **Public Website CMS (Bilingual `EN` & `ID`):**
     * Live editor backed by Upstash Redis (`GET /api/public/site-config`, `PUT /api/admin/site-config`) for Announcement Banner, Hero copy (EN & ID), Intro Offer price/details, Membership Tiers & IDR prices, Class Packs, Testimonials, and FAQs. Updates `/`, `/memberships`, and `/checkout` immediately!
  8. **Studio Settings & Demo Reset:**
     * Configure cancellation cutoff hours (default `12`), max waitlist size, WhatsApp concierge number, and a 1 click **`Reset & Re Seed Upstash Demo Data`** utility (`POST /api/admin/seed-reset`).

## 5. Next.js 15 Full Stack Architecture, Upstash Redis, Xendit (IDR) & Persistent i18n

### Production Stack (Vercel + Next.js 15 + Upstash Redis + Xendit)
* **Framework:** **Next.js 15 (App Router)** + **TypeScript (strict mode)** + **Tailwind CSS** + `lucide-react` + `recharts`.
* **Deployment Target:** **Vercel** (100% serverless friendly; **ZERO local disk writes** such as `db.json` or filesystem uploads).
* **Backend Database:** **Upstash Redis** via `@upstash/redis` using environment variables `UPSTASH_REDIS_REST_URL` and `UPSTASH_REDIS_REST_TOKEN`.
  * Include an automatic **in process memory fallback adapter** ONLY if local developer preview runs without Upstash env vars set (clearly logged in `/api/health`), while using real `@upstash/redis` whenever `UPSTASH_REDIS_REST_URL` & `UPSTASH_REDIS_REST_TOKEN` are present!
* **Payment Gateway:** **Xendit Invoices API v2** (`https://api.xendit.co/v2/invoices`, `currency: "IDR"`) using `XENDIT_SECRET_KEY`, `XENDIT_WEBHOOK_TOKEN`, and `APP_BASE_URL` (auto derived from request headers or `VERCEL_URL` when omitted).

### Clean Next.js 15 Project Structure
```text
src/
  app/
    layout.tsx                  (Loads Poppins & Cormorant Garamond, LanguageProvider, initial cookie lang, Header/Footer shell)
    globals.css                 (Exact Moon Studio Pilates CSS tokens, warm tonal defaults, overflow-x: clip)
    page.tsx                    (14 band flagship boutique studio homepage)
    memberships/page.tsx        (Stage 1: Dedicated Memberships, Packs, Intro Offer & Comparison Matrix)
    schedule/page.tsx           (Stage 2: Weekly Timetable + Visual Reformer Bed & Recovery Pod Picker)
    checkout/page.tsx           (Stage 3: IDR Checkout, Waiver E Signature & Xendit Payment)
    member/login/page.tsx       (Stage 4A: Member Login with Mock Test Credentials & 1 Click Demo Buttons)
    member/page.tsx             (Stage 4B: Member Credit Wallet, Bookings, Ledger, Freeze & Receipts)
    admin/login/page.tsx        (Admin Auth with Mock Admin Credentials & 1 Click Demo Button)
    admin/page.tsx              (8 Module Studio Admin & Front Desk Operations Console)
    api/
      health/route.ts
      public/site-config/route.ts
      schedule/route.ts
      holds/route.ts
      bookings/route.ts
      bookings/[id]/route.ts
      bookings/[id]/ics/route.ts
      waitlist/route.ts
      inquiries/route.ts
      xendit/create-invoice/route.ts
      xendit/invoice-status/route.ts
      xendit/simulate-paid/route.ts
      webhooks/xendit/route.ts
      auth/login/route.ts
      auth/demo/route.ts
      auth/admin/route.ts
      auth/logout/route.ts
      auth/me/route.ts
      member/overview/route.ts
      member/freeze/route.ts
      member/guest-pass/route.ts
      member/profile/route.ts
      admin/overview/route.ts
      admin/schedule/route.ts
      admin/bookings/[id]/route.ts
      admin/waitlist/[id]/promote/route.ts
      admin/members/route.ts
      admin/members/[id]/credits/route.ts
      admin/invoices/route.ts
      admin/invoices/[id]/sync/route.ts
      admin/site-config/route.ts
      admin/seed-reset/route.ts
  components/
    layout/                     (Navbar with ID|EN toggle, MobileDrawer, Footer, WhatsAppFab, FunnelStepper)
    home/                       (Hero, Philosophy, ModalityCatalog, RitualQuiz, PricingSection, RecoveryShowcase, Instructors, FirstTimerGuide, Reviews, FAQ)
    booking/                    (WeeklyDateStrip, ModalityFilterBar, SessionCard, ReformerBedPickerModal, WaitlistModal)
    checkout/                   (CheckoutForm, WaiverSignaturePad, XenditSandboxModal, ReceiptModal)
    member/                     (WalletOverview, BookingsList, CreditLedger, MembershipControls, ConsistencyChart)
    admin/                      (AdminOverview, FrontDeskCheckIn, TimetableBuilder, MemberWalletManager, XenditLedger, BilingualCmsEditor)
  lib/
    redis.ts                    (Upstash Redis client, atomic bed lock & credit deduction helpers, auto seeder)
    xendit.ts                   (Xendit v2 IDR invoice creator, status fetcher & webhook verifier)
    auth.ts                     (Password hashing with crypto.scryptSync, Redis TTL HTTP only cookies, requireMember & requireAdmin)
    currency.ts                 (formatIDR helper → "Rp 3.850.000", strict IDR math)
    seed.ts                     (Rich Indonesian boutique studio dataset, 7 day timetable, mock accounts)
    i18n/
      context.tsx               (Persistent LanguageProvider synced to localStorage + document.cookie + SSR initial prop)
      en.ts                     (Complete English dictionary, zero em dashes or unnecessary hyphens)
      id.ts                     (Complete natural Bahasa Indonesia dictionary, zero em dashes or unnecessary hyphens)
```

### Persistent Bilingual `ID | EN` Implementation Blueprint
To guarantee the `ID | EN` toggle works flawlessly on **every page** and **every time the user navigates between pages**:
1. **Cookie + `localStorage` Dual Sync:**
   * In `app/layout.tsx` (Server Component), read `cookies().get("pilateslab_lang")?.value` (defaulting to `"en"`, or `"id"` if set) and pass `initialLang` into `<LanguageProvider initialLang={initialLang}>`.
   * Inside `LanguageProvider` (`"use client"`), clicking `ID` or `EN` updates React state immediately AND writes BOTH `localStorage.setItem("pilateslab_lang", nextLang)` AND `document.cookie = "pilateslab_lang=" + nextLang + "; path=/; max-age=31536000; SameSite=Lax"`.
   * On client mount, reconcile `localStorage` with state so neither client side `<Link>` transitions (`/` → `/memberships` → `/schedule` → `/checkout` → `/member` → `/admin`) nor hard browser reloads ever reset the chosen language!
2. **Complete Translation Coverage:**
   * Every UI string uses `t("section.key")`.
   * Dynamic studio content stored in Upstash Redis (class names/descriptions, membership perks, CMS hero/banner, FAQs, instructor bios) stores `{ en: string, id: string }` objects and renders `item[lang]`.
   * Date and time formatting honors the active locale (`id-ID` vs `en-US`, for example: `Kamis, 24 Des` vs `Thu, Dec 24`).

### Upstash Redis Key Schema & Atomic Concurrency
Never dump the entire studio into one giant key. Use clean namespaced keys:
* `pilateslab:seeded` (bootstrap flag so initial realistic Indonesian studio data seeds once automatically)
* `pilateslab:site_config` (bilingual CMS data, studio settings, cancellation hours, pricing tiers & packs in IDR)
* `pilateslab:instructors` (list of certified bilingual instructors)
* `pilateslab:sessions` & `pilateslab:session:<id>` (weekly Reformer, Yoga & Recovery timetable sessions, bed maps, capacity, waitlist)
* `pilateslab:hold:<holdId>` (15 minute TTL temporary Reformer bed reservation created during Stage 2 → Stage 3 handoff)
* `pilateslab:lock:session:<sessionId>:spot:<spot>` (short TTL `SET NX` lock preventing race conditions if two users click Reformer #4 simultaneously!)
* `pilateslab:members` & `pilateslab:member:<id>` (profile, password hash, role `member` | `admin`, active membership, waiver signature, wallet credit buckets, guest passes)
* `pilateslab:member:<id>:ledger` (chronological credit transactions)
* `pilateslab:bookings` & `pilateslab:member:<id>:bookings` (confirmed, checked in, no show, and cancelled bookings)
* `pilateslab:invoices` & `pilateslab:invoice:ext:<externalId>` (Xendit IDR invoices & payment statuses)
* `pilateslab:inquiries` (private 1:1 & corporate wellness inquiries)
* `pilateslab:activity` (capped studio activity log for Admin dashboard)
* `pilateslab:session:<token>` (7 day TTL HTTP only auth session storing `{ userId, role, email }`)

### Pre Seeded Mock Accounts & Rich Indonesian Demo Dataset
Automatically seed Upstash Redis on first request (and via `/api/admin/seed-reset`) with realistic, immediately testable data:

1. **Mock Member Account 1 (Active Signature Member):**
   * **Name:** Nadia Kusuma
   * **Email:** `member@pilateslab.id` | **Password:** `pilates2026`
   * **Active Plan:** Signature Unlimited (`Rp 3.850.000 / month`)
   * **Wallet Balances:** `8 Reformer Credits`, `4 Yoga Credits`, `3 Recovery Credits`
   * **Pre Seeded State:** 3 upcoming bookings with assigned spots (`Reformer #4`, `Mat #6`, `Recovery Pod A`), 1 active waitlist spot, 6 week consistency metrics, 7 itemized credit ledger entries, 2 paid Xendit IDR receipts (`QRIS` & `BCA Virtual Account`), signed liability waiver, and 1 unused Buddy Guest Pass.
2. **Mock Member Account 2 (Class Pack & Expiry Alert Tester):**
   * **Name:** Raka Pratama
   * **Email:** `raka@pilateslab.id` | **Password:** `pilates2026`
   * **Active Plan:** 5 Class Flow Pack (`Rp 1.650.000`)
   * **Wallet Balances:** `2 Reformer Credits` (1 expiring in 5 days to showcase the amber expiry warning banner), `0 Recovery Credits`, 1 upcoming booking (`Reformer #9`), 1 paid Xendit IDR receipt.
3. **Mock Studio Admin Account:**
   * **Name:** Sinta Wijaya (Studio Director & Lead STOTT Instructor)
   * **Email:** `admin@pilateslab.id` | **Password:** `admin2026`
   * **Access:** Full `/admin` Studio Operations Console via manual login or 1 click Demo Admin button.
4. **Live Rolling 7 Day Timetable:**
   * Automatically generated relative to today's date (28+ sessions across the next 7 days covering Morning `06:30`, Midday `10:00`, Afternoon `16:00`, and Evening `18:30` across Reformer Foundations, Reformer Sculpt & Burn, Reformer Jump & Cardio, Prenatal Gentle, Slow Align Vinyasa, Restorative Yin & Sound, and Thermal Contrast Recovery Pods), with realistic pre filled Reformer beds and at least 1 full class so the Waitlist flow is immediately testable!

## 6. Build Execution & Verification Checklist

Before declaring completion, execute and verify every single check below:

1. **Code Quality & Production Build Integrity:**
   * Run `npm run typecheck` (`tsc --noEmit`) with zero TypeScript errors.
   * Run `npm run build` (`next build`) with zero App Router, SSR, hydration, or asset import errors.
2. **Punctuation & Clean Copy Audit:**
   * Audit all UI strings in `src/lib/i18n/en.ts`, `src/lib/i18n/id.ts`, `src/lib/seed.ts`, and `src/components/**` to confirm **zero em dashes, zero en dashes, and zero unnecessary hyphen symbols** appear in user visible text.
   * Confirm **100% of prices, totals, receipts, and charts display IDR (`Rp`)** with zero stray `$` USD signs.
3. **Visual Brand Fidelity Check (Live Browser Inspection):**
   * Verify exact Moon Studio Pilates warm tonal identity: `#DFD5C2` oat beige canvas, `#C9B5A0` dusty camel header & footer, `#BB9C84` mocha taupe cards & CTAs, `#5B3415` espresso accents, `#000000` primary ink, `#40C351` WhatsApp pill, `Poppins` + `Cormorant Garamond` typography, full pill buttons (`80px` radius), and flat tonal layering.
   * Confirm all 5 generated local studio photographs in `public/images/` render crisply with zero broken images or icons.
4. **Persistent Bilingual `ID | EN` Verification:**
   * Toggle from `EN` to `ID` on `/`, then navigate across `/memberships` → `/schedule` → `/checkout` → `/member/login` → `/member` → `/admin/login` → `/admin`, and trigger a full browser page reload. Confirm **every single page stays in `ID`** with all headings, pricing labels, buttons, modals, and portal/admin tabs translated cleanly. Toggle back to `EN` and confirm instant switching everywhere.
5. **Strict Mobile Viewport Zero Clipping Verification (`375px`, `390px`, `768px`, `1440px`):**
   * Inspect every route on mobile (`375x812` and `390x844`) and confirm `document.documentElement.scrollWidth <= window.innerWidth` (zero horizontal overflow).
   * Specifically verify: mobile sticky header with visible `ID | EN` toggle + slide drawer, Hero CTA stacking, horizontal snap timetable strip, **2 column mobile Reformer Bed Picker modal**, checkout form + waiver modal + Xendit simulator modal, Member Portal credit wallet cards & stacked tables, and Admin front desk check in view. Confirm zero cut off buttons, zero clipped text, and comfortable touch targets.
6. **End to End 4 Stage Funnel + Admin 2 Way Sync Walkthrough:**
   * **Stage 1:** Complete the "Find Your Ritual" matcher, toggle between Monthly Memberships and Class Packs (all in `Rp`), and select the *10 Class Signature Pack (`Rp 3.050.000`)* or browse to `/schedule`.
   * **Stage 2:** Filter `/schedule` by Reformer Pilates, open the **Visual Reformer Bed Picker**, pick an available bed (for example `Reformer #5`), verify holding the spot hands off seamlessly to `/checkout`, AND test joining the Waitlist on a full class.
   * **Stage 3:** On `/checkout`, add *Organic Grip Socks (`Rp 165.000`)*, apply promo code `WELCOME10`, create a brand new member account, sign the Digital Liability Waiver, complete Xendit IDR Sandbox Checkout, verify the printable IDR receipt, and confirm instant redirect into `/member` with credits deposited AND `Reformer #5` automatically booked!
   * **Stage 4:** Log out and verify both **Mock Member Accounts** (`member@pilateslab.id` / `pilates2026` and `raka@pilateslab.id` / `pilates2026`) via login form and 1 click Demo buttons. Verify credit buckets, expiry warning on Raka's account, `.ics` download, 12 hour cancellation credit auto refund, consistency chart, and buddy pass generator.
   * **Stage 5 (Admin 2 Way Sync):** Sign into `/admin/login` using the **Mock Admin Account** (`admin@pilateslab.id` / `admin2026`). Confirm the newly created Stage 3 member, Xendit IDR invoice, and `Reformer #5` booking appear live in `/admin`. Test: (a) front desk **Check In**, (b) **Promote Waitlist**, (c) **Manual +2 Credit Adjustment** for Nadia Kusuma, (d) **Create New Class Session**, and (e) edit the bilingual **Announcement Banner** in CMS. Return to `/` and `/member` and verify every admin change reflects live!
7. **Clean Handoff Summary:** Provide exact local run commands (`npm install`, `npm run dev`), required Vercel environment variables (`UPSTASH_REDIS_REST_URL`, `UPSTASH_REDIS_REST_TOKEN`, `XENDIT_SECRET_KEY`, `XENDIT_WEBHOOK_TOKEN`, `APP_BASE_URL`), and all Mock Member & Mock Admin test credentials.
