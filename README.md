# Hotel Booking Form Example

A prototype booking form built with Vue 3, TypeScript, and Vite, demonstrating modular forms and TYPO3 integration.

Requires a backend. See [Known Limitations](#known-limitations) before using it with real booking data.

## Features

- **Multi-Step Form**: 3-4 step booking process with tab navigation (dynamic based on room selection)
- **Suite Services**: Additional step when "Suite" room type is selected
- **Progress Tracking**: Visual indicators for completed, active, and upcoming steps
- **Conditional Logic**: VAT field for business users, breakfast options, and premium services
- **Page Components**: Lazy-loaded from a component registry
- **TypeScript**: Strict mode enabled
- **Form Validation**: Zod schemas with conditional validation logic
- **Form Management**: Vee-Validate 4 integration with `useForm` and `useField`
- **Persistence**: Automatic localStorage sync across all steps
- **API Integration**: Backend error mapping (422 Unprocessable Entity)
- **Responsive Layout**: Tabs stack vertically on small screens
- **Embedding**: Mount components using data attributes

## Tech Stack

- **Framework**: Vue 3 (Composition API, Script Setup)
- **Build Tool**: Vite 7
- **Language**: TypeScript (Strict Mode)
- **Validation**: Zod + Vee-Validate 4 + @vee-validate/zod
- **Styling**: Scoped CSS

## Project Structure

```
src/
├── main.ts                      # Entry point with component scanner
├── types/
│   └── index.ts                # TypeScript type definitions
├── schemas/
│   └── booking.schema.ts       # Zod validation schemas
├── services/
│   ├── BookingFormController.ts # Main form orchestrator
│   ├── MultiStepFormService.ts  # Multi-step navigation logic
│   ├── FormPersistenceService.ts # localStorage persistence
│   └── LoggerService.ts         # Configurable logging
├── components/
│   └── ui/
│       ├── FormInput.vue       # Text input with validation
│       ├── FormSelect.vue      # Select dropdown with validation
│       ├── FormTextarea.vue    # Textarea with validation
│       ├── FormCheckbox.vue    # Checkbox with validation
│       ├── TabNavigation.vue   # Multi-step tab navigation
│       └── StepNavigation.vue  # Previous/Next buttons
└── pages/
    └── BookingPage.vue         # Main booking form (multi-step)
```

## Getting Started

### Installation

```bash
npm install
```

### Development

```bash
npm run dev
```

Visit `http://localhost:5173` to see the demo.

### Build

```bash
npm run build
```

The build outputs to `dist/` with:
- `booking-app.js` - Main entry point
- `chunks/*.js` - Lazy-loaded page components
- `assets/*.css` - Styles

## TYPO3 Integration

### 1. Include the Script and Styles

Add the built script and stylesheet to your TYPO3 template:

```html
<link rel="stylesheet" href="/path/to/assets/GENERATED_STYLESHEET.css" />
<script type="module" src="/path/to/booking-app.js"></script>
```

Replace `GENERATED_STYLESHEET.css` with the CSS filename emitted in `dist/assets/`. The host page must also resolve the bundle's `vue` module import; see [Build Configuration](#build-configuration).

### 2. Embed Components

Use data-attributes to mount components:

```html
<div 
  data-vue-component="BookingPage" 
  data-api-endpoint="/api/v1/booking"
  data-storage-key="hotel_booking_v1"
></div>
```

### 3. Available Data Attributes

| Attribute | Description | Default |
|-----------|-------------|---------|
| `data-vue-component` | Component name (required) | - |
| `data-api-endpoint` | Backend API URL | `/api/v1/booking` |
| `data-storage-key` | localStorage key for persistence | `hotel_booking_v1` |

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

## Accessibility

The form includes:

- **Tab Panels**: `tablist`, `tab`, and `tabpanel` roles
- **Keyboard Navigation**: Arrow keys to move between tabs, Enter/Space to activate
- **Step Status**: Visually hidden text identifying completed and current steps

Accessibility work remains: associate field errors with inputs, announce alerts, focus invalid fields, and make IDs unique when embedding multiple forms.

## Build Configuration

### Vue Externalized

Vue is not bundled. The ES module output imports `vue`, so the host must resolve that import, for example through an import map or a bundler. A global `Vue` variable alone does not resolve it.

If you need a self-contained bundle with Vue included, modify `vite.config.ts`:

```typescript
rollupOptions: {
  // Remove or comment out:
  // external: ['vue'],
}
```

## Security Considerations

- Add CSRF protection appropriate to the backend's authentication model.
- Validate all submitted data on the server; client-side checks are not a security boundary.

### localStorage Security

The form stores name, email, phone, and VAT ID in `localStorage` without encryption or expiry. Scripts on the same origin can read it.

Before collecting real personal data, decide whether browser persistence is needed and define retention and deletion behavior.

## Known Limitations

- Suite-only values remain when switching room types and can block submission through a hidden breakfast field.
- Date parsing can normalize invalid calendar dates instead of rejecting them.
- Phone validation checks characters and length, not the number of digits.
- Restored storage values are checked only for an object shape, not against the form schema.
- No automated tests or verified browser compatibility matrix are included.

## License

MIT
