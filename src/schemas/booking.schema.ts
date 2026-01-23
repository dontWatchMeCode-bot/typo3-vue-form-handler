import { z } from 'zod'

// =============================================================================
// Helpers
// =============================================================================

/**
 * Parses a date string (YYYY-MM-DD) into a Date object at midnight local time.
 * This ensures consistent date comparisons regardless of timezone.
 */
function parseLocalDate(dateStr: string): Date {
  const parts = dateStr.split('-').map(Number)
  if (parts.length !== 3) return new Date(NaN)
  const [year, month, day] = parts as [number, number, number]
  return new Date(year, month - 1, day)
}

/**
 * Returns today's date at midnight local time (for date comparisons).
 */
function getTodayAtMidnight(): Date {
  const today = new Date()
  today.setHours(0, 0, 0, 0)
  return today
}

// =============================================================================
// Shared Refinement Functions
// =============================================================================

const VAT_ID_REGEX = /^[A-Z]{2}[0-9A-Z]{2,13}$/

/** Checks if VAT ID is provided for business users */
function isVatIdProvided(data: { userType: string; vatId?: string }): boolean {
  return data.userType !== 'business' || (data.vatId?.trim() || '').length > 0
}

/** Checks if VAT ID format is valid for business users */
function isVatIdFormatValid(data: { userType: string; vatId?: string }): boolean {
  if (data.userType !== 'business') return true
  const vatValue = data.vatId?.trim() || ''
  if (!vatValue) return true // Empty is handled by isVatIdProvided
  return VAT_ID_REGEX.test(vatValue)
}

/** Checks if check-out date is after check-in date */
function isCheckOutAfterCheckIn(data: { checkInDate?: string; checkOutDate?: string }): boolean {
  if (!data.checkInDate || !data.checkOutDate) return true
  return parseLocalDate(data.checkOutDate) > parseLocalDate(data.checkInDate)
}

/** Checks if breakfast type is provided when breakfast is wanted */
function isBreakfastTypeProvided(data: { wantBreakfast?: boolean; breakfastType?: string }): boolean {
  return !data.wantBreakfast || (data.breakfastType?.trim() || '').length > 0
}

// Error messages for refinements
const REFINEMENT_MESSAGES = {
  vatIdRequired: { message: 'VAT ID is required for business bookings', path: ['vatId'] as string[] },
  vatIdFormat: { message: 'VAT ID must be in format: DE123456789 (country code + number)', path: ['vatId'] as string[] },
  checkOutAfterCheckIn: { message: 'Check-out date must be after check-in date', path: ['checkOutDate'] as string[] },
  breakfastTypeRequired: { message: 'Please select a breakfast type', path: ['breakfastType'] as string[] }
}

// =============================================================================
// Shared Field Definitions
// =============================================================================
// Define each field once, reuse across step schemas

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
      const checkIn = parseLocalDate(date)
      if (isNaN(checkIn.getTime())) return false
      return checkIn >= getTodayAtMidnight()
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
  .refine(isVatIdProvided, REFINEMENT_MESSAGES.vatIdRequired)
  .refine(isVatIdFormatValid, REFINEMENT_MESSAGES.vatIdFormat)

export const BookingDetailsSchema = z.object({
  checkInDate: fields.checkInDate,
  checkOutDate: fields.checkOutDate,
  guests: fields.guests,
  roomType: fields.roomType,
})
  .refine(isCheckOutAfterCheckIn, REFINEMENT_MESSAGES.checkOutAfterCheckIn)

export const SuiteServicesSchema = z.object({
  wantBreakfast: fields.wantBreakfast,
  breakfastType: fields.breakfastType,
  wantWelcomeDrinks: fields.wantWelcomeDrinks,
  minibarPreferences: fields.minibarPreferences,
})
  .refine(isBreakfastTypeProvided, REFINEMENT_MESSAGES.breakfastTypeRequired)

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
  .refine(isVatIdProvided, REFINEMENT_MESSAGES.vatIdRequired)
  .refine(isVatIdFormatValid, REFINEMENT_MESSAGES.vatIdFormat)
  .refine(isCheckOutAfterCheckIn, REFINEMENT_MESSAGES.checkOutAfterCheckIn)
  .refine(isBreakfastTypeProvided, REFINEMENT_MESSAGES.breakfastTypeRequired)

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
