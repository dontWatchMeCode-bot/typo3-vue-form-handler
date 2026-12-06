# Form and API

## Multi-Step Form Behavior

### Step Validation

- **Step 1 (Personal Info)**: Name, email, phone, user type (+ VAT ID for business)
- **Step 2 (Booking Details)**: Check-in/out dates, guests, room type
- **Step 3 (Suite Services)**: *Only appears when "Suite" is selected* - In-room breakfast, welcome drinks, minibar preferences
- **Step 4 (Preferences)**: Special requests + summary review

Selecting Next validates the current step and shows a warning if it fails. Going back does not validate, but clears completion marks for the steps after the destination.

### Tab Navigation

- **Upcoming steps**: Grayed out and not clickable; use Next to advance
- **Active step**: Highlighted in blue with colored underline
- **Completed steps**: Marked with green checkmark, clickable to review

## Validation Rules

### Conditional Validation

- **VAT ID**: Required only when `userType === 'business'`
- **Breakfast Type**: Required only when `wantBreakfast === true`
- **Dates**: Check-out must be after check-in
- **VAT ID format**: Two uppercase letters followed by 2–13 uppercase letters or digits; this does not verify a registered VAT ID

### Field Requirements

- **Name**: 3-100 characters
- **Email**: Valid email format
- **Phone**: At least 10 characters; allows digits, spaces, parentheses, hyphens, and a leading `+`
- **Guests**: Numeric value from 1 to 20; fractions are not currently rejected
- **Dates**: Check-in must be today or later

### Cross-field Validation

In Zod 3, type errors can prevent `.refine()` and `.superRefine()` checks from running. Per-step schemas keep unrelated fields from blocking a step's cross-field checks.

**Example:** If `guests` expects a number but receives a string (common with HTML inputs), your VAT ID conditional validation won't run:

```typescript
// This refinement won't run if guests is "1" instead of 1
z.object({
  guests: z.number(),           // Type error: "1" is not a number
  userType: z.enum(['private', 'business']),
  vatId: z.string()
}).refine(
  (data) => data.userType !== 'business' || data.vatId.length > 0,
  { message: 'VAT ID required for business', path: ['vatId'] }
)

// Coerce numeric strings from form inputs
guests: z.coerce.number()       // "1" → 1, refinements now run
```

The form uses per-step schemas for navigation and the complete schema for submission.

## API Integration

### Expected Request Format

```json
{
  "name": "John Doe",
  "email": "john@example.com",
  "phone": "+49 123 456789",
  "userType": "business",
  "vatId": "DE123456789",
  "checkInDate": "2026-02-01",
  "checkOutDate": "2026-02-05",
  "guests": 2,
  "roomType": "suite",
  "wantBreakfast": true,
  "breakfastType": "continental",
  "wantWelcomeDrinks": true,
  "minibarPreferences": "No alcohol",
  "specialRequests": "Late check-in"
}
```

### Error Response (422)

```json
{
  "errors": [
    {
      "field": "vatId",
      "message": "Invalid VAT ID format"
    }
  ],
  "message": "Validation failed"
}
```

The form automatically maps these errors to the respective fields.

## Form Persistence

Data is automatically saved to `localStorage` with:
- **Debouncing**: 500ms delay to reduce writes
- **Auto-restore**: Loads data on component mount
- **Clear on submit**: Removes storage after successful submission, but a pending autosave can write it again

### Manual Control

```typescript
import { FormPersistenceService } from '@/services/FormPersistenceService'

const persistence = new FormPersistenceService(
  'my_form_key',
  () => formValues,
  (vals) => setFormValues(vals)
)

// Setup auto-sync (load + watch for changes)
persistence.setupAutoSync()

// Manually clear
persistence.clear()

// Clean up on unmount
persistence.dispose()
```

## Adding New Page Components

1. Create component in `src/pages/`:

```vue
<!-- src/pages/ContactPage.vue -->
<script setup lang="ts">
import type { PageComponentProps } from '@/types'

const props = defineProps<PageComponentProps>()
</script>

<template>
  <div>Your form here</div>
</template>
```

2. Register in `src/main.ts`:

```typescript
const componentRegistry: ComponentRegistry = {
  BookingPage: () => import('./pages/BookingPage.vue'),
  ContactPage: () => import('./pages/ContactPage.vue'), // Add this
}
```

3. Use in HTML:

```html
<div data-vue-component="ContactPage"></div>
```
