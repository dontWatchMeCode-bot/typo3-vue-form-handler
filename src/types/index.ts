// Component props for embedding
export interface PageComponentProps {
  apiEndpoint?: string
  storageKey?: string
  [key: string]: string | undefined
}

// API response types
export interface ApiError {
  field: string
  message: string
}

export interface ApiErrorResponse {
  errors: ApiError[]
  message?: string
}

// Component registry for lazy loading
export interface ComponentRegistry {
  [key: string]: () => Promise<{ default: unknown }>
}
