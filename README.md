# DevStudio — Front End Engineering II

A React + Vite multi-page workspace for managing a profile, building a resume, previewing a portfolio, creating forms and importing public GitHub repositories.

## Run locally

1. Install Node.js (LTS).
2. Open this project folder in VS Code.
3. Run `npm install`.
4. Run `npm run dev` and open the local URL shown in the terminal.
5. Run `npm test` for automated tests.
6. Run `npm run build` to create the production build in `dist/`.

## Demo sign-in

The Login screen is a frontend demo. It validates the entered email and password format and stores a local demo session in the browser. It is **not** connected to a real authentication server and must not be described as production authentication.

## Main modules

- **Login:** the supplied new-project login experience is retained.
- **My Identity:** editable profile details, skills, projects and profile photo.
- **Resume Studio:** seven selectable templates (Classic, Modern, Minimal, Elegant, Sidebar, Bold and Editorial), live preview, editable role/summary/skills, optional projects/education and browser print-to-PDF.
- **Portfolio Studio:** live portfolio preview with dark/light theme tabs and contact visibility control.
- **Form Studio:** ready-made Feedback, Event registration, Resume review, Portfolio review and Client inquiry templates; editable questions; short/long answer, email, multiple choice and checkbox inputs; preview/respond flow; local response storage; search, debounced search, sorting, pagination, confirmation modal and toast notifications.
- **GitHub Connect:** fetches public profile and repository information from the GitHub REST API with loading and error states.

## Syllabus alignment (25CSE0203)

The implementation intentionally uses the course's listed frontend topics: semantic HTML/JSX, CSS layout and responsive media queries, ES6 modules and array/object methods, fetch and async/await, browser storage and JSON, React components/props/state, hooks (`useState`, `useEffect`, `useRef`, `useMemo`, `useCallback`), reusable components, Context API, React Router and protected routes, form handling/validation, modal/tabs/dropdowns/toasts, search/filter/sort, REST API loading/error handling, debouncing and pagination, Jest/React Testing Library tests, lazy loading/code splitting and Vite production build.

No backend service, external UI framework, or non-course application framework is added. The GitHub feature only reads public API data.

## Important limitations

- Data is stored in this browser's localStorage; clearing browser data clears the local workspace.
- Demo sign-in is not secure authentication.
- GitHub public API requests may be rate-limited.
- Print-to-PDF uses the browser's print dialog.

## Latest project-library and syllabus updates

- My Identity → Project Library now imports public repositories directly from the GitHub REST API. Enter a username, fetch repositories, and add selected projects; imported projects are shared with the Portfolio and Resume views. Private repositories are not requested and no GitHub token is stored.
- The sidebar “Explore features” link now navigates to the dashboard workflow/features section, including when clicked from another workspace page.
- Identity and Resume now include phone and experience fields, and the resume preview displays those details alongside education, skills, and selected projects. Project repository links are available from the portfolio and resume previews.
- The existing form builder continues to support editable question types, required fields, preview/respond routes, local response collection, search, sorting, pagination, and delete confirmation.

These refinements follow the course topics available in the course plan and the DevStudio project brief. A separate official marking rubric was not present in the accessible files, so no marks/weightage have been assumed.

## Reliability, pagination and deployment

- GitHub REST requests use a shared `fetchJsonWithRetry` utility. Temporary network errors, HTTP 429 and server errors receive bounded exponential-backoff retries; non-retryable errors such as 404 are surfaced immediately.
- GitHub Connect loads repositories in pages of nine and supports automatic infinite loading with `IntersectionObserver`, plus a manual “Load more” fallback for accessibility and browsers without observer support.
- `vercel.json` and `netlify.toml` include SPA route rewrites so nested React Router URLs resolve after deployment. Deploy by importing this folder into Vercel or Netlify, using `npm run build` and `dist` as the output directory.
- Automated tests include focused coverage for the shared retry utility. Run `npm test` and `npm run build` locally before submitting; actual execution results depend on the local Node/npm environment.
