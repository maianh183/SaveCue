# SaveCue

**Save Smarter. Find Faster. Revisit What Matters.**

SaveCue is an Android application designed to help users save, organize, search, and revisit content from multiple platforms, including Facebook, YouTube, TikTok, and web browsers.

The project focuses on addressing the common problem of saving useful content but forgetting to revisit it.

## Project Overview

SaveCue provides a centralized solution for managing saved content through Android's native sharing capabilities.

### Core Features

- **Quick Saving:** Save URLs, images, and files using Android Share Intent.
- **Content Organization:** Manage saved content with aliases, tags, and viewing statuses.
- **Search & Filter:** Find content using titles, filenames, aliases, tags, or statuses.
- **Reminder Notifications:** Receive reminders about unfinished content.
- **Content Revisit:** Reopen saved content in supported source applications.

## Project Documentation

### Add Bookmark UI (local prototype)

`src/screens/AddBookmarkScreen.tsx` is the single modal for manual entry and shared content. The Home FAB opens it with `initialData={null}`. A future share receiver can pass `AddBookmarkInitialData` (`title`, `url`, `source`, `thumbnailUrl`) to the same component. `HomeScreen` also accepts this prop at mount for integration previews; there is no native share receiver yet.

- URL and file content are mutually exclusive. Picking a file clears URL metadata; typing a new URL clears the selected file and its preview. Canceling the picker preserves the draft.
- URL input accepts domains without a scheme and normalizes them to HTTPS. The explicit lookup button or keyboard submit calls the existing `POST /metadata` API; typing does not issue requests. Titles come from the response, never from a generated hostname placeholder. Alias remains separate from the original title.
- Configure `EXPO_PUBLIC_METADATA_URL` in `.env.local` using `.env.example` (server base URL, without `/metadata`). Reload Expo after changing it. Without configuration, the modal shows an error and allows manual title entry; it never falls back to mock metadata. See [Metadata integration](docs/metadata-integration.md) for the contract, failure handling and validation results.
- Thumbnails can use the API image, an original device image URI, or a validated remote image URL. Custom thumbnails survive metadata reloads and are independent from the bookmark's URL/file content. Images are not uploaded or copied.
- Image/document selection uses the system document picker with `copyToCacheDirectory: false`. Only the original URI and file information are kept in memory. File opening checks read access, including stale document-provider metadata after deletion, and displays a retryable error if unavailable.
- Tags share Home's global state and validation with Tag Management. Creating a tag selects it immediately; canceling the bookmark does not delete the global tag.
- Add and Edit share `ReminderEditor` and date/time validation. Reminder editing prompts before discarding changes, but not when unchanged. Saving stores the reminder timestamp; this flow does not schedule an OS notification.
- Bookmark/tag state is in memory and resets when the app restarts. Metadata extraction uses the existing external service; there is no bookmark storage API, database, file import/copy, or Share Intent implementation in this flow.

Validation commands: `npx tsc --noEmit` and `npx expo lint`. Android checks should cover blank/initial-data opening, URL/file replacement, tag synchronization, all statuses, date/time dialogs, keyboard/footer placement, save/filter/stat updates, and deleting the original file before opening its bookmark. Existing notification and dropdown gesture behavior should also be regression-tested.

