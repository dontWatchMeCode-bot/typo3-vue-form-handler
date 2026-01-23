<script setup lang="ts">
import { useField } from 'vee-validate'
import { toRef } from 'vue'

interface Props {
  name: string
  label: string
}

const props = defineProps<Props>()

// Disable automatic validation - we validate manually on step navigation
const { value, errorMessage, handleChange } = useField<boolean>(
  toRef(props, 'name'),
  undefined,
  {
    type: 'checkbox',
    checkedValue: true,
    uncheckedValue: false,
    validateOnValueUpdate: false
  }
)
</script>

<template>
  <div class="form-checkbox-group">
    <label class="checkbox-label">
      <input
        :id="name"
        type="checkbox"
        :name="name"
        :checked="value"
        class="checkbox-input"
        @change="handleChange"
      />
      <span class="checkbox-custom"></span>
      <span class="checkbox-text">{{ label }}</span>
    </label>
    <span v-if="errorMessage" class="form-error">
      {{ errorMessage }}
    </span>
  </div>
</template>

<style scoped>
.form-checkbox-group {
  margin-bottom: 1rem;
}

.checkbox-label {
  display: flex;
  align-items: center;
  gap: 0.75rem;
  cursor: pointer;
  user-select: none;
}

.checkbox-input {
  position: absolute;
  opacity: 0;
  width: 0;
  height: 0;
}

.checkbox-custom {
  width: 1.25rem;
  height: 1.25rem;
  border: 2px solid #d1d5db;
  border-radius: 0.25rem;
  background: white;
  display: flex;
  align-items: center;
  justify-content: center;
  transition: all 0.15s ease;
  flex-shrink: 0;
}

.checkbox-custom::after {
  content: '';
  width: 0.375rem;
  height: 0.625rem;
  border: solid white;
  border-width: 0 2px 2px 0;
  transform: rotate(45deg) scale(0);
  transition: transform 0.15s ease;
}

.checkbox-input:checked + .checkbox-custom {
  background-color: #3b82f6;
  border-color: #3b82f6;
}

.checkbox-input:checked + .checkbox-custom::after {
  transform: rotate(45deg) scale(1);
}

.checkbox-input:focus + .checkbox-custom {
  box-shadow: 0 0 0 3px rgba(59, 130, 246, 0.1);
}

.checkbox-text {
  font-size: 0.875rem;
  color: #374151;
}

.form-error {
  display: block;
  margin-top: 0.375rem;
  font-size: 0.75rem;
  color: #ef4444;
}
</style>
