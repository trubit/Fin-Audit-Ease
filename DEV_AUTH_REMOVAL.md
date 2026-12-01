# FinAuditEase — Temporary Development Authentication Removal Checklist (Post-Phase 18)

## Executive Summary

This document details the exact files, routes, components, layout mounts, and store modifications to remove when the genuine backend authentication and business APIs are deployed and operational.

> [!IMPORTANT]
> **DO NOT PERFORM THIS DELETION UNTIL THE BACKEND AUTH SERVICE IS FULLY DEPLOYED.**
> While the backend is in progress, the temporary development auth system (`DEV_AUTH`) powers local UI development, role simulation (`AUDITOR`, `FINANCE_USER`, `ADMIN`), and route testing.

---

## 1. Files & Directories to Delete

Delete the entire temporary development feature directory and its associated test files:

```bash
# Delete dev-auth feature folder (all components, services, pages, and utils)
rm -rf src/features/dev-auth/

# Delete dev-auth unit tests
rm src/features/dev-auth/__tests__/devAuth.test.ts

# Delete this removal guide
rm DEV_AUTH_REMOVAL.md
```

### Complete Inventory of Files to be Deleted:
- `src/features/dev-auth/types.ts`
- `src/features/dev-auth/constants.ts`
- `src/features/dev-auth/index.ts`
- `src/features/dev-auth/services/devAuthService.ts`
- `src/features/dev-auth/utils/isDevAuthEnabled.ts`
- `src/features/dev-auth/components/DevRoleSwitcher/DevRoleSwitcher.tsx`
- `src/features/dev-auth/components/DevRoleSwitcher/DevRoleSwitcher.css`
- `src/features/dev-auth/pages/DevLoginPage.tsx`
- `src/features/dev-auth/pages/DevLoginPage.css`
- `src/features/dev-auth/__tests__/devAuth.test.ts`
- `DEV_AUTH_REMOVAL.md`

---

## 2. Router Cleanup in `src/app/router/routes.tsx`

1. **Remove Imports & Lazy Loaders**:
   ```tsx
   // REMOVE:
   import { isDevAuthEnabled } from '@/features/dev-auth/utils/isDevAuthEnabled'

   // REMOVE:
   const DevLoginPage = lazy(() =>
     import('@/features/dev-auth/pages/DevLoginPage').then((m) => ({ default: m.DevLoginPage }))
   )
   ```

2. **Remove Conditional Route Entries**:
   Remove the conditional route definitions for `/dev-login` and `/dev-auth`:
   ```tsx
   // REMOVE THIS BLOCK:
   ...(isDevAuthEnabled() && DevLoginPage
     ? [
         {
           path: '/dev-login',
           element: (
             <Suspense fallback={<RouteSuspenseFallback />}>
               <DevLoginPage />
             </Suspense>
           ),
         },
         {
           path: '/dev-auth',
           element: (
             <Suspense fallback={<RouteSuspenseFallback />}>
               <DevLoginPage />
             </Suspense>
           ),
         },
       ]
     : []),
   ```

---

## 3. Layout Cleanup in `AppLayout.tsx` & `AdminLayout.tsx`

### 3.1 `src/layouts/AppLayout.tsx`
1. **Remove Imports**:
   ```tsx
   // REMOVE:
   import { DevRoleSwitcher } from '@/features/dev-auth/components/DevRoleSwitcher/DevRoleSwitcher'
   import { isDevAuthEnabled } from '@/features/dev-auth/utils/isDevAuthEnabled'
   ```

2. **Remove JSX Mount**:
   ```tsx
   // REMOVE:
   {isDevAuthEnabled() && (
     <ErrorBoundary fallback={null}>
       <DevRoleSwitcher />
     </ErrorBoundary>
   )}
   ```

### 3.2 `src/layouts/AdminLayout.tsx` (Phase 18 Admin Platform)
1. **Remove Imports**:
   ```tsx
   // REMOVE:
   import { DevRoleSwitcher } from '@/features/dev-auth/components/DevRoleSwitcher/DevRoleSwitcher'
   import { isDevAuthEnabled } from '@/features/dev-auth/utils/isDevAuthEnabled'
   ```

2. **Remove JSX Mount**:
   ```tsx
   // REMOVE:
   {isDevAuthEnabled() && (
     <ErrorBoundary fallback={null}>
       <DevRoleSwitcher />
     </ErrorBoundary>
   )}
   ```

