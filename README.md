This is a [Next.js](https://nextjs.org) project bootstrapped with [`create-next-app`](https://nextjs.org/docs/app/api-reference/cli/create-next-app).

## Getting Started

First, run the development server:

```bash
npm run dev
# or
yarn dev
# or
pnpm dev
# or
bun dev
```

Open [http://localhost:3000](http://localhost:3000) with your browser to see the result.

Title: Next.js App Router Challenge — Roles & Permissions Matrix Editor

Goal
Build an admin screen to manage a Roles × Permissions matrix. 

The UI lets users:
  1) View a grid (table) of roles (columns) and permissions (rows).
  2) Toggle individual cells (grant/revoke).
  3) Bulk-toggle a whole row (all roles for a permission) or a whole column (all permissions for a role).
  4) Filter by permission name.
  5) Persist changes via API with optimistic updates and rollback on error.

What to Build
1) Routes
   - / (redirect to /admin/permissions)
   - /admin/permissions — render the matrix editor.

2) Data Model (TypeScript)
   type Role = { id: string; name: string; description?: string };
   type Permission = { id: string; name: string; description?: string; group?: string };
   // Assignment is a boolean per (role, permission) pair

3) API (Next.js Route Handlers under /app/api)
   Seed initial data in memory (module-scope singleton) OR write to /tmp/permissions.json (no DB).
   - GET /api/roles                  -> Role[]
   - GET /api/permissions            -> Permission[]
   - GET /api/assignments            -> { [roleId: string]: { [permissionId: string]: boolean } }
   - PATCH /api/assignments/toggle   -> body: { roleId: string; permissionId: string; value: boolean }
   - PATCH /api/assignments/row      -> body: { permissionId: string; value: boolean } // apply to all roles
   - PATCH /api/assignments/column   -> body: { roleId: string; value: boolean }       // apply to all permissions

  
   Requirements:
     • Validate payloads with Zod; return 400 on invalid input.
     • Keep server authoritative; normalize assignments so all missing pairs default to false.

4) UI (App Router + Client/Server Components)
   - Table/grid where rows = permissions and columns = roles.
   - Column header: role name + a tri-state bulk checkbox (checked, unchecked, indeterminate).
   - Row header: permission name + tri-state bulk checkbox.
   - Body cells: checkboxes (accessible) with visible focus, toggling the boolean.
   - Filter input above the table to filter permissions by name (client-side).
   - Sticky headers (top and left) for good UX on large matrices.
   - Empty/loading states + basic skeletons.

5) State & Data Fetching
   - Use React Query (TanStack Query) or a simple SWR fetcher.
   - Implement optimistic updates for cell, row, and column changes:
     • Update UI immediately.
     • On API error (simulated), rollback to previous state and show a toast.

6) Styling & UX
   - Use Tailwind (preferred) or minimal CSS modules. Keep it clean and responsive.
   - Tri-state checkboxes for bulk actions (ARIA friendly). Provide tooltips for headers.
   - Keyboard support: users can move focus across cells and toggle with Space/Enter.
   - Show counts per role (granted/total) and per permission (granted/roles).

Tech Constraints
- Next.js App Router + TypeScript.
- Allowed libs: zod, @tanstack/react-query (or swr), classnames (optional), radix-ui tooltip (optional), a tiny toast lib.
- No UI framework required; Tailwind OK. Avoid large component kits.
- No database; no serverless vendor SDKs.

Acceptance Criteria
- Table renders roles × permissions with sticky headers.
- Individual cell toggles persist (optimistic + rollback on simulated failure).
- Row and column bulk toggles work with visible tri-state indicators.
- Filter reduces visible permissions without losing selection state.
- Good accessibility: labels, keyboard navigation, focus outlines.
- Clean code structure; types are strict; no dead code.

Seed Data (example)
Roles:
  - admin, manager, analyst
Permissions:
  - leads.read, leads.write, deals.read, deals.write, templates.manage, users.manage, billing.read, billing.write
Assignments:
  - admin has all
  - manager has all except users.manage and billing.write
  - analyst has only *.read