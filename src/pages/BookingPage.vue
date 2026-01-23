<script setup lang="ts">
import { onUnmounted } from 'vue'
import { BookingFormController } from '@/services/BookingFormController'
import FormInput from '@/components/ui/FormInput.vue'
import FormSelect from '@/components/ui/FormSelect.vue'
import FormTextarea from '@/components/ui/FormTextarea.vue'
import FormCheckbox from '@/components/ui/FormCheckbox.vue'
import TabNavigation from '@/components/ui/TabNavigation.vue'
import StepNavigation from '@/components/ui/StepNavigation.vue'
import type { PageComponentProps } from '@/types'

const props = withDefaults(defineProps<PageComponentProps>(), {
  apiEndpoint: '/api/v1/booking',
  storageKey: 'hotel_booking_v1'
})

const ctrl = new BookingFormController(props.apiEndpoint, props.storageKey)

onUnmounted(() => ctrl.dispose())
</script>

<template>
  <div class="booking-page">
    <div class="booking-container">
      <h1 class="booking-title">Hotel Booking</h1>

      <!-- Alerts -->
      <div v-if="ctrl.submitSuccess.value" class="alert alert--success">
        Booking submitted successfully! We'll contact you shortly.
      </div>
      <div v-if="ctrl.submitError.value" class="alert alert--error">{{ ctrl.submitError.value }}</div>
      <div v-if="ctrl.validationError.value" class="alert alert--warning">{{ ctrl.validationError.value }}</div>

      <!-- Tabs -->
      <TabNavigation
        :steps="ctrl.stepper.allSteps.value"
        :current-step-index="ctrl.stepper.currentIndex.value"
        :is-step-completed="(i) => ctrl.stepper.isCompleted(i)"
        :is-step-clickable="(i) => ctrl.stepper.isClickable(i)"
        @change-step="(i) => ctrl.handleTabClick(i)"
      />

      <form @submit.prevent="ctrl.onSubmit" class="form">
        <!-- Step 1: Personal Info -->
        <fieldset id="panel-personal" v-show="ctrl.stepper.currentStep.value?.id === 'personal'" class="form__section" role="tabpanel" aria-labelledby="tab-personal">
          <legend class="form__legend">Personal Information</legend>
          <FormInput name="name" label="Full Name *" placeholder="John Doe" />
          <FormInput name="email" label="Email *" type="email" placeholder="john@example.com" />
          <FormInput name="phone" label="Phone *" type="tel" placeholder="+49 123 456789" />
          <FormSelect name="userType" label="Booking Type *" :options="BookingFormController.userTypes" />
          <FormInput v-if="ctrl.values.userType === 'business'" name="vatId" label="VAT ID *" placeholder="DE123456789" />
        </fieldset>

        <!-- Step 2: Booking Details -->
        <fieldset id="panel-booking" v-show="ctrl.stepper.currentStep.value?.id === 'booking'" class="form__section" role="tabpanel" aria-labelledby="tab-booking">
          <legend class="form__legend">Booking Details</legend>
          <div class="form__row">
            <FormInput name="checkInDate" label="Check-in *" type="date" />
            <FormInput name="checkOutDate" label="Check-out *" type="date" />
          </div>
          <div class="form__row">
            <FormInput name="guests" label="Guests *" type="number" placeholder="1" />
            <FormSelect name="roomType" label="Room Type *" :options="BookingFormController.roomTypes" placeholder="Select room" />
          </div>
        </fieldset>

        <!-- Step 3: Suite Services (conditional) -->
        <fieldset id="panel-suite" v-show="ctrl.stepper.currentStep.value?.id === 'suite'" class="form__section" role="tabpanel" aria-labelledby="tab-suite">
          <legend class="form__legend">Suite Premium Services</legend>
          <div class="service-option">
            <FormCheckbox name="wantBreakfast" label="In-room Breakfast Service" />
            <FormSelect v-if="ctrl.values.wantBreakfast" name="breakfastType" label="Breakfast Type" :options="BookingFormController.breakfastTypes" class="service-option__detail" />
          </div>
          <div class="service-option">
            <FormCheckbox name="wantWelcomeDrinks" label="Complimentary Welcome Drinks" />
          </div>
          <FormTextarea name="minibarPreferences" label="Minibar Preferences (Optional)" placeholder="Preferred beverages and snacks..." :rows="3" />
        </fieldset>

        <!-- Step 4: Preferences -->
        <fieldset id="panel-preferences" v-show="ctrl.stepper.currentStep.value?.id === 'preferences'" class="form__section" role="tabpanel" aria-labelledby="tab-preferences">
          <legend class="form__legend">Special Preferences</legend>
          <FormTextarea name="specialRequests" label="Special Requests (Optional)" placeholder="Any special requirements..." :rows="4" />

          <!-- Summary -->
          <div class="summary">
            <h3 class="summary__title">Booking Summary</h3>
            <dl class="summary__grid">
              <div class="summary__item"><dt>Name</dt><dd>{{ ctrl.values.name || '—' }}</dd></div>
              <div class="summary__item"><dt>Email</dt><dd>{{ ctrl.values.email || '—' }}</dd></div>
              <div class="summary__item"><dt>Check-in</dt><dd>{{ ctrl.values.checkInDate || '—' }}</dd></div>
              <div class="summary__item"><dt>Check-out</dt><dd>{{ ctrl.values.checkOutDate || '—' }}</dd></div>
              <div class="summary__item"><dt>Guests</dt><dd>{{ ctrl.values.guests }}</dd></div>
              <div class="summary__item"><dt>Room</dt><dd>{{ ctrl.getRoomTypeLabel(ctrl.values.roomType || '') }}</dd></div>
              <template v-if="ctrl.isSuite.value">
                <div class="summary__item"><dt>Breakfast</dt><dd>{{ ctrl.values.wantBreakfast ? ctrl.getBreakfastTypeLabel(ctrl.values.breakfastType || '') : 'No' }}</dd></div>
                <div class="summary__item"><dt>Welcome Drinks</dt><dd>{{ ctrl.values.wantWelcomeDrinks ? 'Yes' : 'No' }}</dd></div>
              </template>
            </dl>
          </div>
        </fieldset>

        <!-- Navigation -->
        <StepNavigation
          :is-first-step="ctrl.stepper.isFirst.value"
          :is-last-step="ctrl.stepper.isLast.value"
          :is-submitting="ctrl.isSubmitting.value"
          @next="ctrl.handleNext()"
          @previous="ctrl.handlePrevious()"
        />
      </form>
    </div>
  </div>
