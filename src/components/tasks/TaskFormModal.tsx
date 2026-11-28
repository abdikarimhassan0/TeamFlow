
import { useEffect, useId, useRef, useState } from 'react'
import type { FormEvent } from 'react'
import FormField from '../ui/FormField'
import Modal from '../ui/Modal'
import { PRIMARY_BUTTON_CLASS, SECONDARY_BUTTON_CLASS } from '../ui/buttonStyles'
import { ERROR_FIELD_CLASS, NORMAL_FIELD_CLASS } from '../ui/formStyles'
import { todayKey } from '../../utils/dateUtils'
import { PRIORITY_OPTIONS, STATUS_OPTIONS } from '../../utils/taskMeta'
import type { Project, Task, TaskInput, TaskPriority, TaskStatus } from '../../types'

const TITLE_MIN = 3
const TITLE_MAX = 100
const DESCRIPTION_MAX = 500

interface FormValues {
  title: string
  description: string
  status: TaskStatus
  priority: TaskPriority
  /** 'YYYY-MM-DD' or '' for none */
  dueDate: string
  /** project id or '' for none */
  projectId: string
}

type FormErrors = Partial<Record<'title' | 'description', string>>

const EMPTY_VALUES: FormValues = {
  title: '',
  description: '',
  status: 'todo',
  priority: 'medium',
  dueDate: '',
  projectId: '',
}

function toFormValues(task: Task): FormValues {
  return {
    title: task.title,
    description: task.description,
    status: task.status,
    priority: task.priority,
    dueDate: task.dueDate ?? '',
    projectId: task.projectId ?? '',
  }
}

function validate(values: FormValues): FormErrors {
  const errors: FormErrors = {}
  const title = values.title.trim()

  if (!title) {
    errors.title = 'Title is required.'
  } else if (title.length < TITLE_MIN) {
    errors.title = `Title must be at least ${TITLE_MIN} characters.`
  } else if (title.length > TITLE_MAX) {
    errors.title = `Title must be ${TITLE_MAX} characters or fewer.`
  }

  if (values.description.length > DESCRIPTION_MAX) {
    errors.description = `Description must be ${DESCRIPTION_MAX} characters or fewer.`
  }

  return errors
}

interface TaskFormProps {
  task: Task | null
  /** Status preselected when creating a new task (ignored when editing) */
  defaultStatus: TaskStatus
  projects: Project[]
  onSubmit: (values: TaskInput) => void
  onCancel: () => void
}

