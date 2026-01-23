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

function handleKeydown(event: KeyboardEvent, currentIndex: number) {
  const { steps } = props
  let newIndex = currentIndex

  switch (event.key) {
    case 'ArrowRight':
    case 'ArrowDown':
      event.preventDefault()
      newIndex = (currentIndex + 1) % steps.length
      break
    case 'ArrowLeft':
    case 'ArrowUp':
      event.preventDefault()
      newIndex = (currentIndex - 1 + steps.length) % steps.length
      break
    case 'Home':
      event.preventDefault()
      newIndex = 0
      break
    case 'End':
      event.preventDefault()
      newIndex = steps.length - 1
      break
    default:
      return
  }

  // Focus the new tab
  const step = steps[newIndex]
  if (step) {
    const newTab = document.getElementById(`tab-${step.id}`)
    newTab?.focus()
  }
}
</script>

<template>
  <nav class="tabs" role="tablist" aria-label="Form steps">
    <button
      v-for="(step, index) in steps"
      :key="step.id"
      :id="`tab-${step.id}`"
      :class="['tab', `tab--${getStatus(index)}`, { 'tab--clickable': isStepClickable(index) }]"
      :aria-selected="index === currentStepIndex"
      :aria-disabled="!isStepClickable(index)"
      :aria-controls="`panel-${step.id}`"
      :tabindex="index === currentStepIndex ? 0 : -1"
      role="tab"
      type="button"
      @click="handleClick(index)"
      @keydown="handleKeydown($event, index)"
    >
      <span class="tab__number" aria-hidden="true">
        <template v-if="isStepCompleted(index) && index !== currentStepIndex">✓</template>
        <template v-else>{{ index + 1 }}</template>
      </span>
      <span class="tab__title">{{ step.title }}</span>
      <span class="visually-hidden">
        {{ isStepCompleted(index) ? '(completed)' : '' }}
        {{ index === currentStepIndex ? '(current step)' : '' }}
      </span>
    </button>
  </nav>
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

/* Visually hidden but accessible to screen readers */
.visually-hidden {
  position: absolute;
  width: 1px;
  height: 1px;
  padding: 0;
  margin: -1px;
  overflow: hidden;
  clip: rect(0, 0, 0, 0);
  white-space: nowrap;
  border: 0;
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
