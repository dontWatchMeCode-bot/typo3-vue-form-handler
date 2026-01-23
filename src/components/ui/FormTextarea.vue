<script setup lang="ts">
import { useField } from 'vee-validate'
import { toRef } from 'vue'

interface Props {
  name: string
  label: string
  placeholder?: string
  rows?: number
  modelValue?: string
}

const props = withDefaults(defineProps<Props>(), {
  placeholder: '',
  rows: 4,
  modelValue: ''
})

// Disable automatic validation - we validate manually on step navigation
const { value, errorMessage, handleBlur, handleChange } = useField(
  toRef(props, 'name'),
  undefined,
  {
    syncVModel: true,
    validateOnValueUpdate: false
  }
)
</script>

<template>
  <div class="form-group">
    <label :for="name" class="form-label">
      {{ label }}
    </label>
    <textarea
      :id="name"
      :name="name"
      :placeholder="placeholder"
      :rows="rows"
      :value="(value as string | undefined) || ''"
      :class="['form-textarea', { 'form-textarea--error': errorMessage }]"
      @input="handleChange"
      @blur="handleBlur"
    />
    <span v-if="errorMessage" class="form-error">
      {{ errorMessage }}
    </span>
  </div>
</template>

<style scoped>
.form-group {
  margin-bottom: 1.25rem;
}

.form-label {
  display: block;
  margin-bottom: 0.5rem;
  font-weight: 500;
  font-size: 0.875rem;
  color: #374151;
}

.form-textarea {
  width: 100%;
  padding: 0.625rem 0.875rem;
  border: 1px solid #d1d5db;
  border-radius: 0.375rem;
  font-size: 0.875rem;
  font-family: inherit;
  resize: vertical;
  transition: border-color 0.15s ease-in-out, box-shadow 0.15s ease-in-out;
}

.form-textarea:focus {
  outline: none;
  border-color: #3b82f6;
  box-shadow: 0 0 0 3px rgba(59, 130, 246, 0.1);
}

.form-textarea--error {
  border-color: #ef4444;
}

.form-textarea--error:focus {
  border-color: #ef4444;
  box-shadow: 0 0 0 3px rgba(239, 68, 68, 0.1);
}

.form-error {
  display: block;
  margin-top: 0.375rem;
  font-size: 0.75rem;
  color: #ef4444;
}
</style>
