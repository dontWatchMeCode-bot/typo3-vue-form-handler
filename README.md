# Hotel Booking Form - Modular Vue 3 System

A production-ready, modular booking form system built with Vue 3, TypeScript, Vite, and designed for seamless TYPO3 integration.

## Features

- **Multi-Step Form**: 3-4 step booking process with tab navigation (dynamic based on room selection)
- **Dynamic Step Injection**: Suite Services step appears when "Suite" room type is selected
- **Progress Tracking**: Visual indicators for completed, active, and upcoming steps
- **Conditional Logic**: VAT field for business users, breakfast options, and premium services
- **Modular Architecture**: Page-based components with lazy loading
- **Type-Safe**: Full TypeScript support with strict mode
- **Form Validation**: Zod schemas with conditional validation logic
- **Form Management**: Vee-Validate 4 integration with `useForm` and `useField`
- **Persistence**: Automatic localStorage sync across all steps
- **API Integration**: Backend error mapping (422 Unprocessable Entity)
- **Responsive UI**: Clean, accessible form components with mobile-optimized tabs
- **TYPO3 Ready**: Data-attribute based embedding system

## Tech Stack

- **Framework**: Vue 3 (Composition API, Script Setup)
- **Build Tool**: Vite 7
- **Language**: TypeScript (Strict Mode)
- **Validation**: Zod + Vee-Validate 4 + @vee-validate/zod
- **Styling**: Scoped CSS with modern design system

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

### Build for Production

```bash
npm run build
```

The build outputs to `dist/` with:
- `booking-app.js` - Main entry point
- `chunks/*.js` - Lazy-loaded page components
- `assets/*.css` - Styles

## TYPO3 Integration

### 1. Include the Script

Add the built script to your TYPO3 template:

```html
<script type="module" src="/path/to/booking-app.js"></script>
```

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

**Validation Enforcement:**
- Users **cannot proceed** to the next step unless all required fields in the current step are valid
- A warning message appears if validation fails
- The form automatically scrolls to the first error field
- Users can freely navigate back to previous steps
- Clicking on completed step tabs is allowed without re-validation

### Tab Navigation

- **Upcoming steps**: Grayed out, cannot click until current step is valid
- **Active step**: Highlighted in blue with colored underline
- **Completed steps**: Marked with green checkmark, clickable to review

## Validation Rules

### Conditional Validation

- **VAT ID**: Required only when `userType === 'business'`
- **Breakfast Type**: Required only when `wantBreakfast === true`
- **Dates**: Check-out must be after check-in
- **Format**: VAT ID must match pattern `CC123456789` (country code + number)

### Field Requirements

- **Name**: 3-100 characters
- **Email**: Valid email format
- **Phone**: Min 10 digits, international format supported
- **Guests**: 1-20 guests
- **Dates**: Check-in must be today or later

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
- **Clear on submit**: Removes storage after successful submission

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

## Browser Support

- Chrome/Edge 90+
- Firefox 88+
- Safari 14+
- Modern browsers with ES2020 support

## License

MIT

## Author

Built for TYPO3-based hotel booking systems.
