import type { ActivityRecord, Project, Task } from '../types'
import { toDateKey } from '../utils/dateUtils'

// Temporary sample data for the dashboard.

function daysFromToday(offset: number): string {
  const date = new Date()
  date.setDate(date.getDate() + offset)
  return toDateKey(date)
}

function hoursAgo(hours: number): string {
  return new Date(Date.now() - hours * 60 * 60 * 1000).toISOString()
}

export const sampleProjects: Project[] = [
  {
    id: 'proj-website',
    name: 'Website Redesign',
    description: 'Refresh the marketing site with a modern look.',
    color: 'indigo',
    createdAt: hoursAgo(24 * 14),
  },
  {
    id: 'proj-mobile',
    name: 'Mobile App Launch',
    description: 'Ship the first public version of the mobile app.',
    color: 'emerald',
    createdAt: hoursAgo(24 * 12),
  },
  {
    id: 'proj-marketing',
    name: 'Marketing Campaign',
    description: 'Plan and run the Q4 launch campaign.',
    color: 'amber',
    createdAt: hoursAgo(24 * 10),
  },
  {
    id: 'proj-internal',
    name: 'Internal Tools',
    description: 'Small tools to help the team move faster.',
    color: 'sky',
    createdAt: hoursAgo(50),
  },
]

export const sampleTasks: Task[] = [
  {
    id: 'task-1',
    title: 'Design homepage wireframes',
    description: 'Low-fidelity layouts for the new homepage.',
    status: 'completed',
    priority: 'high',
    dueDate: daysFromToday(-5),
    projectId: 'proj-website',
    createdAt: hoursAgo(24 * 13),
    completedAt: hoursAgo(24 * 6),
  },
  {
    id: 'task-2',
    title: 'Set up component library',
    description: 'Buttons, inputs, and cards shared across pages.',
    status: 'completed',
    priority: 'medium',
    dueDate: daysFromToday(-3),
    projectId: 'proj-website',
    createdAt: hoursAgo(24 * 12),
    completedAt: hoursAgo(24 * 4),
  },
  {
    id: 'task-3',
    title: 'Write landing page copy',
    description: 'Headlines and feature descriptions.',
    status: 'in-progress',
    priority: 'medium',
    dueDate: daysFromToday(2),
    projectId: 'proj-website',
    createdAt: hoursAgo(24 * 8),
    completedAt: null,
  },
  {
    id: 'task-4',
    title: 'Implement responsive navbar',
    description: 'Works on phones, tablets, and desktops.',
    status: 'todo',
    priority: 'high',
    dueDate: daysFromToday(-1),
    projectId: 'proj-website',
    createdAt: hoursAgo(24 * 7),
    completedAt: null,
  },
  {
    id: 'task-5',
    title: 'Configure CI pipeline',
    description: 'Automated builds on every pull request.',
    status: 'completed',
    priority: 'medium',
    dueDate: daysFromToday(-7),
    projectId: 'proj-mobile',
    createdAt: hoursAgo(24 * 11),
    completedAt: hoursAgo(74),
  },
  {
    id: 'task-6',
    title: 'Build onboarding screens',
    description: 'Three-step welcome flow for new users.',
    status: 'in-progress',
    priority: 'high',
    dueDate: daysFromToday(4),
    projectId: 'proj-mobile',
    createdAt: hoursAgo(24 * 6),
    completedAt: null,
  },
  {
    id: 'task-7',
    title: 'Push notification setup',
    description: 'Register devices and send a test notification.',
    status: 'todo',
    priority: 'medium',
    dueDate: daysFromToday(-2),
    projectId: 'proj-mobile',
    createdAt: hoursAgo(24 * 6),
    completedAt: null,
  },
  {
    id: 'task-8',
    title: 'App store listing assets',
    description: 'Screenshots, icon, and description text.',
    status: 'todo',
    priority: 'low',
    dueDate: daysFromToday(10),
    projectId: 'proj-mobile',
    createdAt: hoursAgo(24 * 5),
    completedAt: null,
  },
  {
    id: 'task-9',
    title: 'Draft launch email sequence',
    description: 'Three emails: teaser, launch day, follow-up.',
    status: 'in-progress',
    priority: 'medium',
    dueDate: daysFromToday(1),
    projectId: 'proj-marketing',
    createdAt: hoursAgo(24 * 5),
    completedAt: null,
  },
  {
    id: 'task-10',
    title: 'Social media content calendar',
    description: 'Four weeks of planned posts.',
    status: 'completed',
    priority: 'low',
    dueDate: daysFromToday(-4),
    projectId: 'proj-marketing',
    createdAt: hoursAgo(24 * 9),
    completedAt: hoursAgo(2),
  },
  {
    id: 'task-11',
    title: 'Competitor analysis report',
    description: 'Compare pricing and features of top three competitors.',
    status: 'todo',
    priority: 'high',
    dueDate: daysFromToday(6),
    projectId: 'proj-marketing',
    createdAt: hoursAgo(5),
    completedAt: null,
  },
  {
    id: 'task-12',
    title: 'Update brand guidelines',
    description: 'Refresh colors and typography rules.',
    status: 'todo',
    priority: 'low',
    dueDate: null,
    projectId: 'proj-marketing',
    createdAt: hoursAgo(100),
    completedAt: null,
  },
]

export const sampleActivities: ActivityRecord[] = [
  {
    id: 'act-1',
    type: 'task_completed',
    message: 'Completed "Social media content calendar"',
    timestamp: hoursAgo(2),
  },
  {
    id: 'act-2',
    type: 'task_created',
    message: 'Created "Competitor analysis report"',
    timestamp: hoursAgo(5),
  },
  {
    id: 'act-3',
    type: 'task_updated',
    message: 'Moved "Build onboarding screens" to In Progress',
    timestamp: hoursAgo(26),
  },
  {
    id: 'act-4',
    type: 'project_created',
    message: 'Created project "Internal Tools"',
    timestamp: hoursAgo(50),
  },
  {
    id: 'act-5',
    type: 'task_completed',
    message: 'Completed "Configure CI pipeline"',
    timestamp: hoursAgo(74),
  },
  {
    id: 'act-6',
    type: 'task_created',
    message: 'Created "Update brand guidelines"',
    timestamp: hoursAgo(100),
  },
]