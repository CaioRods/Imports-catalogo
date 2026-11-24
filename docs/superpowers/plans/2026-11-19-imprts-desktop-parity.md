# IMPRTS Desktop Web Parity Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Make the IMPRTS web system match the Mac app's visual design and navigation on PC while preserving the current mobile interface.

**Architecture:** Keep the existing vanilla JS routes and screen modules. Add a desktop web shell that translates the Mac sidebar and content hierarchy into responsive HTML/CSS at desktop widths; keep the current tab bar and screen layout at mobile widths. Reuse the Mac app's existing palette, dimensions, icon vocabulary, and control states as the visual reference.

**Tech Stack:** HTML, CSS, vanilla JavaScript modules, AppKit source as visual reference.

**Spec:** `docs/superpowers/specs/2026-11-19-fiados-design.md` (PC visual parity requirement).

## Global Constraints

- Em telas de PC, o sistema web (`sistema/oon0qbdj6w`) adota a mesma linguagem visual e estrutura de navegação do app nativo do Mac: sidebar escura, hierarquia de título/subtítulo/ações, densidade, superfícies, tipografia, ícones e estados dos controles coerentes com o sistema nativo. A adaptação é responsiva e traduz o padrão AppKit para web; não altera rotas nem comportamento de dados.
- Em telas mobile, manter o design e a navegação web atuais sem mudanças visuais causadas pela versão desktop.
- Comparar telas web no PC com as telas correspondentes do Mac (sidebar, cabeçalho, conteúdo e controles) e confirmar paridade da linguagem visual; comparar mobile antes/depois para confirmar que a navegação e aparência atuais foram preservadas.
- Do not publish or push. This local project copy has no `.git` directory.
- Implementation ruling: render one semantic shell and switch its sidebar/main layout with CSS at 900px, rather than rerendering a distinct markup branch. This protects active drafts during resizing; verify the hidden desktop nav does not display or intercept touch navigation on mobile.

## Review Focus

- Desktop shell CSS leaking into mobile widths — compare screenshots at 390px and 1440px before/after.
- Routes that rely on the five-item mobile tab bar — click every profile-visible page from the desktop sidebar and confirm the route/permission result is unchanged.
- Caleb's reduced permissions — verify desktop sidebar only lists `Session.user.pages` and does not expose hidden pages.
- Browser resize while on a nested route — resize between mobile and desktop and confirm no route reset, lost state, or duplicate shell.
- Sticky/fixed sidebar covering scrollable content — scroll long screens and confirm both sidebar and content behave like the Mac shell without clipping.

---

### Task 1: Establish the Mac visual reference and web baselines

**Files:**
- Read: `Sources/Screens/Shell.swift`, `Sources/Theme/Theme.swift`, `Sources/Theme/Components.swift`, `Sources/Theme/Icons.swift`
- Read: `site/sistema/oon0qbdj6w/app.css`, `app.js`, `ui.js`
- Capture: local screenshots of the Mac app and current web system at 1440×900 and 390×844 before editing.

**Interfaces:**
- Consumes: current Mac app as the visual source; existing web route definitions in `app.js`.
- Produces: a short measured reference (sidebar width, content inset, colors, title scale, row height, surface/border treatment) and baseline captures used in Tasks 2–4.

- [x] **Step 1: Record Mac shell measurements and component tokens** from `Theme.swift`, `Components.swift`, and `Shell.swift`; note the 232px sidebar and the current logo, nav, sync, profile, title, and action hierarchy.
- [x] **Step 2: Capture current web desktop and mobile screens** using the local app with the same account and route; save captures under `work/` rather than the deliverables directory.
- [x] **Step 3: List all visible routes per account** from `core.js` account pages and the `SCREENS` registry in `app.js`; use this list as the navigation parity checklist.

### Task 2: Add a responsive desktop shell

