<script setup lang="ts">
import { useField } from 'vee-validate'
import { toRef } from 'vue'

interface Option {
  value: string | number
  label: string
}

interface Props {
  name: string
  label: string
  options: Option[]
  placeholder?: string
  modelValue?: string | number
}

const props = withDefaults(defineProps<Props>(), {
  placeholder: 'Select an option...',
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
    <select
      :id="name"
      :name="name"
      :value="value"
      :class="['form-select', { 'form-select--error': errorMessage }]"
      @change="handleChange"
      @blur="handleBlur"
    >
      <option value="" disabled>{{ placeholder }}</option>
      <option
        v-for="option in options"
        :key="option.value"
        :value="option.value"
      >
        {{ option.label }}
      </option>
    </select>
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

.form-select {
  width: 100%;
  padding: 0.625rem 0.875rem;
  border: 1px solid #d1d5db;
  border-radius: 0.375rem;
  font-size: 0.875rem;
  background-color: white;
  background-image: url("data:image/svg+xml,%3csvg xmlns='http://www.w3.org/2000/svg' fill='none' viewBox='0 0 20 20'%3e%3cpath stroke='%236b7280' stroke-linecap='round' stroke-linejoin='round' stroke-width='1.5' d='M6 8l4 4 4-4'/%3e%3c/svg%3e");
  background-position: right 0.5rem center;
  background-repeat: no-repeat;
  background-size: 1.5em 1.5em;
  padding-right: 2.5rem;
  transition: border-color 0.15s ease-in-out, box-shadow 0.15s ease-in-out;
  appearance: none;
}

.form-select:focus {
  outline: none;
  border-color: #3b82f6;
  box-shadow: 0 0 0 3px rgba(59, 130, 246, 0.1);
}

.form-select--error {
  border-color: #ef4444;
}

.form-select--error:focus {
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
