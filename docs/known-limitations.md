# Known limitations

- Suite-only values remain when switching room types and can block submission through a hidden breakfast field.
- Date parsing can normalize invalid calendar dates instead of rejecting them.
- Phone validation checks characters and length, not the number of digits.
- Restored storage values are checked only for an object shape, not against the form schema.
- No automated tests or verified browser compatibility matrix are included.

## Security Considerations

- Add CSRF protection appropriate to the backend's authentication model.
- Validate all submitted data on the server; client-side checks are not a security boundary.

### localStorage Security

The form stores name, email, phone, and VAT ID in `localStorage` without encryption or expiry. Scripts on the same origin can read it.

Before collecting real personal data, decide whether browser persistence is needed and define retention and deletion behavior.

## Accessibility

Accessibility work remains: associate field errors with inputs, announce alerts, focus invalid fields, and make IDs unique when embedding multiple forms.
