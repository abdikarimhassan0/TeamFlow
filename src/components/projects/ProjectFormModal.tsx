
import { useEffect, useId, useRef, useState } from 'react'
import type { FormEvent } from 'react'
import { Check } from 'lucide-react'
import FormField from '../ui/FormField'
import Modal from '../ui/Modal'
import { PRIMARY_BUTTON_CLASS, SECONDARY_BUTTON_CLASS } from '../ui/buttonStyles'
import { ERROR_FIELD_CLASS, NORMAL_FIELD_CLASS } from '../ui/formStyles'
import { PROJECT_COLOR_CLASSES, PROJECT_COLOR_OPTIONS } from '../../utils/projectColors'
import type { Project, ProjectColor, ProjectInput } from '../../types'

const NAME_MIN = 2
const NAME_MAX = 40
const DESCRIPTION_MAX = 200

interface FormValues {
  name: string
  description: string
  color: ProjectColor
}

type FormErrors = Partial<Record<'name' | 'description', string>>

const EMPTY_VALUES: FormValues = {
  name: '',
  description: '',
  color: 'indigo',
}

function toFormValues(project: Project): FormValues {
  return {
    name: project.name,
    description: project.description,
    color: project.color,
  }
}

/** `takenNames` are the lowercase names of all OTHER projects. */
function validate(values: FormValues, takenNames: string[]): FormErrors {
  const errors: FormErrors = {}
  const name = values.name.trim()

  if (!name) {
    errors.name = 'Project name is required.'
  } else if (name.length < NAME_MIN) {
    errors.name = `Name must be at least ${NAME_MIN} characters.`
  } else if (name.length > NAME_MAX) {
    errors.name = `Name must be ${NAME_MAX} characters or fewer.`
  } else if (takenNames.includes(name.toLowerCase())) {
    errors.name = 'A project with this name already exists.'
  }

  if (values.description.length > DESCRIPTION_MAX) {
    errors.description = `Description must be ${DESCRIPTION_MAX} characters or fewer.`
  }

  return errors
}

interface ProjectFormProps {
  project: Project | null
  projects: Project[]
  onSubmit: (values: ProjectInput) => void
  onCancel: () => void
}

function ProjectForm({ project, projects, onSubmit, onCancel }: ProjectFormProps) {
  const [values, setValues] = useState<FormValues>(() =>
    project ? toFormValues(project) : EMPTY_VALUES,
  )
  const [errors, setErrors] = useState<FormErrors>({})
  const [invalidSubmitCount, setInvalidSubmitCount] = useState(0)
  const formRef = useRef<HTMLFormElement>(null)
  const formId = useId()

  const takenNames = projects
    .filter((other) => other.id !== project?.id)
    .map((other) => other.name.trim().toLowerCase())

  // After a failed submit, move focus to the first invalid field
  useEffect(() => {
    if (invalidSubmitCount === 0) return
    formRef.current?.querySelector<HTMLElement>('[aria-invalid="true"]')?.focus()
  }, [invalidSubmitCount])

  const update = <K extends keyof FormValues>(key: K, value: FormValues[K]) => {
    setValues((current) => ({ ...current, [key]: value }))
    if (key === 'name' || key === 'description') {
      setErrors((current) => ({ ...current, [key]: undefined }))
    }
  }

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()

    const nextErrors = validate(values, takenNames)
    setErrors(nextErrors)
    if (Object.keys(nextErrors).length > 0) {
      setInvalidSubmitCount((count) => count + 1)
      return
    }

    onSubmit({
      name: values.name.trim(),
      description: values.description.trim(),
      color: values.color,
    })
  }

  return (
    <form ref={formRef} onSubmit={handleSubmit} noValidate className="space-y-4">
      <FormField id={`${formId}-name`} label="Project name" required error={errors.name}>
        {(control) => (
          <input
            {...control}
            type="text"
            data-autofocus
            value={values.name}
            onChange={(event) => update('name', event.target.value)}
            placeholder="e.g. Website Redesign"
            className={errors.name ? ERROR_FIELD_CLASS : NORMAL_FIELD_CLASS}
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
            placeholder="What is this project about? (optional)"
            className={`${errors.description ? ERROR_FIELD_CLASS : NORMAL_FIELD_CLASS} resize-none`}
          />
        )}
      </FormField>

      {/* Real radio inputs: arrow keys move between colors, and screen readers announce "1 of 8" */}
      <fieldset>
        <legend className="mb-1.5 text-sm font-medium text-slate-700">Color</legend>
        <div className="flex flex-wrap gap-2.5">
          {PROJECT_COLOR_OPTIONS.map((option) => {
            const selected = values.color === option.value
            return (
              <label key={option.value} className="relative cursor-pointer" title={option.label}>
                <input
                  type="radio"
                  name={`${formId}-color`}
                  value={option.value}
                  checked={selected}
                  onChange={() => update('color', option.value)}
                  className="peer sr-only"
                />
                <span
                  className={`flex h-10 w-10 items-center justify-center rounded-full text-white transition-transform hover:scale-110 peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-indigo-600 ${
                    PROJECT_COLOR_CLASSES[option.value]
                  } ${selected ? 'ring-2 ring-slate-900 ring-offset-2' : ''}`}
                >
                  {selected && <Check className="h-4 w-4" aria-hidden="true" />}
                </span>
                <span className="sr-only">{option.label}</span>
              </label>
            )
          })}
        </div>
      </fieldset>

      <div className="flex flex-col-reverse gap-3 pt-2 sm:flex-row sm:justify-end">
        <button type="button" onClick={onCancel} className={`${SECONDARY_BUTTON_CLASS} w-full sm:w-auto`}>
          Cancel
        </button>
        <button type="submit" className={`${PRIMARY_BUTTON_CLASS} w-full sm:w-auto`}>
          {project ? 'Save changes' : 'Create project'}
        </button>
      </div>
    </form>
  )
}

interface ProjectFormModalProps {
  isOpen: boolean
  /** The project being edited, or null when creating a new one */
  project: Project | null
  /** All projects, used to check for duplicate names */
  projects: Project[]
  onClose: () => void
  onSubmit: (values: ProjectInput) => void
}

export default function ProjectFormModal({
  isOpen,
  project,
  projects,
  onClose,
  onSubmit,
}: ProjectFormModalProps) {
  return (
    <Modal isOpen={isOpen} title={project ? 'Edit project' : 'New project'} onClose={onClose}>
      <ProjectForm project={project} projects={projects} onSubmit={onSubmit} onCancel={onClose} />
    </Modal>
  )
}
