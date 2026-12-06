# TYPO3 integration

## 1. Include the Script and Styles

Add the built script and stylesheet to your TYPO3 template:

```html
<link rel="stylesheet" href="/path/to/assets/GENERATED_STYLESHEET.css" />
<script type="module" src="/path/to/booking-app.js"></script>
```

Replace `GENERATED_STYLESHEET.css` with the CSS filename emitted in `dist/assets/`. The host page must also resolve the bundle's `vue` module import; see [Build Configuration](#build-configuration).

## 2. Embed Components

Use data-attributes to mount components:

```html
<div 
  data-vue-component="BookingPage" 
  data-api-endpoint="/api/v1/booking"
  data-storage-key="hotel_booking_v1"
></div>
```

## 3. Available Data Attributes

| Attribute | Description | Default |
|-----------|-------------|---------|
| `data-vue-component` | Component name (required) | - |
| `data-api-endpoint` | Backend API URL | `/api/v1/booking` |
| `data-storage-key` | localStorage key for persistence | `hotel_booking_v1` |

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
