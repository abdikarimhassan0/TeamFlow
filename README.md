
# TeamFlow

A responsive project and task management application built with React, TypeScript, and Tailwind CSS.

TeamFlow provides a centralized workspace for organizing projects, managing tasks, tracking deadlines, and visualizing progress through an interactive dashboard and Kanban board.

## Live Demo

[Launch TeamFlow](https://team-flow-gray.vercel.app)

TeamFlow is deployed on Vercel and accessible on desktop and mobile devices.

## Screenshots

### Dashboard
Track task statistics, completion rates, project progress, and recent activity.

![TeamFlow Dashboard](screenshots/dashboard.png)

### Task Management
Create, edit, organize, search, and filter tasks.

![TeamFlow Tasks](screenshots/tasks.png)

### Project Management
Organize related tasks into projects and monitor their progress.

![TeamFlow Projects](screenshots/projects.png)

### Kanban Board
Manage tasks visually across To Do, In Progress, and Completed columns.

![TeamFlow Kanban Board](screenshots/kanban.png)

### Dashboard
- Overview of total, completed, pending, and overdue tasks.
- Interactive task completion chart.
- Project progress tracking.
- Recent activity feed.

### Task Management
- Create, edit, complete, and delete tasks.
- Assign tasks to projects.
- Set priorities, descriptions, and due dates.
- Search and filter tasks.
- Identify upcoming and overdue deadlines.

### Project Management
- Create, edit, and delete projects.
- Customize project colors.
- Track project completion percentages.
- Search and filter projects.
- Preserve associated tasks when a project is deleted.

### Kanban Board
- To Do, In Progress, and Completed columns.
- Drag-and-drop task management on desktop.
- Alternative status controls for mobile and keyboard users.
- Task creation and editing directly from the board.

### Data Persistence
- Automatic saving using browser LocalStorage.
- Data restoration after page refresh.
- Stored data validation.
- Recovery from corrupted data.
- Notifications for storage failures.

### User Experience
- Responsive desktop and mobile layouts.
- Accessible form controls and keyboard navigation.
- Form validation and confirmation dialogs.
- Toast notifications and empty states.
- Reduced-motion support.

## Technology Stack

| Technology | Purpose |
| --- | --- |
| React | Component-based user interface |
| TypeScript | Type safety and data modeling |
| Tailwind CSS | Styling and responsive layouts |
| Vite | Development server and production builds |
| Recharts | Dashboard data visualization |
| Lucide React | Interface icons |
| React Context API | Shared application state |
| React useReducer | Application state updates |
| LocalStorage | Browser-based data persistence |
| Oxlint | Static code analysis |

## Project Structure

```text
TeamFlow/
├── public/
├── src/
│   ├── components/
│   │   ├── board/
│   │   ├── dashboard/
│   │   ├── layout/
│   │   ├── projects/
│   │   ├── tasks/
│   │   └── ui/
│   ├── context/
│   ├── data/
│   ├── hooks/
│   ├── pages/
│   ├── types/
│   ├── utils/
│   ├── App.tsx
│   ├── index.css
│   ├── main.tsx
│   └── navigation.ts
├── index.html
├── package.json
├── tsconfig.json
├── vite.config.ts
└── README.md
```

## Application Architecture

TeamFlow uses a component-based architecture that separates the user interface, application state, business logic, and data persistence.

React Context provides shared access to tasks, projects, and activity records. The useReducer hook manages state transitions, allowing changes made on one page to be reflected throughout the application.

Utility functions handle filtering, date calculations, project progress, dashboard statistics, and storage validation.

LocalStorage preserves application data between browser sessions without requiring a backend server.

## Getting Started

### Prerequisites

- Node.js compatible with the project's Vite version
- npm
- Git

### Installation

1. Clone this repository using its GitHub clone URL.

2. Navigate into the project directory:

```bash
cd TeamFlow
```

3. Install dependencies:

```bash
npm install
```

4. Start the development server:

```bash
npm run dev
```

5. Open the local URL displayed in your terminal.

## Available Commands

| Command | Description |
| --- | --- |
| `npm run dev` | Start the development server |
| `npm run build` | Create a production build |
| `npm run preview` | Preview the production build |
| `npm run lint` | Run static code analysis |
| `npx tsc -b` | Check TypeScript compilation |

## Testing and Quality

Manual testing covered:

- Task and project creation, editing, and deletion.
- Search and filtering.
- Kanban status changes.
- Dashboard statistics and project progress.
- Form validation and empty states.
- Data persistence across browser sessions.
- Corrupted storage recovery.
- Storage failure handling.
- Responsive layouts and keyboard navigation.

The application passed TypeScript compilation, production build, and lint checks during development.

### Lighthouse Performance

A mobile Lighthouse audit of the production dashboard produced the following results:

| Category | Score |
| --- | --- |
| Performance | 93 |
| Accessibility | 100 |
| Best Practices | 100 |
| SEO | 91 |

These results represent a single development-time audit of the dashboard. Scores may vary depending on the environment and device.

## Current Limitations

- Data is stored locally in the user's browser.
- No backend server or external database.
- No user authentication or shared workspaces.
- No cross-device synchronization.
- Native drag-and-drop is primarily designed for desktop users.
- Testing is currently manual rather than automated.

## Future Improvements

- Automated unit and integration tests.
- Backend API and database integration.
- User authentication.
- Shared project workspaces.
- Dark mode.
- Additional task sorting options.
- Data import and export.
- Improved touch-based drag-and-drop.

## Development and Learning

TeamFlow was created as a personal Computer Science project for developing my skills and knowledge of frontend development and creating full-fledged applications.

During the process, I tried different techniques of designing the interface, managing the components, the application state and data persistence. I was using different online tutorials, development videos and other sources for gaining knowledge about new concepts and for overcoming different obstacles during the development.

One of the major parts of the development process was trying different techniques and implementing fixes to bugs and adding some features to the application to make it better and more functional. It was also a great way to get practical experience with React, TypeScript, responsive design and application architecture.

Creating the application allowed me to develop my frontend development skills and to learn how different features and components combine to create the application.
## Project Status

Version 1.0 — Initial frontend release.

The project will continue to evolve through additional features, testing, and architectural improvements.
