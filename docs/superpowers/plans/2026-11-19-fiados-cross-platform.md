# Fiados Cross-Platform Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Add shared Fiados management to the IMPRTS web system and Mac app, with optional repair links, payment history, and offline-safe synchronization.

**Architecture:** Add an additive Supabase table and private photo bucket, then implement the same debt record in the web state layer and the Mac local store/sync queue. Build the web route and AppKit page on top of shared record semantics, link Fiado creation to new repair forms, and keep paid records out of the active view until the person opens Histórico. The separate desktop visual-parity plan should be completed first so the new web route inherits the Mac-matched PC shell.

**Tech Stack:** Supabase Postgres/Storage via existing REST code, vanilla JavaScript modules, Swift/AppKit, local JSON store, XcodeGen/xcodebuild.

**Spec:** `docs/superpowers/specs/2026-11-19-fiados-design.md`.

## Global Constraints

- O formulário aceita nome obrigatório; apelido, telefone, Instagram e foto opcionais; descrição e valor obrigatórios; ordem de serviço opcional.
- Usar o ícone de porquinho/cofrinho como SVG de traço fino no vocabulário de ícones existente; sem emoji ou estilo cartunesco.
- A baixa é uma mudança de estado; registros não são apagados no fluxo normal.
- Ativar RLS e limitar leitura/escrita às contas de loja via `public.eh_loja()`, conforme as regras do `banco-completo.sql`.
- A migração é aditiva: clientes antigos continuam operando normalmente; tabela e políticas novas não mudam permissões nem respostas de `products`/`repairs`.
- A migração será aplicada manualmente no Supabase antes de a versão do app que depende dela ser distribuída; nenhuma alteração será publicada automaticamente.
- Caleb vê somente `business=caleb`; os demais perfis veem somente `business=imprts`. A restrição também se aplica ao detalhe, edição e seleção de ordem.
- Nenhum `git push`, release do Mac, deploy do web ou alteração remota no Supabase sem uma solicitação explícita separada.

## Review Focus

- Mac JSON snapshot from an older app missing new Fiados fields — load existing snapshots and default new arrays/sets/cursors safely.
- Supabase migration absent when a new client opens — report Fiados unavailable but keep existing product, repair, and activity sync online.
- Rapid edit/payment with offline reconnection — retain local pending writes and avoid overwriting newer remote records.
- Caleb-linked debt opened by another profile — enforce business visibility at route, detail, edit, service picker, and native page boundaries.
- Private photo upload, signed reads, or expired URL — keep the record usable without a photo and never expose a public URL.

---

### Task 1: Add additive Supabase schema and policies

**Files:**
- Create: `site/supabase/fiados.sql`
- Modify: `site/supabase/banco-completo.sql`

**Interfaces:**
- Consumes: existing `public.repairs`, `public.eh_loja()`, authenticated account policy patterns, and `updated_at` trigger conventions.
- Produces: `public.fiados` with UUID, customer fields, `photo_path`, description, amount, nullable `repair_id`, `business`, `status`, created/updated/paid timestamps, creator; private `fiados` storage bucket and account-restricted policies.

- [ ] **Step 1: Write the idempotent migration** using `create table if not exists`, a nonnegative numeric amount check, required name/description checks, status check (`pendente`/`pago`), nullable FK to repairs with `on delete set null`, `business` check (`imprts`/`caleb`), index on `updated_at`, and the repository's update timestamp trigger pattern.
- [ ] **Step 2: Add RLS and storage policies** for authenticated store accounts via `public.eh_loja()`; make the photo bucket private; restrict policies to the `fiados` bucket and permit only image content types with a bounded file size.
- [ ] **Step 3: Add the same SQL to `banco-completo.sql`** without changing existing table policies or function behavior; ensure rerunning it remains safe.
- [ ] **Step 4: Review SQL against deployed schema** using the documented `banco-completo.sql` as reference; do not connect to or mutate Supabase from the agent.

### Task 2: Implement web data and photo operations

**Files:**
- Modify: `site/sistema/oon0qbdj6w/core.js`

**Interfaces:**
- Consumes: `rest()`, `token()`, `S.repairs`, existing sync lifecycle.
- Produces: `S.fiados`; `createFiado(fields): Promise<Fiado>`, `updateFiado(id, fields): Promise<Fiado>`, `loadPaidFiados(): Promise<Fiado[]>`, `uploadFiadoPhoto(id, blob): Promise<string>`, and `fiadoPhotoURL(path): Promise<string>`; failures from this table do not mark unrelated app sync as failed.