---

## 4. Login Pages Cleanup

### 4.1 Client Login Page Cleanup in `src/pages/public/LoginPage.tsx`

1. **Remove Import**:
   ```tsx
   // REMOVE:
   import { isDevAuthEnabled } from '@/features/dev-auth/utils/isDevAuthEnabled'
   ```

2. **Remove Dev Login Shortcut Link**:
   Remove the conditional rendering of the development login shortcut banner/link in `LoginPage.tsx`:
   ```tsx
   // REMOVE:
   {isDevAuthEnabled() && (
     <Link to="/dev-login" className="dev-login-shortcut-link">
       {t('devAuth.bannerTitle', 'Development Preview Mode')}
     </Link>
   )}
   ```

### 4.2 Administrator Login Page Cleanup in `src/pages/admin/AdminLoginPage.tsx`

1. **Remove Imports**:
   ```tsx
   // REMOVE:
   import { isDevAuthEnabled } from '@/features/dev-auth/utils/isDevAuthEnabled'
   import { devAuthService } from '@/features/dev-auth/services/devAuthService'
   ```

2. **Remove Development Preview Handlers**:
   ```tsx
   // REMOVE:
   const handleDevLogin = () => {
     devAuthService.loginAsDev('ADMIN')
     navigate(returnPath, { replace: true })
   }

   const handleAutoFillDemo = () => {
     setEmail('admin.platform@finauditease.ng')
     setPassword('AdminSecurePassword2026!')
   }
   ```

3. **Remove Development Preview JSX Block**:
   ```tsx
   // REMOVE:
   {isDevAuthEnabled() && !temporaryToken && (
     <div className="admin-dev-preview-box">
       <div className="admin-dev-preview-header">
         <ShieldCheck size={18} className="admin-dev-preview-icon" aria-hidden="true" />
         <span className="admin-dev-preview-title">{t('devAuth.bannerTitle', 'DEVELOPMENT PREVIEW MODE')}</span>
       </div>
       <p className="admin-dev-preview-desc">
         {t('devAuth.adminPreviewDesc', 'Instant administrator preview access is enabled for frontend inspection. Bypass credentials and enter the console directly.')}
       </p>
       <div className="admin-dev-preview-actions">
         <button
           type="button"
           className="admin-dev-preview-btn admin-dev-enter-btn"
           onClick={handleDevLogin}
         >
           <ShieldCheck size={15} aria-hidden="true" />
           <span>{t('devAuth.enterAdmin', 'Enter Admin Platform')}</span>
           <ArrowRight size={14} aria-hidden="true" />
         </button>
         <button
           type="button"
           className="admin-dev-preview-btn admin-dev-autofill-btn"
           onClick={handleAutoFillDemo}
         >
           <span>{t('devAuth.autoFillDemo', 'Auto-fill Demo Credentials')}</span>
         </button>
       </div>
     </div>
   )}
   ```

4. **Remove CSS Rules in `src/pages/admin/AdminLoginPage.css`**:
   Remove the `.admin-dev-preview-*` CSS block (lines under `/* Development Preview Mode Card */`).

---

## 5. Session & Auth Store Cleanup

### 5.1 `src/features/auth/types.ts`
- Remove `authMode?: 'real' | 'development'` from `AuthState` interface:
  ```ts
  export interface AuthState {
    user: UserProfile | null
    status: AuthStatus
    isAuthenticated: boolean
    // REMOVE: authMode?: 'real' | 'development'
  }
  ```

### 5.2 `src/store/authStore.ts`
1. **Remove Imports & Constants**:
   ```ts
   // REMOVE:
   import { isDevAuthEnabled } from '@/features/dev-auth/utils/isDevAuthEnabled'
   const DEV_SESSION_KEY = 'fae_dev_auth_session'
   ```
2. **Remove `setDevAuthenticatedUser` from `AuthStoreState`**:
   ```ts
   export interface AuthStoreState extends AuthState {
     readonly setAuthenticatedUser: (user: UserProfile) => void
     // REMOVE: readonly setDevAuthenticatedUser: (user: UserProfile) => void
     readonly setUnauthenticated: () => void
     readonly setLoading: (loading: boolean) => void
   }
   ```
