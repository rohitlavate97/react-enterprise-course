# Phase 15 – Real-Time, Files and Enterprise Data Features: handoff

```text
COURSE: React Scratch-to-Enterprise (master prompt v2). Learner: Rohit.
STATUS: Phase 15 delivered. NeoBank v0.3.0. Next: Phase 16 – Performance Optimization
  (NeoBank completes there).

REPO: tags phase-01..15-end. neobank/ 111 tests, 26 files (TS 7.1 + 6.0 clean); Storybook
  18 stories (+ LiveStatus x3). Bundle main 218.6 kB gzip (was 207.4), CSS 6.3 kB, lazy:
  CashflowChart 120.3 kB, write-excel-file 20.5 kB. mui-lab unchanged.
DEPS ADDED: zustand 5.1.1, write-excel-file 4.1.23 (universal-single-thread entry; browser
  entry uses a Web Worker); dev: eventsource 5.1.7 (test EventSource on fetch), fflate 0.8.
CONTRACT: GET /stream/events (text/event-stream; LiveEvent oneOf transaction.created |
  transfer.updated | balance.updated, discriminator mapping; Last-Event-ID header or
  lastEventId query); GET /accounts/{id}/statements?month (application/pdf,
  Content-Disposition filename + filename*); POST /kyc/documents (multipart documentType+file,
  max 5,000,000 bytes, 413/415 Problem codes FILE_TOO_LARGE/UNSUPPORTED_TYPE); GET
  /audit-events?cursor&limit&action (AuditPage items + nextCursor); NetworkSample schema for
  ws /ws/network-status.
MOCKS: live.ts bus (publish/subscribe with history, later() timers, resetLive), sse()
  handler with replay; transfers publish balance.updated, settle after settleMs (4000;
  setTransferSettleMs) → tx POSTED + transfer.updated COMPLETED; statements via pdf.ts
  (hand-built PDF, toPdfText WinAnsi-safe); kyc handler (typeof file check, sniff);
  audit seed 45 events + audit() on transfer/upload/statement; networkStatus.ts ws.link
  ('ws://*/ws/network-status'), subscribe message, sampleAt(tick) deterministic, IMPS
  incident ticks 30-39 of 40, setNetworkSampleInterval; demo.ts credit every 30 s (browser).
REALTIME (src/realtime): eventStream.openEventStream (EventSource + own reconnect with
  backoffDelay full jitter, lastEventId query, offline/online), liveEvents (Zod tied to
  contract → domain LiveEvent, null for unknown), applyLiveEvent (balance patch; transfer
  patch via setQueriesData + invalidate refetchType none; transaction invalidate account),
  useLiveUpdates (one stream in AppShell, dedupe ids (200), notifications via ref'd t),
  LiveStatus (dot + word, role=status).
NOTIFICATIONS (shared/notifications): Zustand store (items ≤50, toasts, notify outside
  React, resetNotifications), Toaster (polite + alert regions pre-rendered, 6 s, pause on
  hover/focus, errors persist, max 3), NotificationBell (Popover, unread count in name).
FILES: shared/files sniff (magic bytes), upload (XHR progress, abort, ApiError), download
  (filenameFromDisposition RFC 6266, saveBlob + revoke); api/files (uploadKycDocument,
  downloadStatement parseAs blob, listAuditEvents); features/kyc KycPage (drop on label,
  indeterminate then % progress, cancel, announcements), validateFile (MAX 5_000_000);
  accounts StatementDownload + recentMonths (bank tz).
EXPORT: transactions/export csv (csvField RFC 4180 + formula guard for text only, BOM,
  CRLF, bankDate), xlsx (lazy write-excel-file, typed cells), fetchAll (pages of 100, cap
  1000); ExportMenu (Popover; no display utility on popover root).
PAGES: /activity (useInfiniteQuery cursor, grouped by bank day, filter), /documents, /status
  (WebSocket, pause aria-pressed, announce transitions only). Nav: Overview, Activity,
  Documents, Network status. Header: LiveStatus, NotificationBell.
TESTS: test/eventSourcePolyfill FIRST import; resetLive + resetNotifications after each.
FINDINGS: MSW sse/ws; EventSource needed at handler creation; EventSource gives up on HTTP
  errors; patch vs invalidate; popover + flex always open; no upload progress under MSW SW
  (indeterminate); cross-realm instanceof File; 5 MiB shown 5.2 MB; PDF WinAnsi "¢¢¢¢";
  xlsx frozen 0.18.5 (CVE-2023-30533); CSV guard must skip numbers + BOM; +11.2 kB gzip;
  axe clean.
NEXT: Phase 16 – React Profiler, memo/useMemo/useCallback, React Compiler status, code
  splitting and route-based lazy loading, bundle budget (main is 218.6 kB gzip),
  virtualised 10,000-row transaction list (TanStack Virtual), Core Web Vitals. NeoBank
  complete after Phase 16.
```
