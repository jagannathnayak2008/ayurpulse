import { FormEvent, useState } from 'react'
import {
  DURATION_UNITS,
  DurationUnit,
  NewCaseInput,
  SAFETY_NOTICE,
  WARNING_OPTIONS,
  WarningKey,
} from '../../types/case'

interface PatientFormScreenProps {
  onSubmitCase: (input: NewCaseInput) => void
  onOpenUrgent: (warnings: WarningKey[], caseSaved: boolean) => void
}

interface FormErrors {
  patientName?: string
  age?: string
  problem?: string
  durationAmount?: string
  durationUnit?: string
}

export function PatientFormScreen({
  onSubmitCase,
  onOpenUrgent,
}: PatientFormScreenProps) {
  const [warnings, setWarnings] = useState<WarningKey[]>([])
  const [patientName, setPatientName] = useState('')
  const [age, setAge] = useState('')
  const [problem, setProblem] = useState('')
  const [durationAmount, setDurationAmount] = useState('')
  const [durationUnit, setDurationUnit] = useState<DurationUnit | ''>('')
  const [errors, setErrors] = useState<FormErrors>({})

  const toggleWarning = (key: WarningKey) => {
    setWarnings((prev) =>
      prev.includes(key) ? prev.filter((item) => item !== key) : [...prev, key]
    )
  }

  const validate = (): FormErrors => {
    const nextErrors: FormErrors = {}
    if (!patientName.trim()) {
      nextErrors.patientName = 'Please enter a made-up name.'
    }

    const trimmedAge = age.trim()
    if (!trimmedAge) {
      nextErrors.age = 'Please enter an age (whole number from 1 to 120).'
    } else if (!/^\d+$/.test(trimmedAge)) {
      nextErrors.age =
        'Age must be a whole number from 1 to 120 (no decimals or letters).'
    } else {
      const numericAge = Number(trimmedAge)
      if (numericAge < 1) {
        nextErrors.age =
          'Age must be a whole number from 1 to 120. For babies under 1, see a doctor directly.'
      } else if (numericAge > 120) {
        nextErrors.age = 'Age must be a whole number from 1 to 120.'
      }
    }

    if (!problem.trim()) {
      nextErrors.problem = 'Please describe the problem.'
    }

    const trimmedDurationAmount = durationAmount.trim()
    if (!trimmedDurationAmount) {
      nextErrors.durationAmount = 'Please enter a duration number.'
    } else {
      const numericDuration = Number(trimmedDurationAmount)
      if (!Number.isFinite(numericDuration) || numericDuration <= 0) {
        nextErrors.durationAmount =
          'Please enter a duration number greater than 0.'
      }
    }

    if (!durationUnit) {
      nextErrors.durationUnit =
        'Please select a unit (hours, days, weeks, or months).'
    }

    return nextErrors
  }

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    const validationErrors = validate()
    setErrors(validationErrors)

    if (Object.keys(validationErrors).length > 0) {
      return
    }

    onSubmitCase({
      patientName,
      age,
      problem,
      duration: `${durationAmount.trim()} ${durationUnit}`,
      warnings,
    })
  }

  const hasUrgentWarning = warnings.length > 0

  return (
    <div className="stack-lg">
      <div className="stack-sm">
        <h1 className="page-title">Patient Intake Form</h1>
        <p className="page-subtitle">
          Enter made-up details only. This form collects intake notes and does
          not diagnose or suggest medicines.
        </p>
      </div>

      <form className="card stack-lg" onSubmit={handleSubmit} noValidate>
        <fieldset
          className={`warning-fieldset stack-sm${
            hasUrgentWarning ? ' has-warning' : ''
          }`}
        >
          <legend className="warning-legend">
            Emergency warning check (tick if present right now)
          </legend>

          <div className="checkbox-list">
            {WARNING_OPTIONS.map((option) => {
              const checked = warnings.includes(option.key)
              return (
                <label key={option.key} className="checkbox-item">
                  <input
                    type="checkbox"
                    checked={checked}
                    onChange={() => toggleWarning(option.key)}
                  />
                  <span>{option.label}</span>
                </label>
              )
            })}
          </div>
        </fieldset>

        <div className="notice-box" role="note">
          {SAFETY_NOTICE}
        </div>

        {hasUrgentWarning && (
          <div className="emergency-box stack-sm" role="alert">
            <strong>
              Emergency warning selected. Seek immediate help or call 112 right
              away.
            </strong>
            <div className="btn-row">
              <button
                type="button"
                className="btn btn-emergency"
                onClick={() => onOpenUrgent(warnings, false)}
              >
                Open Urgent Help Alert (112)
              </button>
            </div>
          </div>
        )}

        <div className="field-grid field-grid-two">
          <div className="field-group">
            <label htmlFor="patient-name" className="field-label">
              Made-up name
            </label>
            <input
              id="patient-name"
              type="text"
              className={`text-input${errors.patientName ? ' has-error' : ''}`}
              placeholder="e.g., Aarav Demo"
              value={patientName}
              onChange={(e) => {
                setPatientName(e.target.value)
                if (errors.patientName) {
                  setErrors((prev) => ({ ...prev, patientName: undefined }))
                }
              }}
              aria-invalid={Boolean(errors.patientName)}
            />
            <span className="field-hint">
              Please use a fictional name, not your real name.
            </span>
            {errors.patientName && (
              <span className="field-error" role="status">
                {errors.patientName}
              </span>
            )}
          </div>

          <div className="field-group">
            <label htmlFor="patient-age" className="field-label">
              Age
            </label>
            <input
              id="patient-age"
              type="number"
              min={1}
              max={120}
              step={1}
              inputMode="numeric"
              className={`text-input${errors.age ? ' has-error' : ''}`}
              placeholder="e.g., 34"
              value={age}
              onChange={(e) => {
                setAge(e.target.value)
                if (errors.age) {
                  setErrors((prev) => ({ ...prev, age: undefined }))
                }
              }}
              aria-invalid={Boolean(errors.age)}
            />
            <span className="field-hint">
              Whole number from 1 to 120. For babies under 1, see a doctor
              directly.
            </span>
            {errors.age && (
              <span className="field-error" role="status">
                {errors.age}
              </span>
            )}
          </div>
        </div>

        <div className="field-group">
          <label htmlFor="patient-problem" className="field-label">
            Problem
          </label>
          <textarea
            id="patient-problem"
            rows={4}
            className={`text-area${errors.problem ? ' has-error' : ''}`}
            placeholder="Describe the main issue in plain words (made-up demo details)"
            value={problem}
            onChange={(e) => {
              setProblem(e.target.value)
              if (errors.problem) {
                setErrors((prev) => ({ ...prev, problem: undefined }))
              }
            }}
            aria-invalid={Boolean(errors.problem)}
          />
          {errors.problem && (
            <span className="field-error" role="status">
              {errors.problem}
            </span>
          )}
        </div>

        <div className="field-group">
          <span className="field-label">Duration</span>
          <div className="duration-grid">
            <div className="field-group">
              <label htmlFor="patient-duration-value" className="field-hint">
                Number
              </label>
              <input
                id="patient-duration-value"
                type="number"
                min={1}
                step="any"
                className={`text-input${
                  errors.durationAmount ? ' has-error' : ''
                }`}
                placeholder="e.g., 8"
                value={durationAmount}
                onChange={(e) => {
                  setDurationAmount(e.target.value)
                  if (errors.durationAmount) {
                    setErrors((prev) => ({
                      ...prev,
                      durationAmount: undefined,
                    }))
                  }
                }}
                aria-invalid={Boolean(errors.durationAmount)}
              />
              {errors.durationAmount && (
                <span className="field-error" role="status">
                  {errors.durationAmount}
                </span>
              )}
            </div>

            <div className="field-group">
              <label htmlFor="patient-duration-unit" className="field-hint">
                Unit
              </label>
              <select
                id="patient-duration-unit"
                className={`select-input${
                  errors.durationUnit ? ' has-error' : ''
                }`}
                value={durationUnit}
                onChange={(e) => {
                  setDurationUnit(e.target.value as DurationUnit | '')
                  if (errors.durationUnit) {
                    setErrors((prev) => ({ ...prev, durationUnit: undefined }))
                  }
                }}
                aria-invalid={Boolean(errors.durationUnit)}
              >
                <option value="">Select unit</option>
                {DURATION_UNITS.map((unit) => (
                  <option key={unit} value={unit}>
                    {unit}
                  </option>
                ))}
              </select>
              {errors.durationUnit && (
                <span className="field-error" role="status">
                  {errors.durationUnit}
                </span>
              )}
            </div>
          </div>
        </div>

        <div className="btn-row">
          <button
            type="submit"
            className={`btn ${
              hasUrgentWarning ? 'btn-emergency' : 'btn-primary'
            }`}
          >
            {hasUrgentWarning
              ? 'Save Urgent Case & Open 112 Alert'
              : 'Save Case'}
          </button>
        </div>
      </form>
    </div>
  )
}
