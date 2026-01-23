import { z } from 'zod'

// =============================================================================
// Shared Field Definitions
// =============================================================================
// Define each field once, reuse across step schemas

const VAT_ID_REGEX = /^[A-Z]{2}[0-9A-Z]{2,13}$/

export const fields = {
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

  guests: z.coerce.number()
    .min(1, 'At least 1 guest is required')
    .max(20, 'Maximum 20 guests allowed'),

  roomType: z.string()
    .min(1, 'Please select a room type'),

  wantBreakfast: z.boolean().optional(),
  breakfastType: z.string().optional(),
  wantWelcomeDrinks: z.boolean().optional(),
  minibarPreferences: z.string().optional(),

  specialRequests: z.string()
    .max(500, 'Special requests must not exceed 500 characters')
    .optional()
} as const

// =============================================================================
// Step Schemas
// =============================================================================
// Each step validates only its own fields + cross-field rules within that step

export const PersonalInfoSchema = z.object({
  name: fields.name,
  email: fields.email,
  phone: fields.phone,
  userType: fields.userType,
  vatId: fields.vatId,
})
  // VAT ID required for business
  .refine(
    (data) => data.userType !== 'business' || (data.vatId?.trim() || '').length > 0,
    { message: 'VAT ID is required for business bookings', path: ['vatId'] }
  )
  // VAT ID format validation
  .refine(
    (data) => {
      if (data.userType !== 'business') return true
      const vatValue = data.vatId?.trim() || ''
      if (!vatValue) return true
      return VAT_ID_REGEX.test(vatValue)
    },
    { message: 'VAT ID must be in format: DE123456789 (country code + number)', path: ['vatId'] }
  )

export const BookingDetailsSchema = z.object({
  checkInDate: fields.checkInDate,
  checkOutDate: fields.checkOutDate,
  guests: fields.guests,
  roomType: fields.roomType,
})
  // Check-out after check-in
  .refine(
    (data) => {
      if (!data.checkInDate || !data.checkOutDate) return true
      return new Date(data.checkOutDate) > new Date(data.checkInDate)
    },
    { message: 'Check-out date must be after check-in date', path: ['checkOutDate'] }
  )

export const SuiteServicesSchema = z.object({
  wantBreakfast: fields.wantBreakfast,
  breakfastType: fields.breakfastType,
  wantWelcomeDrinks: fields.wantWelcomeDrinks,
  minibarPreferences: fields.minibarPreferences,
})

export const PreferencesSchema = z.object({
  specialRequests: fields.specialRequests,
})

// =============================================================================
// Complete Schema (for final submission)
// =============================================================================

export const BookingSchema = z.object({
  name: fields.name,
  email: fields.email,
  phone: fields.phone,
  userType: fields.userType,
  vatId: fields.vatId,
  checkInDate: fields.checkInDate,
  checkOutDate: fields.checkOutDate,
  guests: fields.guests,
  roomType: fields.roomType,
  wantBreakfast: fields.wantBreakfast,
  breakfastType: fields.breakfastType,
  wantWelcomeDrinks: fields.wantWelcomeDrinks,
  minibarPreferences: fields.minibarPreferences,
  specialRequests: fields.specialRequests,
})
  .refine(
    (data) => data.userType !== 'business' || (data.vatId?.trim() || '').length > 0,
    { message: 'VAT ID is required for business bookings', path: ['vatId'] }
  )
  .refine(
    (data) => {
      if (data.userType !== 'business') return true
      const vatValue = data.vatId?.trim() || ''
      if (!vatValue) return true
      return VAT_ID_REGEX.test(vatValue)
    },
    { message: 'VAT ID must be in format: DE123456789 (country code + number)', path: ['vatId'] }
  )
  .refine(
    (data) => {
      if (!data.checkInDate || !data.checkOutDate) return true
      return new Date(data.checkOutDate) > new Date(data.checkInDate)
    },
    { message: 'Check-out date must be after check-in date', path: ['checkOutDate'] }
  )

// =============================================================================
// Types
// =============================================================================

export type BookingFormValues = z.infer<typeof BookingSchema>
export type PersonalInfoValues = z.infer<typeof PersonalInfoSchema>
export type BookingDetailsValues = z.infer<typeof BookingDetailsSchema>
export type SuiteServicesValues = z.infer<typeof SuiteServicesSchema>
export type PreferencesValues = z.infer<typeof PreferencesSchema>

// Step schema map for easy lookup
export const stepSchemas = {
  personal: PersonalInfoSchema,
  booking: BookingDetailsSchema,
  suite: SuiteServicesSchema,
  preferences: PreferencesSchema,
} as const

export type StepId = keyof typeof stepSchemas
