<script setup lang="ts">
import { useField } from 'vee-validate'
import { toRef } from 'vue'

interface Props {
  name: string
  label: string
  type?: string
  placeholder?: string
  modelValue?: string | number
}

const props = withDefaults(defineProps<Props>(), {
  type: 'text',
  placeholder: '',
  modelValue: ''
})

// Use vee-validate's useField for validation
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
    <input
      :id="name"
      :name="name"
      :type="type"
      :placeholder="placeholder"
      :value="value"
      :class="['form-input', { 'form-input--error': errorMessage }]"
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

.form-input {
  width: 100%;
  padding: 0.625rem 0.875rem;
  border: 1px solid #d1d5db;
  border-radius: 0.375rem;
  font-size: 0.875rem;
  transition: border-color 0.15s ease-in-out, box-shadow 0.15s ease-in-out;
}

.form-input:focus {
  outline: none;
  border-color: #3b82f6;
  box-shadow: 0 0 0 3px rgba(59, 130, 246, 0.1);
}

.form-input--error {
  border-color: #ef4444;
}

.form-input--error:focus {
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