</template>

<style scoped>
.booking-page {
  min-height: 100vh;
  padding: 2rem 1rem;
  background-color: #f9fafb;
}

.booking-container {
  max-width: 800px;
  margin: 0 auto;
  background: white;
  padding: 2rem;
  border-radius: 0.5rem;
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.1);
}

.booking-title {
  font-size: 1.875rem;
  font-weight: 700;
  color: #111827;
  text-align: center;
  margin-bottom: 2rem;
}

.form {
  display: flex;
  flex-direction: column;
  gap: 1.5rem;
}

.form__section {
  border: 1px solid #e5e7eb;
  border-radius: 0.375rem;
  padding: 1.5rem;
  margin: 0;
}

.form__legend {
  font-size: 1.125rem;
  font-weight: 600;
  color: #374151;
  padding: 0 0.5rem;
}

.form__row {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 1rem;
}

.service-option {
  padding: 1rem;
  background: #f9fafb;
  border-radius: 0.5rem;
  margin-bottom: 1rem;
}

.service-option__detail {
  margin-top: 1rem;
  padding-top: 1rem;
  border-top: 1px solid #e5e7eb;
}

.alert {
  padding: 1rem;
  border-radius: 0.375rem;
  margin-bottom: 1.5rem;
  font-size: 0.875rem;
}

.alert--success {
  background-color: #d1fae5;
  color: #065f46;
  border: 1px solid #6ee7b7;
}

.alert--error {
  background-color: #fee2e2;
  color: #991b1b;
  border: 1px solid #fca5a5;
}

.alert--warning {
  background-color: #fef3c7;
  color: #92400e;
  border: 1px solid #fcd34d;
}

.summary {
  margin-top: 1.5rem;
  padding: 1.25rem;
  background: #f9fafb;
  border-radius: 0.375rem;
  border: 1px solid #e5e7eb;
}

.summary__title {
  font-size: 1rem;
  font-weight: 600;
  color: #111827;
  margin-bottom: 1rem;
}

.summary__grid {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 0.75rem;
}

.summary__item {
  display: flex;
  flex-direction: column;
  gap: 0.25rem;
}

.summary__item dt {
  font-size: 0.75rem;
  font-weight: 500;
  color: #6b7280;
  text-transform: uppercase;
}

.summary__item dd {
  font-size: 0.875rem;
  color: #111827;
  font-weight: 500;
  margin: 0;
}

@media (max-width: 640px) {
  .form__row,
  .summary__grid {
    grid-template-columns: 1fr;
  }
}
</style>