3. **Simplify Initial State**:
   Remove `getInitialDevSession()` and initialize directly:
   ```ts
   export const useAuthStore = create<AuthStoreState>((set) => ({
     user: null,
     status: 'loading',
     isAuthenticated: false,
     setAuthenticatedUser: (user) => { ... },
     setUnauthenticated: () => { ... },
     setLoading: (loading) => set({ status: loading ? 'loading' : 'unauthenticated' }),
   }))
   ```

### 5.3 `src/features/auth/hooks/useAuth.ts`
1. Remove `authMode` and `setDevAuthenticatedUser` from the hook return object.
2. In `logout()`, remove the `if (authMode === 'real')` branch and call `await authService.logout()` unconditionally.

### 5.4 `src/hooks/useSessionTimeout.ts`
1. **Remove Import**:
   ```ts
   // REMOVE:
   import { isDevAuthEnabled } from '@/features/dev-auth/utils/isDevAuthEnabled'
   ```
2. Simplify the timeout handler: Remove the development check branch and unconditionally dispatch session expiration redirect to `/login?session_expired=true`.

---

## 6. i18n Translation Key Cleanup

Remove the `"devAuth"` section from all 5 official localization files:
- `src/i18n/locales/en.json`
- `src/i18n/locales/yo.json`
- `src/i18n/locales/ig.json`
- `src/i18n/locales/ha.json`
- `src/i18n/locales/pcm.json`

---

## 7. Post-Removal Verification Checklist

After performing the deletions and cleanups, execute the following commands in the terminal:

```bash
# 1. Run linter to ensure no broken or unused imports
npm run lint

# 2. Run unit and integration tests
npm run test

# 3. Run TypeScript check and production build (Main & Admin platforms)
npm run build
npm run build:admin
```

**Expected Outcome:**
- 0 ESLint/oxlint warnings or errors.
- All test suites passing with 100% success.
- `tsc -b && vite build` and `vite build --mode admin` complete cleanly with 0 TypeScript compilation errors.

---

## 8. Temporary Mock Data & Mock Services (`src/mocks/`)

While backend APIs are being finalised, temporary demonstration records can be enabled in non-production environments by setting `VITE_ENABLE_MOCK_DATA=true`.

> [!WARNING]
> **STRICT PRODUCTION ISOLATION:**
> `isMockDataEnabled()` in `src/mocks/mock-config.ts` returns `false` whenever `VITE_APP_ENV === 'production'` OR `VITE_ENABLE_MOCK_DATA !== 'true'`.
> Never set `VITE_ENABLE_MOCK_DATA=true` in production `.env` or Vercel production environment variables.

### 8.1 Temporary Mock Data Inventory

| File Path | Purpose | Dummy / Demo Records Included | Feature / Pages Using It | Action Before Production |
| --- | --- | --- | --- | --- |
| `src/mocks/mock-config.ts` | Feature gate (`isMockDataEnabled()`) & `MockStoreState` schema | `MOCK_STORAGE_KEY = 'fae_dev_mock_store_v1'` | All mock-gated feature services & `DevMockBanner` | **Delete** |
| `src/mocks/mock-store.ts` | Local persistence & seed helper (`getMockStore`, `updateMockStore`, `resetMockStore`) | Persists temporary demo edits in browser `localStorage` | All mock services & `DevMockBanner` | **Delete** |
| `src/mocks/data/engagements.mock.ts` | Temporary engagements, milestones, members, and derived user/org records | 4 engagements (`ACTIVE`, `IN_REVIEW`, `OVERDUE`, `COMPLETED`), milestones, 4 team members | Dashboards (all roles), Engagements, Admin Users/Organisations/Subscriptions/Reports | **Delete** |
| `src/mocks/data/auditRequests.mock.ts` | Temporary PBC requests & comments | 6 PBC requests (`OPEN`, `SUBMITTED`, `IN_REVIEW`, `ACCEPTED`, `REJECTED`, `ADDITIONAL_INFO_REQUIRED`), 2 comments | Dashboards, Audit Requests, Admin Dashboard/Engagements/Reports | **Delete** |
| `src/mocks/data/checklists.mock.ts` | Separate Weekly, Month-End, and Pre-Audit demo checklists | Weekly (4 items), Month-End (5 items incl. `REJECTED` & overdue), Pre-Audit (5 items incl. `REJECTED` & overdue) | Weekly, Month-End, Pre-Audit Checklist pages & Dashboards | **Delete** |
| `src/mocks/data/documents.mock.ts` | Temporary uploaded document records & version history | 6 sample documents (`BANK_STATEMENT`, `TRIAL_BALANCE`, `TAX_RETURN`, etc.) & version history | Documents Repository, Audit Requests, Reviews | **Delete** |
| `src/mocks/data/reviews.mock.ts` | Temporary review queue records | 4 review items (`PENDING`, `IN_REVIEW`, `APPROVED`, `REJECTED`) & feedback notes | Review Queue & Review Detail pages | **Delete** |
| `src/mocks/data/notifications.mock.ts` | Temporary notifications | 5 notifications (unread rejections, overdue warnings, deadline reminders, approvals) | Notification Center, AppSidebar unread badge, Admin Notifications | **Delete** |
| `src/mocks/data/auditTrail.mock.ts` | Temporary audit trail records | 6 provenance events with sample SHA-256 hashes | Audit Trail, Admin Audit Trail, Admin Security, Admin Users | **Delete** |
| `src/mocks/data/communication.mock.ts` | Temporary chat channels, messages, scheduled/past meetings & recordings | 3 conversations (2 group, 1 private), messages, 2 meetings, 1 recording card | Audit Communication & Meetings (`CommunicationPage`), Admin Communication | **Delete** |

