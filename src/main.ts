import { createApp, defineAsyncComponent } from 'vue'
import type { ComponentRegistry, PageComponentProps } from './types'
import { logger } from './services/LoggerService'

// Component registry for lazy loading
const componentRegistry: ComponentRegistry = {
  BookingPage: () => import('./pages/BookingPage.vue'),
  // Add more page components here as needed:
  // ContactPage: () => import('./pages/ContactPage.vue'),
  // RegistrationPage: () => import('./pages/RegistrationPage.vue'),
}

// Initialize function to scan DOM and mount components
function initializeComponents() {
  // Find all elements with data-vue-component attribute
  const elements = document.querySelectorAll<HTMLElement>('[data-vue-component]')
  
  if (elements.length === 0) {
    logger.info('No components found to mount')
    return
  }

  logger.info(`Found ${elements.length} component(s) to mount`)

  elements.forEach((el) => {
    const componentName = el.dataset.vueComponent
    
    if (!componentName) {
      logger.warn('Element has no component name', el)
      return
    }

    // Check if component exists in registry
    const componentLoader = componentRegistry[componentName]
    
    if (!componentLoader) {
      logger.error(`Component "${componentName}" not found in registry`)
      return
    }

    // Extract all data-attributes as props
    const props: PageComponentProps = {}
    Object.keys(el.dataset).forEach((key) => {
      // Skip the vue-component attribute itself
      if (key === 'vueComponent') return
      
      // Convert camelCase back and pass to component
      props[key] = el.dataset[key]
    })

    logger.info(`Mounting "${componentName}" with props:`, props)

    // Create async component
    const AsyncComponent = defineAsyncComponent(componentLoader)

    // Create and mount Vue app
    const app = createApp(AsyncComponent, props)
    app.mount(el)

    logger.info(`Successfully mounted "${componentName}"`)
  })
}

// Initialize when DOM is ready
if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', initializeComponents)
} else {
  // DOM is already loaded
  initializeComponents()
}

// Export for manual initialization if needed
export { initializeComponents }

// Export logger for external configuration
export { logger } from './services/LoggerService'
