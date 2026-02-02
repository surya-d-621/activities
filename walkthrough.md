# Activity Log Walkthrough

## Overview

The Activity Log application has been initialized with a full-stack architecture:

- **Backend**: Node.js, Express, Prisma (SQLite).
- **Frontend**: React (Vite), TypeScript, CSS Modules (Premium Dark Theme).

## Features Implemented

- **Project Structure**: Monorepo-style setup with `/server` and `/client`.
- **Database Schema**:
  - `ActivityGroup`: Logical grouping of events.
  - `ActivityEntry`: Individual events with support for rich text descriptions.
  - `ActivityLabel` & `ActivityTag`: Categorization entities.
  - `ActivityReference`: Structure for linking items.
- **Backend API**:
  - RESTful endpoints for Groups and Entries.
  - Search and Filtering capabilities.
  - Hot reloading enabled with `nodemon`.
- **Frontend UI**:
  - **Layout**: Sidebar navigation with a modern, dark-themed aesthetic.
  - **Dashboard**: Grid view of Activity Groups with "New Group" creation form.
  - **Group Detail**: Vertical timeline of activities.
  - **Multimedia**: "Rich Text" description with @-mentions.
  - **Entry Management**: Create, Edit, and Delete activities.
  - **Mentions**: Type `@` to link other Groups or Entries. Mentions are highlighted and clickable.

## Usage Instructions

### 1. Start the Server

The backend runs on port 3001.

```bash
cd server
npm install
npx prisma db push
npm run dev
```

> [!NOTE]
> Database configuration is handled via `.env` and `prisma.config.ts`. The `DATABASE_URL` in `.env` is set to an absolute path to ensure reliability across environments.

### 2. Start the Client

The frontend runs on Vite's default port (usually 5173).

```bash
cd client
npm install
npm run dev
```

### 3. Verify

- Open the browser to the client URL.
- **Create Group**: Click the "New Group" button on the dashboard to create a fresh timeline.
- **Add Entries**:
  - Navigate to the group and click "+ Add Entry".
  - **Mentions**: In the description, type `@` to search and reference other groups or entries. Select a suggestion to insert a clickable link (e.g., `[[Device 005]]`).
  - **Tags**: Add tags like `incident` or `meeting` (comma separated).
- **Edit/Delete**: Hover over an existing entry to see the Edit (pencil) and Delete (trash) icons.
- **Navigation**: Click on a blue highlighted mention to navigate to that referenced item.

## Design

The application features a "Premium" dark mode design:

- **Colors**: Slate 900 background, Blue/Violet accents.
- **Components**: Glass-like cards, smooth hover effects, and clean typography (Inter).
- **Interactions**: Auto-complete for mentions, immediate UI updates for Create/Delete.

## Next Steps

- Implement full search UI page.
- Add support for file attachments.