### 8.2 Temporary Mock Services & UI Indicators

| File Path | Purpose | Action Before Production |
| --- | --- | --- |
| `src/mocks/services/mock-audit.service.ts` | Interactive mock handlers for engagements & PBC audit requests | **Delete** |
| `src/mocks/services/mock-checklists.service.ts` | Interactive mock handlers for Weekly, Month-End & Pre-Audit CRUD, status updates, and document upload | **Delete** |
| `src/mocks/services/mock-documents-reviews.service.ts` | Interactive mock handlers for documents, reviews, notifications & audit trail | **Delete** |
| `src/mocks/services/mock-communication.service.ts` | Interactive mock handlers for conversations, messages, meetings, consent & recordings | **Delete** |
| `src/mocks/components/DevMockBanner.tsx` | Development banner (`Temporary Demo Data Mode`) + `Reset Demo Data` button | **Delete** |

---

## 9. Exact Removal Instructions for Mock Wiring in Production Services & Layouts

Delete `src/mocks/` (`rm -rf src/mocks/`) and remove all `isMockDataEnabled()` imports and early-return branches from the following files:

1. **`src/features/engagements/services/engagementService.ts`**
   - Remove `isMockDataEnabled` and `mockEngagementsService` imports.
   - Remove `if (isMockDataEnabled()) return mockEngagementsService.*` branches in `getEngagements`, `getEngagementById`, `createEngagement`, `getEngagementMilestones`, `getEngagementMembers`, `updateEngagement`, `assignAuditor`.
2. **`src/features/auditRequests/services/auditRequestService.ts`**
   - Remove `isMockDataEnabled` and `mockAuditRequestsService` imports.
   - Remove `if (isMockDataEnabled()) return mockAuditRequestsService.*` branches in all methods.
3. **`src/features/checklists/services/checklistService.ts`**
   - Remove `isMockDataEnabled` and `mockChecklistsService` imports.
   - Remove `if (isMockDataEnabled()) return mockChecklistsService.*` branches in all methods.
4. **`src/features/documents/services/documentService.ts`**
   - Remove `isMockDataEnabled` and `mockDocumentsService` imports.
   - Remove `if (isMockDataEnabled()) return mockDocumentsService.*` branches in `getDocuments`, `getDocumentById`, `getDocumentVersions`, `uploadDocument`, `deleteDocument`.
5. **`src/features/review/services/reviewService.ts`**
   - Remove `isMockDataEnabled` and `mockReviewsService` imports.
   - Remove `if (isMockDataEnabled()) return mockReviewsService.*` branches in all methods.
6. **`src/features/notifications/services/notificationService.ts`**
   - Remove `isMockDataEnabled` and `mockNotificationsService` imports.
   - Remove `if (isMockDataEnabled()) return mockNotificationsService.*` branches in all methods.