All project documentation is maintained in the [SaveCue GitHub Wiki](https://github.com/SaveCue-Team/SaveCue/wiki).

| Section | Documentation |
|---|---|
| Project Direction | [Project Direction](https://github.com/SaveCue-Team/SaveCue/wiki/Project-Direction) |
| Mobile Product Rationale | [Mobile Product Rationale](https://github.com/SaveCue-Team/SaveCue/wiki/Mobile-Product-Rationale) |
| Critical Assumptions | [Critical Assumptions](https://github.com/SaveCue-Team/SaveCue/wiki/Critical-Assumptions) |
| Evidence Plan | [Evidence Plan](https://github.com/SaveCue-Team/SaveCue/wiki/Evidence-Plan) |
| User / Market Research | [User Market Research](https://github.com/SaveCue-Team/SaveCue/wiki/User-Market-Research) |
| Existing Solutions & Alternatives | [Existing Solutions](https://github.com/SaveCue-Team/SaveCue/wiki/Existing-Solutions) |
| Evidence Evaluation & Decisions | [Evidence Evaluation](https://github.com/SaveCue-Team/SaveCue/wiki/Evidence-Evaluation) |
| Business Canvas | [Business Canvas](https://github.com/SaveCue-Team/SaveCue/wiki/Business-Canvas) |
| Impact–Effort Matrix | [Impact–Effort Matrix](https://github.com/SaveCue-Team/SaveCue/wiki/Impact-Effort-Matrix) |
| MVP Scope | [MVP Scope](https://github.com/SaveCue-Team/SaveCue/wiki/MVP-Scope) |
| User Stories | [User Stories](https://github.com/SaveCue-Team/SaveCue/wiki/User-Stories) |
| Critical User Flows | [Critical User Flows](https://github.com/SaveCue-Team/SaveCue/wiki/Critical-User-Flows) |
| Project Plan | [Project Plan](https://github.com/SaveCue-Team/SaveCue/wiki/Project-Plan) |
| Traceability | [Traceability](https://github.com/SaveCue-Team/SaveCue/wiki/Traceability) |

## User Research

The initial research collected **47 survey responses** to investigate users' content-saving habits, difficulties retrieving saved information, and interest in a centralized content management solution.

The findings are used to inform product decisions, validate critical assumptions, and prioritize MVP features.

**Research Evidence:** [Survey Summary](research/survey-summary.md)

The original survey responses are not publicly shared because they may contain participants' personal contact information.

## MVP Scope

The initial Android MVP focuses on four main capabilities:

1. Saving content from external applications.
2. Organizing and searching saved content.
3. Tracking content viewing status.
4. Reminding users to revisit unfinished content.

Advanced capabilities such as AI summarization, OCR, full-text search, and multi-device synchronization are excluded from the initial MVP.

## Project Management

Development activities are managed through GitHub Issues, Milestones, and Projects.

| Resource | Link |
|---|---|
| GitHub Organization | [SaveCue-Team](https://github.com/SaveCue-Team) |
| Repository | [SaveCue](https://github.com/SaveCue-Team/SaveCue) |
| Project Board | [Organization Projects](https://github.com/orgs/SaveCue-Team/projects/2/views/1) |
| GitHub Issues | [Issues & Backlog](https://github.com/SaveCue-Team/SaveCue/issues) |
| Milestones | [Development Milestones](https://github.com/SaveCue-Team/SaveCue/milestones) |
| Project Wiki | [Documentation](https://github.com/SaveCue-Team/SaveCue/wiki) |

### Development Workflow

Backlog → To Do → In Progress → Review → Done

### Development Milestones

| Milestone | Focus |
|---|---|
| M0 — Project Planning & Setup | Project requirements, documentation, and planning |
| M1 — UX Foundation | User experience and navigation design |
| M2 — Core Saving | Android Share Intent and local data storage |
| M3 — Content Organization | Content management, search, and retrieval |
| M4 — Reminder & Revisit | Reminder notifications and settings |
| M5 — Testing & Validation | MVP testing and user validation |

## Technology Direction

### Android UI data layer

The current `SaveCue_Self` frontend uses repository-based, backend-first reads with explicit
mock fallback. Only `POST /metadata` has an approved API contract; Bookmark, Tags,
Notification and Reminder CRUD currently remain in memory. No SQLite integration or CRUD
endpoints are assumed. See [Data layer and Android Core reuse review](docs/data-layer.md)
for source modes, environment variables, fallback rules and integration boundaries.

The product directions below are planning context, not a claim that persistence is implemented.

- **Platform:** Android
- **Architecture:** To be finalized during technical design
- **Storage:** Local-first data persistence
- **Integration:** Android Share Intent
- **Notifications:** Android notification and background scheduling mechanisms

Technical implementation details will be refined during the development phase.

## Project Status

**Current Phase:** Project Planning & Setup

The team is establishing the product foundation, organizing development tasks, and preparing for the design and implementation of the MVP.

---

**SaveCue — Turn saved content into useful knowledge.**
