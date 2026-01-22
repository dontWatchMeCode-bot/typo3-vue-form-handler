import { ref, computed, type ComputedRef, type Ref } from 'vue'

export interface FormStep {
  id: string
  title: string
  fields: string[]
}

export class MultiStepFormService {
  private readonly steps: ComputedRef<FormStep[]>
  private readonly _currentIndex = ref(0)
  // Use array instead of Set for Vue reactivity
  private readonly _completedSteps = ref<number[]>([])

  // Pre-computed refs (created once in constructor)
  readonly currentStep: ComputedRef<FormStep | undefined>
  readonly isFirst: ComputedRef<boolean>
  readonly isLast: ComputedRef<boolean>

  constructor(steps: ComputedRef<FormStep[]>) {
    this.steps = steps

    // Create computed refs once
    this.currentStep = computed(() => this.steps.value[this._currentIndex.value])
    this.isFirst = computed(() => this._currentIndex.value === 0)
    this.isLast = computed(() => this._currentIndex.value === this.steps.value.length - 1)
  }

  get currentIndex(): Ref<number> {
    return this._currentIndex
  }

  get completedSteps(): Ref<number[]> {
    return this._completedSteps
  }

  get allSteps(): ComputedRef<FormStep[]> {
    return this.steps
  }

  goTo(index: number): void {
    if (index >= 0 && index < this.steps.value.length) {
      this._currentIndex.value = index
    }
  }

  next(): void {
    if (!this.isLast.value) {
      this.markCompleted(this._currentIndex.value)
      this._currentIndex.value++
    }
  }

  previous(): void {
    if (!this.isFirst.value) {
      this.invalidateFrom(this._currentIndex.value)
      this._currentIndex.value--
    }
  }

  isCompleted(index: number): boolean {
    return this._completedSteps.value.includes(index)
  }

  isClickable(index: number): boolean {
    // Only allow clicking on current step or previously completed steps
    return (
      index === this._currentIndex.value ||
      this._completedSteps.value.includes(index)
    )
  }

  markCompleted(index: number): void {
    if (!this._completedSteps.value.includes(index)) {
      this._completedSteps.value = [...this._completedSteps.value, index]
    }
  }

  invalidateFrom(index: number): void {
    this._completedSteps.value = this._completedSteps.value.filter(i => i < index)
  }

  reset(): void {
    this._currentIndex.value = 0
    this._completedSteps.value = []
  }

  clampIndex(): void {
    if (this._currentIndex.value >= this.steps.value.length) {
      this._currentIndex.value = Math.max(0, this.steps.value.length - 1)
    }
  }
}
