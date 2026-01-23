type LogLevel = 'debug' | 'info' | 'warn' | 'error'

interface LoggerConfig {
  enabled: boolean
  prefix: string
  minLevel: LogLevel
}

const LOG_LEVELS: Record<LogLevel, number> = {
  debug: 0,
  info: 1,
  warn: 2,
  error: 3
}

class LoggerService {
  private config: LoggerConfig = {
    enabled: import.meta.env.DEV, // Enabled by default in development
    prefix: '[BookingApp]',
    minLevel: 'info'
  }

  configure(options: Partial<LoggerConfig>): void {
    this.config = { ...this.config, ...options }
  }

  enable(): void {
    this.config.enabled = true
  }

  disable(): void {
    this.config.enabled = false
  }

  isEnabled(): boolean {
    return this.config.enabled
  }

  private shouldLog(level: LogLevel): boolean {
    return this.config.enabled && LOG_LEVELS[level] >= LOG_LEVELS[this.config.minLevel]
  }

  private formatMessage(message: string): string {
    return `${this.config.prefix} ${message}`
  }

  debug(message: string, ...args: unknown[]): void {
    if (this.shouldLog('debug')) {
      console.debug(this.formatMessage(message), ...args)
    }
  }

  info(message: string, ...args: unknown[]): void {
    if (this.shouldLog('info')) {
      console.log(this.formatMessage(message), ...args)
    }
  }

  warn(message: string, ...args: unknown[]): void {
    if (this.shouldLog('warn')) {
      console.warn(this.formatMessage(message), ...args)
    }
  }

  error(message: string, ...args: unknown[]): void {
    if (this.shouldLog('error')) {
      console.error(this.formatMessage(message), ...args)
    }
  }
}

// Export singleton instance
export const logger = new LoggerService()

// Export class for custom instances if needed
export { LoggerService }
export type { LoggerConfig, LogLevel }
