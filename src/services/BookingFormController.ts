import { computed, ref, watch, type Ref, type ComputedRef, type WatchStopHandle } from 'vue'
import { useForm, type GenericObject } from 'vee-validate'
import { toTypedSchema } from '@vee-validate/zod'
import { BookingSchema, stepSchemas, type BookingFormValues, type StepId } from '@/schemas/booking.schema'
import { MultiStepFormService, type FormStep } from './MultiStepFormService'
import { FormPersistenceService } from './FormPersistenceService'
import { logger } from './LoggerService'
import type { ApiErrorResponse } from '@/types'

export interface SelectOption {
  value: string
  label: string
}

// vee-validate makes all fields optional in its internal type
type FormValues = Partial<BookingFormValues>

const SUCCESS_RESET_DELAY_MS = 3000

export class BookingFormController {
  // Form state from vee-validate
  readonly values: FormValues
  private readonly setErrors: (errors: Record<string, string>) => void
  private readonly resetForm: () => void
  private readonly _handleSubmit: ReturnType<typeof useForm>['handleSubmit']

  // Services
  readonly stepper: MultiStepFormService
  private readonly persistence: FormPersistenceService<GenericObject>

  // UI state
  readonly isSubmitting = ref(false)
  readonly submitSuccess = ref(false)
  readonly submitError: Ref<string | null> = ref(null)
  readonly validationError: Ref<string | null> = ref(null)

  // Computed
  readonly isSuite: ComputedRef<boolean>

  // Config
  private readonly apiEndpoint: string

  // Cleanup handles
  private readonly stopWatchers: WatchStopHandle[] = []
  private successTimeout: ReturnType<typeof setTimeout> | null = null

  // Memoized submit handler (created once)
  readonly onSubmit: ReturnType<ReturnType<typeof useForm>['handleSubmit']>

  // Static options
  static readonly userTypes: SelectOption[] = [
    { value: 'private', label: 'Private' },
    { value: 'business', label: 'Business' }
  ]

  static readonly roomTypes: SelectOption[] = [
    { value: 'standard', label: 'Standard Room' },
    { value: 'deluxe', label: 'Deluxe Room' },
    { value: 'suite', label: 'Suite' },
    { value: 'family', label: 'Family Room' }
  ]

  static readonly breakfastTypes: SelectOption[] = [
    { value: 'continental', label: 'Continental Breakfast' },
    { value: 'american', label: 'American Breakfast' },
    { value: 'buffet', label: 'Buffet Breakfast' }
  ]

  constructor(apiEndpoint: string, storageKey: string) {
    this.apiEndpoint = apiEndpoint

    // Initialize vee-validate form
    const { values, handleSubmit, setErrors, resetForm, setValues } = useForm({
      validationSchema: toTypedSchema(BookingSchema),
      // Keep values when fields unmount (important for conditional fields like vatId)
      keepValuesOnUnmount: true,
      // Only validate on explicit calls (Next/Submit), not on mount/blur/change
      validateOnMount: false,
      initialValues: {
        name: '',
        email: '',
        phone: '',
        userType: 'private' as const,
        vatId: '',
        checkInDate: '',
        checkOutDate: '',
        guests: 1,
        roomType: '',
        wantBreakfast: false,
        breakfastType: '',
        wantWelcomeDrinks: false,
        minibarPreferences: '',
        specialRequests: ''
      }
    })

    this.values = values
    this.setErrors = setErrors
    this.resetForm = resetForm
    this._handleSubmit = handleSubmit

    // Computed values
    this.isSuite = computed(() => values.roomType === 'suite')

    // Dynamic steps
    const formSteps = computed<FormStep[]>(() => {
      const steps: FormStep[] = [
        { id: 'personal', title: 'Personal Info', fields: ['name', 'email', 'phone', 'userType', 'vatId'] },
        { id: 'booking', title: 'Booking Details', fields: ['checkInDate', 'checkOutDate', 'guests', 'roomType'] }
      ]
      if (this.isSuite.value) {
        steps.push({ id: 'suite', title: 'Suite Services', fields: ['wantBreakfast', 'breakfastType', 'wantWelcomeDrinks', 'minibarPreferences'] })
      }
      steps.push({ id: 'preferences', title: 'Preferences', fields: ['specialRequests'] })
      return steps
    })

    // Initialize services
    this.stepper = new MultiStepFormService(formSteps)
    this.persistence = new FormPersistenceService(
      storageKey,
      () => values,
      (vals, shouldValidate) => setValues(vals, shouldValidate)
    )
    this.persistence.setupAutoSync()

    // Remap completed steps when suite selection changes to preserve progress
    this.stopWatchers.push(
      watch(this.isSuite, (isNowSuite, wasSuite) => {
        // Skip on first call (wasSuite is undefined) or when value hasn't changed
        if (wasSuite === undefined || wasSuite === isNowSuite) return

        const completed = this.stepper.completedSteps.value
        let newCompleted: number[]

        if (isNowSuite) {
          newCompleted = completed.map(i => i >= 2 ? i + 1 : i)
        } else {
          newCompleted = completed.filter(i => i !== 2).map(i => i > 2 ? i - 1 : i)
        }

        this.stepper.completedSteps.value = newCompleted
        this.stepper.clampIndex()
      })
    )

    // Create memoized submit handler once
    this.onSubmit = this._handleSubmit(async (formValues) => {
      await this.submitForm(formValues)
    })
  }

