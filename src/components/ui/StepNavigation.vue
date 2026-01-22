<script setup lang="ts">
interface Props {
  isFirstStep: boolean
  isLastStep: boolean
  canGoNext?: boolean
  canGoPrevious?: boolean
  isSubmitting?: boolean
}

withDefaults(defineProps<Props>(), {
  canGoNext: true,
  canGoPrevious: true,
  isSubmitting: false
})

const emit = defineEmits<{
  'next': []
  'previous': []
  'submit': []
}>()
</script>

<template>
  <div class="step-navigation">
    <button
      v-if="!isFirstStep"
      type="button"
      class="btn btn-secondary"
      :disabled="!canGoPrevious || isSubmitting"
      @click="emit('previous')"
    >
      ← Previous
    </button>
    
    <div v-else></div>

    <button
      v-if="!isLastStep"
      type="button"
      class="btn btn-primary"
      :disabled="!canGoNext || isSubmitting"
      @click="emit('next')"
    >
      Next →
    </button>
    
    <button
      v-else
      type="submit"
      class="btn btn-primary"
      :disabled="isSubmitting"
      @click="emit('submit')"
    >
      <span v-if="!isSubmitting">Submit Booking</span>
      <span v-else>Submitting...</span>
    </button>
  </div>
</template>

<style scoped>
.step-navigation {
  display: flex;
  justify-content: space-between;
  gap: 1rem;
  padding-top: 1.5rem;
  margin-top: 1.5rem;
  border-top: 1px solid #e5e7eb;
}

.btn {
  padding: 0.75rem 2rem;
  border-radius: 0.375rem;
  font-weight: 500;
  font-size: 1rem;
  cursor: pointer;
  transition: all 0.15s ease-in-out;
  border: none;
  min-width: 120px;
}

.btn-primary {
  background-color: #3b82f6;
  color: white;
}

.btn-primary:hover:not(:disabled) {
  background-color: #2563eb;
  transform: translateY(-1px);
  box-shadow: 0 4px 6px rgba(59, 130, 246, 0.3);
}

.btn-primary:disabled {
  opacity: 0.5;
  cursor: not-allowed;
}

.btn-secondary {
  background-color: #f3f4f6;
  color: #374151;
  border: 1px solid #d1d5db;
}

.btn-secondary:hover:not(:disabled) {
  background-color: #e5e7eb;
  transform: translateY(-1px);
  box-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);
}

.btn-secondary:disabled {
  opacity: 0.5;
  cursor: not-allowed;
}

@media (max-width: 640px) {
  .step-navigation {
    flex-direction: column-reverse;
  }
  
  .btn {
    width: 100%;
  }
}
</style>