function TaskForm({ task, defaultStatus, projects, onSubmit, onCancel }: TaskFormProps) {
  const [values, setValues] = useState<FormValues>(() =>
    task ? toFormValues(task) : { ...EMPTY_VALUES, status: defaultStatus },
  )
  const [errors, setErrors] = useState<FormErrors>({})
  const [invalidSubmitCount, setInvalidSubmitCount] = useState(0)
  const formRef = useRef<HTMLFormElement>(null)
  const formId = useId()

  // After a failed submit, move focus to the first invalid field
  useEffect(() => {
    if (invalidSubmitCount === 0) return
    formRef.current?.querySelector<HTMLElement>('[aria-invalid="true"]')?.focus()
  }, [invalidSubmitCount])

  const update = <K extends keyof FormValues>(key: K, value: FormValues[K]) => {
    setValues((current) => ({ ...current, [key]: value }))
    if (key === 'title' || key === 'description') {
      setErrors((current) => ({ ...current, [key]: undefined }))
    }
  }

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()

    const nextErrors = validate(values)
    setErrors(nextErrors)
    if (Object.keys(nextErrors).length > 0) {
      setInvalidSubmitCount((count) => count + 1)
      return
    }

    onSubmit({
      title: values.title.trim(),
      description: values.description.trim(),
      status: values.status,
      priority: values.priority,
      dueDate: values.dueDate || null,
      projectId: values.projectId || null,
    })
  }

  const showPastDueHint =
    values.dueDate !== '' && values.dueDate < todayKey() && values.status !== 'completed'

  return (
    <form ref={formRef} onSubmit={handleSubmit} noValidate className="space-y-4">
      <FormField id={`${formId}-title`} label="Title" required error={errors.title}>
        {(control) => (
          <input
            {...control}
            type="text"
            data-autofocus
            value={values.title}
            onChange={(event) => update('title', event.target.value)}
            placeholder="e.g. Design the settings page"
            className={errors.title ? ERROR_FIELD_CLASS : NORMAL_FIELD_CLASS}
          />
        )}
      </FormField>

      <FormField
        id={`${formId}-description`}
        label="Description"
        error={errors.description}
        hint={`${values.description.length}/${DESCRIPTION_MAX} characters`}
      >
        {(control) => (
          <textarea
            {...control}
            rows={3}
            value={values.description}
            onChange={(event) => update('description', event.target.value)}
            placeholder="Add some details (optional)"
            className={`${errors.description ? ERROR_FIELD_CLASS : NORMAL_FIELD_CLASS} resize-none`}
          />
        )}
      </FormField>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <FormField id={`${formId}-status`} label="Status">
          {(control) => (
            <select
              {...control}
              value={values.status}
              onChange={(event) => update('status', event.target.value as TaskStatus)}
              className={NORMAL_FIELD_CLASS}
            >
              {STATUS_OPTIONS.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>
          )}
        </FormField>

        <FormField id={`${formId}-priority`} label="Priority">
          {(control) => (
            <select
              {...control}
              value={values.priority}
              onChange={(event) => update('priority', event.target.value as TaskPriority)}
              className={NORMAL_FIELD_CLASS}
            >
              {PRIORITY_OPTIONS.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>
          )}
        </FormField>

        <FormField
          id={`${formId}-due`}
          label="Due date"
          hint={showPastDueHint ? 'This date is in the past, so the task will show as overdue.' : undefined}
        >
          {(control) => (
            <input
              {...control}
              type="date"
              value={values.dueDate}
              onChange={(event) => update('dueDate', event.target.value)}
              className={NORMAL_FIELD_CLASS}
            />
          )}
        </FormField>

        <FormField id={`${formId}-project`} label="Project">
          {(control) => (
            <select
              {...control}
              value={values.projectId}
              onChange={(event) => update('projectId', event.target.value)}
              className={NORMAL_FIELD_CLASS}
            >
              <option value="">No project</option>
              {projects.map((project) => (
                <option key={project.id} value={project.id}>
                  {project.name}
                </option>
              ))}
            </select>
          )}
        </FormField>
      </div>

      <div className="flex flex-col-reverse gap-3 pt-2 sm:flex-row sm:justify-end">
        <button type="button" onClick={onCancel} className={`${SECONDARY_BUTTON_CLASS} w-full sm:w-auto`}>
          Cancel
        </button>
        <button type="submit" className={`${PRIMARY_BUTTON_CLASS} w-full sm:w-auto`}>
          {task ? 'Save changes' : 'Create task'}
        </button>
      </div>
    </form>
  )
}

interface TaskFormModalProps {
  isOpen: boolean
  /** The task being edited, or null when creating a new one */
  task: Task | null
  /** Status preselected for a new task. Defaults to 'todo'. */
  defaultStatus?: TaskStatus
  projects: Project[]
  onClose: () => void
  onSubmit: (values: TaskInput) => void
}

export default function TaskFormModal({
  isOpen,
  task,
  defaultStatus = 'todo',
  projects,
  onClose,
  onSubmit,
}: TaskFormModalProps) {
  return (
    <Modal isOpen={isOpen} title={task ? 'Edit task' : 'New task'} onClose={onClose}>
      <TaskForm
        task={task}
        defaultStatus={defaultStatus}
        projects={projects}
        onSubmit={onSubmit}
        onCancel={onClose}
      />
    </Modal>
  )
}