7. **`src/features/auditTrail/services/auditTrailService.ts`**
   - Remove `isMockDataEnabled` and `mockAuditTrailService` imports.
   - Remove `if (isMockDataEnabled()) return mockAuditTrailService.*` branches in `getAuditTrail` and `exportAuditTrail`.
8. **`src/features/communication/services/communicationService.ts`**
   - Remove `isMockDataEnabled` and `mockCommunicationService` imports.
   - Remove `if (isMockDataEnabled()) return mockCommunicationService.*` branches in all methods.
9. **`src/layouts/AppLayout.tsx` & `src/layouts/AdminLayout.tsx`**
   - Remove `DevMockBanner` and `isMockDataEnabled` imports and JSX mounts.
10. **`.env.example` & local `.env` files**
    - Remove `VITE_ENABLE_MOCK_DATA` and `VITE_ENABLE_DEV_AUTH`.

---

## 10. Backend Replacement Checklist (Confirmed Frontend Endpoints in `src/services/api/endpoints.ts`)

Before deleting `src/mocks/` and `src/features/dev-auth/`, confirm the backend implements the contracts defined in `src/services/api/endpoints.ts`:

- **Authentication & Session (`API_ENDPOINTS.AUTH`)**: `/api/v1/auth/login`, `/register`, `/logout`, `/refresh`, `/me`, `/forgot-password`, `/reset-password`, `/2fa/verify`, `/2fa/resend`, `/invitations/accept`, `/invitations/:token`
- **Admin Authentication & Platform (`API_ENDPOINTS.ADMIN`)**: `/api/v1/admin/auth/login`, `/2fa/verify`, `/logout`, `/me` (plus admin monitoring/user/organisation data)
- **Engagements (`API_ENDPOINTS.ENGAGEMENTS`)**: `GET/POST /api/v1/engagements`, `GET/PATCH /api/v1/engagements/:id`, `/milestones`, `/members`, `/invitations`
- **Audit Requests (`API_ENDPOINTS.AUDIT_REQUESTS`)**: `GET/POST /api/v1/audit-requests`, `GET/PATCH /api/v1/audit-requests/:id`, `/status`, `/comments`
- **Checklists (`API_ENDPOINTS.CHECKLISTS`)**:
  - `GET /api/v1/checklists/pre-audit`
  - `GET /api/v1/checklists/month-end`
  - `GET /api/v1/checklists/weekly`
  - `POST /api/v1/checklists/:checklistId/items`
  - `PUT /api/v1/checklists/:checklistId/items/:itemId`
  - `DELETE /api/v1/checklists/:checklistId/items/:itemId`
  - `POST /api/v1/checklists/:checklistId/items/:itemId/documents`
  - `POST /api/v1/checklists/:checklistId/submit-review`, `/sign-off`, `/lock`
- **Documents (`API_ENDPOINTS.DOCUMENTS`)**: `GET /api/v1/documents`, `POST /api/v1/documents/upload`, `GET/DELETE /api/v1/documents/:id`, `/download`, `/versions`
- **Reviews (`API_ENDPOINTS.REVIEWS`)**: `GET /api/v1/reviews`, `GET /api/v1/reviews/:id`, `/feedback`, `/approve`, `/reject`
- **Notifications (`API_ENDPOINTS.NOTIFICATIONS`)**: `GET /api/v1/notifications`, `PUT /:id/read`, `PUT /read-all`
- **Audit Trail (`API_ENDPOINTS.AUDIT_TRAIL`)**: `GET /api/v1/audit-trail`, `GET /api/v1/audit-trail/export`
- **Communication & Meetings (`API_ENDPOINTS.COMMUNICATION`)**: `/api/v1/communication/conversations`, `/messages`, `/meetings`, `/consent`, `/recordings`, `/provider-status`

---

## 11. Final Production Removal & Verification Procedure

1. Set `VITE_ENABLE_MOCK_DATA=false` and `VITE_ENABLE_DEV_AUTH=false` in all deployment environments.
2. Delete `src/mocks/` and `src/features/dev-auth/` and remove all imports listed in Sections 1–9.
3. Clear browser `localStorage` keys `fae_dev_mock_store_v1` and `fae_dev_auth_session`.
4. Verify no references remain:
   ```bash
   git grep -n "isMockDataEnabled\|isDevAuthEnabled\|src/mocks\|dev-auth" src/
   ```
   (Expected: 0 matches.)
