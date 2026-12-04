<!-- BEGIN:nextjs-agent-rules -->
# This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` before writing any code. Heed deprecation notices.
<!-- END:nextjs-agent-rules -->

# Frontend Architecture & Code Organization Rules

When creating or refactoring pages and feature components in this project, always follow these rules:

1. **Separate Logic from UI/UX**:
   - **Logic (`hooks/<domain>/use-<feature>.ts`)**: State, side effects, auth guards/redirects, API/TanStack Query calls, derived computations, event handlers, and toast notifications. Keep hooks free of JSX, icons, and styling classes. Export a `Use<Feature>Return = ReturnType<typeof use<Feature>>` type.
   - **UI/UX (`components/<domain>/<feature>-view.tsx`)**: Pure presentation components receiving state and handlers via props. Keep animation variants and static UI mappings at module level.
   - **Entry / Route (`app/.../page.tsx` or wrapper component)**: Keep thin (~10–15 lines), only connecting the logic hook to the UI view component.

2. **Max 300 Lines per Component File**:
   - If any component file exceeds **300 lines of code**, split it further into smaller, cohesive sub-component files inside the same domain folder (`components/<domain>/...`).