**Files:**
- Modify: `site/sistema/oon0qbdj6w/app.js`
- Modify: `site/sistema/oon0qbdj6w/app.css`
- Modify: `site/sistema/oon0qbdj6w/index.html`

**Interfaces:**
- Consumes: the route/permission map (`SCREENS`, `allowed()`, `tabs()`) in `app.js`; Mac measurements from Task 1.
- Produces: `desktopShell(activePage, content)` markup with sidebar links derived only from `S.user.pages`; existing screen render functions, route hash, bind functions, and mobile `tabbar()` keep their current contracts.

- [x] **Step 1: Add a desktop shell renderer** that wraps the current route screen in an aside/content layout when the viewport is at least 900px; render sidebar items from `S.user.pages`, keep the same `href="#/<page>"` behavior, and highlight the page's existing active tab mapping.
- [x] **Step 2: Preserve the mobile render branch** so below 900px the desktop sidebar is hidden and shell wrappers behave as normal block containers; keep the current screen/tabbar markup and avoid duplicate data logic or resize rerenders.
- [x] **Step 3: Style the desktop shell from Mac tokens**: 232px fixed dark sidebar; logo at top; separated nav groups matching Mac order; profile/sync footer; flexible scrollable content with matched top/side insets, title hierarchy, and surface colors. Add `min-width:0` to content and flex children that contain long text.
- [x] **Step 4: Add keyboard and responsive behavior**: visible focus rings, `aria-current="page"`, sidebar scroll on short windows, and immediate layout changes at the breakpoint without resetting the hash route.
- [x] **Step 5: Update `index.html` cache versions and `sw.js` shell version/list** so desktop shell changes are fetched without losing offline fallback.

### Task 3: Align existing desktop screen components

**Files:**
- Modify: `site/sistema/oon0qbdj6w/app.css`
- Modify: `site/sistema/oon0qbdj6w/ui.js` only if an existing icon needs matching Mac vector geometry
- Inspect screen modules: `telas-estoque.js`, `telas-servicos.js`, `telas-mais.js`

**Interfaces:**
- Consumes: desktop shell and tokens from Task 2; screen markup remains owned by the existing modules.
- Produces: desktop-only component rules scoped by the shell root class; no changes to database operations or page route functions.

- [x] **Step 1: Add desktop-only rules for headers, cards, lists, segmented controls, forms, and sheets** to match the Mac app's spacing, hierarchy, and materials while retaining existing HTML semantics.
- [x] **Step 2: Add desktop hover and focus states** for sidebar items, service rows, cards, and buttons; keep touch behavior unchanged and add reduced-motion handling for shell transitions.
- [ ] **Step 3: Review every screen from the route checklist** and patch only the screen-specific selectors whose desktop appearance still differs materially from the Mac counterpart.

### Task 4: Verify parity and protect mobile

**Files:**
- Modify: `site/sistema/oon0qbdj6w/app.css`, `app.js`, `index.html`, `sw.js` only for issues found.

**Interfaces:**
- Consumes: all page routes and profiles from Tasks 1–3.
- Produces: verified desktop and mobile screenshots; no deployment or push.

- [ ] **Step 1: Run static checks** with `for f in site/sistema/oon0qbdj6w/*.js; do node --check "$f"; done`; verify the browser console has no module or CSS load errors.
- [ ] **Step 2: Compare PC screenshots** of the same account/routes on Mac and web at 1440×900; check sidebar geometry, nav order, title scale, surfaces, content alignment, and controls.
- [ ] **Step 3: Compare mobile screenshots** at 390×844 for the same routes; confirm existing tab navigation, spacing, and component sizing remain unchanged.
- [ ] **Step 4: Exercise route and permission behavior** by opening each page on Rafael, Funcionário, and Caleb profiles, including direct hash navigation, browser back, and resizing across the breakpoint.
- [ ] **Step 5: Inspect offline shell behavior** by loading once, going offline, reloading, and confirming cached app shell remains available.

