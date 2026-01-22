import { z } from 'zod'

// Base schema for booking form
export const BookingSchema = z.object({
  name: z.string()
    .min(3, 'Name must be at least 3 characters')
    .max(100, 'Name is too long'),

  email: z.string().email({ message: 'Invalid email address' }),

  phone: z.string()
    .min(10, 'Phone number must be at least 10 digits')
    .refine((val) => /^[+]?[\d\s()-]+$/.test(val), 'Invalid phone number format'),

  userType: z.enum(['private', 'business'], {
    message: 'Please select a user type'
  }),

  vatId: z.string(),

  checkInDate: z.string()
    .min(1, 'Check-in date is required')
    .refine((date) => {
      // Parse YYYY-MM-DD as local date (not UTC) to avoid timezone issues
      const parts = date.split('-').map(Number)
      if (parts.length !== 3) return false
      const [year, month, day] = parts as [number, number, number]
      const checkIn = new Date(year, month - 1, day)
      const today = new Date()
      today.setHours(0, 0, 0, 0)
      return checkIn >= today
    }, 'Check-in date must be today or later'),

  checkOutDate: z.string()
    .min(1, 'Check-out date is required'),

  guests: z.number()
    .min(1, 'At least 1 guest is required')
    .max(20, 'Maximum 20 guests allowed'),

  roomType: z.string()
    .min(1, 'Please select a room type'),

  // Suite-specific room service options
  wantBreakfast: z.boolean().optional(),
  breakfastType: z.string().optional(),
  wantWelcomeDrinks: z.boolean().optional(),
  minibarPreferences: z.string().optional(),

  specialRequests: z.string()
    .max(500, 'Special requests must not exceed 500 characters')
    .optional()
})
  // Conditional validation using superRefine
  .superRefine((data, ctx) => {
    // VAT ID validation only for business users
    if (data.userType === 'business') {
      const vatValue = data.vatId?.trim() || ''

      // VAT ID is mandatory for business users
      if (!vatValue) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ['vatId'],
          message: 'VAT ID is required for business bookings'
        })
      } else {
        // Validate VAT ID format only if provided
        const vatRegex = /^[A-Z]{2}[0-9A-Z]{2,13}$/
        if (!vatRegex.test(vatValue)) {
          ctx.addIssue({
            code: z.ZodIssueCode.custom,
            path: ['vatId'],
            message: 'VAT ID must be in format: DE123456789 (country code + number)'
          })
        }
      }
    }

    // Check-out must be after check-in (only if both dates are provided)
    if (data.checkInDate && data.checkOutDate) {
      const checkIn = new Date(data.checkInDate)
      const checkOut = new Date(data.checkOutDate)

      if (checkOut <= checkIn) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ['checkOutDate'],
          message: 'Check-out date must be after check-in date'
        })
      }
    }
  })

// Type inference from schema
export type BookingFormValues = z.infer<typeof BookingSchema>

// Async validation example for API checks (e.g., room availability)
export const createBookingSchemaWithAsyncValidation = (apiEndpoint: string) => {
  return BookingSchema.refine(
    async (data) => {
      // Skip async validation if required fields are missing
      if (!data.checkInDate || !data.checkOutDate || !data.roomType) {
        return true
      }

      try {
        const response = await fetch(`${apiEndpoint}/check-availability`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            checkIn: data.checkInDate,
            checkOut: data.checkOutDate,
            roomType: data.roomType,
            guests: data.guests
          })
        })

        const result = await response.json()
        return result.available === true
      } catch (error) {
        // On network error, allow form submission (let backend handle it)
        console.error('Availability check failed:', error)
        return true
      }
    },
    {
      message: 'Selected room is not available for these dates',
      path: ['roomType']
    }
  )
}