  private async submitForm(formValues: GenericObject): Promise<void> {
    // Clear any pending success timeout
    if (this.successTimeout) {
      clearTimeout(this.successTimeout)
      this.successTimeout = null
    }

    this.isSubmitting.value = true
    this.submitError.value = null

    try {
      const response = await fetch(this.apiEndpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formValues)
      })

      if (!response.ok) {
        if (response.status === 422) {
          await this.handleValidationError(response)
          return
        }
        throw new Error(`Server error: ${response.status}`)
      }

      this.submitSuccess.value = true
      this.persistence.clear()

      this.successTimeout = setTimeout(() => {
        this.resetForm()
        this.stepper.reset()
        this.submitSuccess.value = false
        this.successTimeout = null
      }, SUCCESS_RESET_DELAY_MS)

    } catch (error) {
      this.submitError.value = this.getErrorMessage(error)
    } finally {
      this.isSubmitting.value = false
    }
  }

  private async handleValidationError(response: Response): Promise<void> {
    try {
      const data: unknown = await response.json()

      // Defensive check for expected shape
      if (
        typeof data === 'object' &&
        data !== null &&
        'errors' in data &&
        Array.isArray((data as ApiErrorResponse).errors)
      ) {
        const apiError = data as ApiErrorResponse
        const errors: Record<string, string> = {}
        apiError.errors.forEach(e => {
          if (e.field && e.message) {
            errors[e.field] = e.message
          } else {
            logger.warn('Malformed API error received (missing field or message):', e)
          }
        })
        this.setErrors(errors)
        this.submitError.value = apiError.message || 'Please fix the errors and try again'
      } else {
        this.submitError.value = 'Server returned invalid error response'
      }
    } catch {
      this.submitError.value = 'Server returned invalid error response'
    }
  }

  private getErrorMessage(error: unknown): string {
    if (error instanceof TypeError && error.message.includes('fetch')) {
      return 'Network error. Please check your connection.'
    }
    if (error instanceof Error) {
      return error.message
    }
    return 'An unexpected error occurred'
  }

  validateCurrentStep(): boolean {
    return this.validateStep(this.stepper.currentIndex.value)
  }

  private validateStep(stepIndex: number): boolean {
    const step = this.stepper.allSteps.value[stepIndex]
    if (!step) return false

    this.validationError.value = null
    this.setErrors({})

    // Get the schema for this step
    const stepSchema = stepSchemas[step.id as StepId]
    if (!stepSchema) return true // No schema for this step, allow proceeding

    const result = stepSchema.safeParse(this.values)
    
    if (result.success) return true

    // Collect errors, respecting conditional fields
    const errors: Record<string, string> = {}
    for (const issue of result.error.issues) {
      const field = issue.path[0]
      if (typeof field !== 'string' || errors[field]) continue
      
      // Skip conditional fields that shouldn't be validated
      if (field === 'vatId' && this.values.userType !== 'business') continue
      if (field === 'breakfastType' && !this.values.wantBreakfast) continue
      
      errors[field] = issue.message
    }

    if (Object.keys(errors).length > 0) {
      this.setErrors(errors)
      this.validationError.value = 'Please fill in all required fields correctly.'
      return false
    }
    return true
  }

  /** Validates all steps from startIndex up to (but not including) endIndex */
  private validateStepsRange(startIndex: number, endIndex: number): boolean {
    for (let i = startIndex; i < endIndex; i++) {
      if (!this.validateStep(i)) {
        // Navigate to the failing step
        this.stepper.goTo(i)
        return false
      }
    }
    return true
  }

  handleNext(): void {
    if (this.validateCurrentStep()) {
      this.validationError.value = null
      this.stepper.next()
    }
  }

  handlePrevious(): void {
    this.validationError.value = null
    this.stepper.previous()
  }

  handleTabClick(index: number): void {
    const currentIndex = this.stepper.currentIndex.value

    if (index < currentIndex) {
      // Going backwards - invalidate steps from target onwards
      this.stepper.invalidateFrom(index)
      this.stepper.goTo(index)
    } else if (index > currentIndex) {
      // Going forwards - validate all steps from current up to target
      if (!this.validateStepsRange(currentIndex, index)) {
        return // Stop at the first invalid step
      }
      // Mark all validated steps as completed
      for (let i = currentIndex; i < index; i++) {
        this.stepper.markCompleted(i)
      }
      this.stepper.goTo(index)
    }
  }

  getRoomTypeLabel(value: string): string {
    return BookingFormController.roomTypes.find(r => r.value === value)?.label || '—'
  }

  getBreakfastTypeLabel(value: string): string {
    return BookingFormController.breakfastTypes.find(b => b.value === value)?.label || 'Yes'
  }

  /** Clean up watchers and timers - call on component unmount */
  dispose(): void {
    this.stopWatchers.forEach(stop => stop())
    this.stopWatchers.length = 0

    if (this.successTimeout) {
      clearTimeout(this.successTimeout)
      this.successTimeout = null
    }

    this.persistence.dispose()
  }
}