- [ ] **Step 1: Add record normalization and business visibility helpers**: infer `business` from linked repair or current user; use the active user's business filter before selection/rendering; never trust a route id without rechecking visibility.
- [ ] **Step 2: Add pending-record synchronization** to full load and incremental sync using `updated_at`; merge by id; hide paid rows from active lists but retain status updates so a remote payment removes an item from pendências.
- [ ] **Step 3: Add focused database operations** for create/update/mark-paid with `updated_at`, `paid_at`, and creator fields; update `S.fiados` only after a successful remote write.
- [ ] **Step 4: Add private photo upload and signed URL reads** using existing auth token handling; fail the photo operation clearly without blocking the rest of the form.
- [ ] **Step 5: Treat a missing table/bucket as a Fiados-only availability error**; keep existing sync of products, repairs, activity, and KV functioning.

### Task 3: Build the web Fiados page and shared form

**Files:**
- Create: `site/sistema/oon0qbdj6w/telas-fiados.js`
- Modify: `site/sistema/oon0qbdj6w/app.js`
- Modify: `site/sistema/oon0qbdj6w/ui.js`
- Modify: `site/sistema/oon0qbdj6w/app.css`
- Modify: `site/sistema/oon0qbdj6w/telas-servicos.js`

**Interfaces:**
- Consumes: Task 2 functions; route conventions (`go`, `route`, `sheet`, `confirmSheet`); repair visibility helpers.
- Produces: `fiados()`/`fiadosBind()` screen; shared `openFiadoForm({repair?, onSave})`; a `fiados` route available to service-capable profiles; `piggy` icon in web icon map.

- [ ] **Step 1: Implement pending list and record detail** with customer, description, amount, linked service, status and dates; show only pending records by default; create an explicit **Histórico** action that switches to paid records, and return to pending without merging both lists.
- [ ] **Step 2: Implement the reusable create/edit sheet** with required name/description/amount, optional nickname/phone/Instagram/photo, and optional visible repair picker; preserve custom description and amount when selecting a repair.
- [ ] **Step 3: Add image selection and preview** using the existing image crop sheet conventions where possible; offer remove/skip and show upload failure without falsely saving a photo path.
- [ ] **Step 4: Add mark-paid confirmation** and transition out of the pending list only after the database write succeeds; set payment time and make repeated clicks idempotent.
- [ ] **Step 5: Register the route and menu item** for Rafael, Funcionário, and Caleb with route-level business checks; add the `piggy` line icon and concise empty/loading/error states.
- [ ] **Step 6: Add the order-form Fiado button** for new orders. Hold the fiado draft while the OS form is open; after `createRepair` returns the repair id, create the fiado with that id. If that write fails, leave the order intact and offer a retry linked to the saved order.
- [ ] **Step 7: Add scoped open/close and hover transitions** to CSS, with keyboard focus and `prefers-reduced-motion`; inherit desktop shell from the separate parity plan and preserve the current mobile layout.

### Task 4: Add Mac local model and persistence

**Files:**
- Modify: `Sources/Data/Models.swift`
- Modify: `Sources/Data/Store.swift`

**Interfaces:**
- Consumes: `RepairOrder`, `Account`, `ISODates`, Store change notifications and JSON snapshot.
- Produces: Codable `Fiado` model; `Store.fiados`, `pendingFiados`, `fiadoCursor`; `createFiado(_:by:) -> Fiado`, `updateFiado(_:by:)`, `mergeRemote(fiados:)`, `acceptPushed(fiados:sent:)`.

- [ ] **Step 1: Define Codable `Fiado`** with explicit snake_case coding keys matching the SQL table, enum status and business, nullable repair id/photo path/optional contacts, dates and numeric amount.
- [ ] **Step 2: Extend Store's snapshot with Fiados and cursor/pending ids**; implement custom snapshot decoding or optional fields with empty defaults so snapshots produced by older app builds continue loading without backup recovery.
- [ ] **Step 3: Implement local create/update/merge** that mark ids pending, schedule atomic save, post `.storeChanged`, and call `SyncEngine.shared.pushSoon()`; do not create hard deletes.
- [ ] **Step 4: Enforce business visibility in Store query helpers** and allow service references only to the same business as the signed-in user.

### Task 5: Add Mac pull/push and private photo access

**Files:**
- Modify: `Sources/Data/SyncEngine.swift`
- Modify: `Sources/Data/Store.swift` only if a sync acknowledgement helper needs correction.

**Interfaces:**
- Consumes: Task 4 `Store` methods; existing `rest`, `upload`, `removeFile`, token refresh and sync cycle.
- Produces: incremental Fiados pull by `updated_at`, queued push/acknowledgement, and authenticated private photo upload/download/signing helpers.