5. Run full verification:
   ```bash
   npm run lint
   npm run test
   npm run build
   npm run build:admin
   ```
6. Confirm that when backend endpoints are unavailable in production, screens display honest loading, empty, or error states rather than any dummy records.

---

## 12. Mock-Data Translation Architecture & Cleanup Guide

### 12.1 Architecture Overview
While temporary mock/demonstration records (`src/mocks/data/*.mock.ts`) are active, user-facing descriptive text (titles, descriptions, rejection reasons, review notes, checklist instructions, notifications, audit trail descriptions, chat messages, meeting agendas, and recording titles) is localized across all five supported languages (**English `en`**, **Hausa `ha`**, **Igbo `ig`**, **Yoruba `yo`**, and **Nigerian Pidgin `pcm`**) using the existing `i18next` system:

- **Lookup Helper**: `src/i18n/localizeRecord.ts` (`localizeRecordText`)
  - Resolves `demoData.<category>.<recordId>.<field>` dynamically via `i18next` `t(...)` whenever the active language changes (zero page reload required).
  - Validates record IDs (`^[a-zA-Z0-9_-]+$`) and uses a `Map` for `categories` so prototype keys are blocked and live backend records fall back safely to their API text.
- **Translation Resources Containing Mock-Data Translations**:
  - `src/i18n/locales/en.json` → `demoData` namespace
  - `src/i18n/locales/ha.json` → `demoData` namespace
  - `src/i18n/locales/ig.json` → `demoData` namespace
  - `src/i18n/locales/yo.json` → `demoData` namespace
  - `src/i18n/locales/pcm.json` → `demoData` namespace
- **Mock-Data Translation Key Groups (`demoData.*`)**:
  - `demoData.engagements` (`eng-2026-001` .. `eng-2025-004`)
  - `demoData.milestones` (`ms-001` .. `ms-004`)
  - `demoData.auditRequests` (`req-2026-001` .. `req-2026-006`)
  - `demoData.requestComments` (`cmt-001`, `cmt-002`)
  - `demoData.reviews` (`rev-2026-001` .. `rev-2026-004`)
  - `demoData.reviewFeedback` (`fb-001`, `fb-002`)
  - `demoData.documents` (`doc-001`, `doc-002`)
  - `demoData.checklists` (`chk-weekly-2026-w48`, `chk-month-end-2026-11`, `chk-pre-audit-2026`)
  - `demoData.checklistItems` (`wk-item-1..4`, `me-item-1..5`, `pa-item-1..5`)
  - `demoData.notifications` (`notif-001` .. `notif-005`)
  - `demoData.auditTrail` (`at-001` .. `at-006`)
  - `demoData.conversations` (`conv-eng-001`, `conv-eng-002`, `conv-priv-001`)
  - `demoData.messages` (`msg-001..003`, `msg-201`, `msg-301`)
  - `demoData.meetings` (`mtg-001`, `mtg-002`)
  - `demoData.recordings` (`rec-001`)
  - `demoData.categories` (standard audit & checklist category labels)

### 12.2 Cleanup When Removing Mock Data
- **Safe to Remove**:
  - `src/mocks/` (all mock data files, services, and `DevMockBanner.tsx`)
  - The temporary demo-record ID sub-objects inside `demoData` (`engagements`, `milestones`, `auditRequests`, `requestComments`, `reviews`, `reviewFeedback`, `documents`, `checklists`, `checklistItems`, `notifications`, `auditTrail`, `conversations`, `messages`, `meetings`, `recordings`) once the backend supplies real localized/tenant records.
  - `src/i18n/__tests__/localizeRecord.test.ts` (or update it to test only permanent category localization).
- **MUST REMAIN (Permanent Application Translation System)**:
  - `src/i18n/index.ts` and `src/i18n/config.ts`
  - All permanent UI namespaces in `src/i18n/locales/{en,ha,ig,yo,pcm}.json`
  - `demoData.categories` (or migrate into a permanent `categories` namespace) if backend APIs return canonical English category names
  - `src/utils/dateUtils.ts` (including Igbo and Nigerian Pidgin month localization)
  - `src/i18n/__tests__/translationCoverage.test.ts`, `locales.test.ts`, and `languageSwitching.test.ts`



