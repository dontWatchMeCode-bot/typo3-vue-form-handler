# TYPO3 Vue Form Handler

Prototype multi-step booking form built with Vue 3, TypeScript and Vite, embedded in TYPO3 pages through data attributes.

A backend is required. Read [Known limitations](https://github.com/dontWatchMeCode/typo3-vue-form-handler/blob/main/docs/known-limitations.md) before using it with real booking data.

## Run

```bash
npm install
npm run dev
npm run build
```

`npm run dev` serves the demo at <http://localhost:5173>. The build writes `dist/booking-app.js`, lazy page chunks in `dist/chunks/` and styles in `dist/assets/`.

## Embed

```html
<div
  data-vue-component="BookingPage"
  data-api-endpoint="/api/v1/booking"
  data-storage-key="hotel_booking_v1"
></div>
```

Load the generated stylesheet and `booking-app.js` in the TYPO3 template before the element. The bundle imports `vue` but does not include it, so the host page has to resolve that import.

- [TYPO3 integration](https://github.com/dontWatchMeCode/typo3-vue-form-handler/blob/main/docs/typo3-integration.md): script include, data attributes, build configuration.
- [Form and API](https://github.com/dontWatchMeCode/typo3-vue-form-handler/blob/main/docs/form-and-api.md): steps, validation, request format, persistence, new page components.
- [Known limitations](https://github.com/dontWatchMeCode/typo3-vue-form-handler/blob/main/docs/known-limitations.md): open issues, security notes, accessibility gaps.

MIT