- [ ] **Step 1: Insert Fiados push/pull into the existing sync sequence** after repairs; use an explicit column list, merge by id, and persist the independent Fiados cursor.
- [ ] **Step 2: Keep Fiados schema errors nonfatal to the existing sync cycle**; surface an unavailable state for the Fiados page while preserving product/repair/activity sync and the global online indicator.
- [ ] **Step 3: Add safe queue acknowledgement** so failed POSTs retain pending ids and successful POSTs only clear the ids included in that request.
- [ ] **Step 4: Add authenticated private-photo operations** without public bucket URLs; ensure expired signed reads can be renewed and no-photo records still render.

### Task 6: Build native Fiados page and repair integration

**Files:**
- Modify: `Sources/Screens/Shell.swift` (add `PageID.fiados`, page title/icon, account page lists and page factory)
- Create: `Sources/Screens/FiadosPage.swift`
- Modify: `Sources/Screens/RepairsPage.swift`
- Modify: `Sources/Theme/Icons.swift`

**Interfaces:**
- Consumes: Task 4 Store API and Task 5 sync/photo helpers; existing `Page`, `Sheet`, `Button`, `Field`, `Theme`, and `RepairSheet` patterns.
- Produces: AppKit Fiados page with pending/history modes, shared person/debt form sheet, payment/edit actions, and piggy-bank icon; new-repair integration carries a pending Fiado draft until `Store.create` returns a repair id.

- [ ] **Step 1: Register `PageID.fiados`** in page title/icon and account page arrays; add a `FiadosPage` case in `Shell.page(_:)`; show only to Rafael, Funcionário, Caleb and keep voice accounts unchanged.
- [ ] **Step 2: Implement pending and history page states** with an explicit history button, business-filtered record visibility, list/detail information, empty/error states, and AppKit controls matching current typography/surfaces.
- [ ] **Step 3: Implement the create/edit Fiado sheet** with required and optional fields, amount parser, photo picker/crop, and optional repair picker constrained to visible same-business services.
- [ ] **Step 4: Implement mark-paid confirmation and edit operations** via Store; animate row removal/feedback briefly and respect macOS reduced-motion preference.
- [ ] **Step 5: Add the Fiado action to `RepairSheet` for new orders**; hold the draft in sheet state, create the order first, then create the associated Fiado; on failure preserve the order and offer retry tied to its returned id.
- [ ] **Step 6: Add a thin-line piggy-bank vector** to the native `Icons` path map and use it in sidebar/page actions.

### Task 7: Cross-platform verification and handoff

**Files:**
- Modify: `site/sistema/oon0qbdj6w/index.html`, `app.js`, `core.js`, `ui.js`, `telas-fiados.js`, `telas-servicos.js`, `app.css`, `sw.js` for cache invalidation.
- Modify: `Sources/Data/Models.swift`, `Store.swift`, `SyncEngine.swift`, `Sources/Screens/Shell.swift`, `FiadosPage.swift`, `RepairsPage.swift`, `Sources/Theme/Icons.swift` as required by verification findings.
- Deliver: SQL migration `site/supabase/fiados.sql` for manual application.

**Interfaces:**
- Consumes: all prior task interfaces; existing IMPRTS app and local web system.
- Produces: verified local source changes and the migration script; does not apply the SQL or publish either client.

- [ ] **Step 1: Run JavaScript syntax checks** with `node --check` on each changed JS module and verify module URLs/cache versions match `index.html` and `sw.js`.
- [ ] **Step 2: Build the native app** with `xcodegen generate --quiet` followed by `xcodebuild -project IMPRTS.xcodeproj -scheme IMPRTS -configuration Debug -destination 'generic/platform=macOS' build`; do not run release/signing/publishing scripts.
- [ ] **Step 3: Exercise the web flow locally**: required-only manual Fiado; all optional fields and photo; attach open and completed orders; create order from Fiado button; payment; history only after its explicit action; direct route/visibility checks for all three profiles.
- [ ] **Step 4: Exercise Mac local/offline flow**: open old snapshot, create/edit/mark paid offline, confirm pending ids survive restart, reconnect to local/mock endpoint or authorized staging, and confirm queued changes merge without duplicate rows.
- [ ] **Step 5: Verify web ↔ Mac synchronization** on both directions for create, edit, service link, and payment; confirm Caleb and shop records stay separated and photos remain private.
- [ ] **Step 6: Verify desktop/mobile visuals**: desktop shell parity at 1440×900, mobile web unchanged at 390×844, native layout at current Mac window size; include empty, error, pending and history states.
- [ ] **Step 7: Deliver the SQL migration and state that it must be applied before distributing a client version that expects the table**; leave the web undeployed and the Mac unreleased until separately requested.

