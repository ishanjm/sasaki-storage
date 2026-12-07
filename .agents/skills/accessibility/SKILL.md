---
name: accessibility
description: Guidelines, WCAG 2.1 Level AA rules, and component patterns for building accessible (a11y) interfaces in Next.js and React.
---

# Accessibility (a11y) Implementation Guide

Follow these guidelines to ensure the application conforms to **WCAG 2.1 Level AA** standards. Every component and page must be fully perceivable, operable, and understandable via screen readers and keyboard navigation.

---

## 1. Core Principles Checklist

1. **Keyboard Operability**: Every interactive element (button, link, menu item, sort header, accordion toggle) must be focusable and operable via `Tab`, `Enter`, and `Space`. Never use `<div onClick=...>` without proper button semantics.
2. **Form Associations**: Every `<input>`, `<textarea>`, and `<select>` MUST have an associated `<label>` connected via `htmlFor="id"` and `id="id"`.
3. **Form Errors & Feedback**: Inputs with errors must set `aria-invalid="true"` and reference the error message element via `aria-describedby="field-error"`. The error message element must have `role="alert"`.
4. **Accessible Names on Icon Controls**: Any button or link containing only icons (e.g., close buttons, search buttons, pagination arrows, theme toggles) MUST have an explicit `aria-label` (e.g., `aria-label="Close dialog"`). Decorative icons must have `aria-hidden="true"`.
5. **Headings & Landmarks**: Every page must have exactly one `<h1>`. Subsections should follow logical descending order (`<h2>`, `<h3>`). Navigation blocks must specify `aria-label` (e.g. `<nav aria-label="Main Navigation">`).
6. **Focus Indicators**: All focusable elements must have visible, high-contrast focus rings (e.g. `focus:outline-none focus:ring-2 focus:ring-blue-500` or `focus-visible:...`).

---

## 2. Accessible Form Controls Pattern

Use the reusable `Input` component (`components/ui/Input.tsx`) or apply this pattern directly:

```tsx
<div>
  <label 
    htmlFor="username" 
    className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1 cursor-pointer"
  >
    Username
  </label>
  <input
    id="username"
    name="username"
    type="text"
    aria-required="true"
    aria-invalid={formik.touched.username && Boolean(formik.errors.username)}
    aria-describedby={formik.touched.username && formik.errors.username ? "username-error" : undefined}
    value={formik.values.username}
    onChange={formik.handleChange}
    onBlur={formik.handleBlur}
    className="w-full rounded-md border border-gray-300 px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
  />
  {formik.touched.username && formik.errors.username && (
    <p id="username-error" role="alert" className="mt-1 text-xs text-red-500 font-medium">
      {formik.errors.username}
    </p>
  )}
</div>
```

---

## 3. Accessible Dialogs & Modals

Modals must announce their dialog role, trap focus within the overlay, and support dismissal via `Escape`:

```tsx
<div 
  role="dialog"
  aria-modal="true"
  aria-labelledby="modal-title"
  className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50"
>
  <div className="bg-white dark:bg-gray-900 rounded-lg shadow-xl w-full max-w-2xl p-6">
    <div className="flex justify-between items-center pb-4 border-b">
      <h2 id="modal-title" className="text-xl font-semibold">Modal Title</h2>
      <button
        type="button"
        onClick={onClose}
        aria-label="Close dialog"
        className="p-1 rounded text-gray-400 hover:text-gray-600 focus:outline-none focus:ring-2 focus:ring-blue-500"
      >
        <X className="w-5 h-5" aria-hidden="true" />
      </button>
    </div>
    <div className="py-4">
      {children}
    </div>
  </div>
</div>
```

---

## 4. Accordions & Dropdown Menus

When creating collapsible sections, flyouts, or user menus:
- Set `type="button"` on the trigger.
- Add `aria-haspopup="menu"` or `aria-haspopup="dialog"`.
- Set `aria-expanded={isOpen}`.
- Connect the trigger to the content panel with `aria-controls="panel-id"`.
- Listen for the `Escape` key to close the menu.

```tsx
<button
  type="button"
  onClick={() => setIsOpen(!isOpen)}
  aria-haspopup="menu"
  aria-expanded={isOpen}
  aria-controls="user-dropdown-menu"
  aria-label="User account menu"
  className="focus:outline-none focus:ring-2 focus:ring-blue-500 rounded-full"
>
  <Avatar />
</button>

{isOpen && (
  <div 
    id="user-dropdown-menu" 
    role="menu" 
    aria-label="User actions" 
    className="absolute right-0 mt-2 w-48 bg-white border rounded shadow"
  >
    <Link role="menuitem" href="/profile" className="block px-4 py-2 hover:bg-gray-100">
      Profile Settings
    </Link>
    <button role="menuitem" type="button" onClick={handleLogout} className="w-full text-left px-4 py-2 hover:bg-gray-100">
      Sign out
    </button>
  </div>
)}
```

---

## 5. Data Tables & Sorting

Tables must expose meaningful sorting states and accessible pagination:
- `<th>` columns must include `aria-sort="ascending" | "descending" | "none"` when sortable.
- Sorting headers must be interactive `<button>` elements, not raw `<div>` tags.
- Icon-only pagination controls must provide `aria-label`:
  - `aria-label="First page"`
  - `aria-label="Previous page"`
  - `aria-label="Next page"`
  - `aria-label="Last page"`

---

## 6. Live Regions & Dynamic Notifications

When content updates dynamically without a page reload (e.g., error alerts, async status, notifications):
- Use `role="alert"` and `aria-live="assertive"` for critical error notices.
- Use `role="status"` and `aria-live="polite"` for background updates and loading indicators.
