<script setup lang="ts">
import type { FormStep } from '@/services/MultiStepFormService'

const props = defineProps<{
  steps: FormStep[]
  currentStepIndex: number
  isStepCompleted: (index: number) => boolean
  isStepClickable: (index: number) => boolean
}>()

const emit = defineEmits<{
  'change-step': [index: number]
}>()

function getStatus(index: number) {
  if (index === props.currentStepIndex) return 'active'
  if (props.isStepCompleted(index)) return 'completed'
  return 'upcoming'
}

function handleClick(index: number) {
  if (props.isStepClickable(index) && index !== props.currentStepIndex) {
    emit('change-step', index)
  }
}
</script>

<template>
  <div class="tabs">
    <button
      v-for="(step, index) in steps"
      :key="step.id"
      :class="['tab', `tab--${getStatus(index)}`, { 'tab--clickable': isStepClickable(index) }]"
      :aria-selected="index === currentStepIndex"
      type="button"
      @click="handleClick(index)"
    >
      <span class="tab__number">
        <template v-if="isStepCompleted(index) && index !== currentStepIndex">✓</template>
        <template v-else>{{ index + 1 }}</template>
      </span>
      <span class="tab__title">{{ step.title }}</span>
    </button>
  </div>
</template>

<style scoped>
.tabs {
  display: flex;
  gap: 0;
  border-bottom: 2px solid #e5e7eb;
  margin-bottom: 2rem;
}

.tab {
  flex: 1;
  display: flex;
  align-items: center;
  gap: 0.75rem;
  padding: 1rem;
  border: none;
  background: transparent;
  cursor: not-allowed;
  position: relative;
  text-align: left;
}

.tab::after {
  content: '';
  position: absolute;
  bottom: -2px;
  left: 0;
  right: 0;
  height: 2px;
  background: transparent;
}

.tab--clickable {
  cursor: pointer;
}

.tab--clickable:hover {
  background-color: #f9fafb;
}

.tab--active {
  background-color: #eff6ff;
}

.tab--active::after {
  background-color: #3b82f6;
}

.tab--completed::after {
  background-color: #10b981;
}

.tab__number {
  width: 2rem;
  height: 2rem;
  display: flex;
  align-items: center;
  justify-content: center;
  border-radius: 50%;
  font-weight: 600;
  font-size: 0.875rem;
}

.tab--upcoming .tab__number {
  background-color: #f3f4f6;
  color: #9ca3af;
  border: 2px solid #e5e7eb;
}

.tab--active .tab__number {
  background-color: #3b82f6;
  color: white;
}

.tab--completed .tab__number {
  background-color: #10b981;
  color: white;
}

.tab__title {
  font-weight: 600;
  font-size: 0.875rem;
  color: #111827;
}

.tab--upcoming .tab__title {
  color: #9ca3af;
}

.tab--active .tab__title {
  color: #3b82f6;
}

.tab--completed .tab__title {
  color: #10b981;
}

@media (max-width: 640px) {
  .tabs {
    flex-direction: column;
    border-bottom: none;
    border-left: 2px solid #e5e7eb;
  }

  .tab::after {
    bottom: auto;
    left: -2px;
    right: auto;
    top: 0;
    width: 2px;
    height: 100%;
  }
}
</style>
