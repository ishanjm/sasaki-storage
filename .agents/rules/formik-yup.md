# Formik & Yup Validation Rule

When implementing forms in this repository, always adhere to the following rules:

1. **Library Stack**: Always use `formik` for form state management and `yup` for schema validation.
2. **Schema Definition**: Define the Yup validation schema outside of the React component to avoid recreating it on every render.
3. **Form Component**: Use `<form onSubmit={formik.handleSubmit}>` alongside standard HTML inputs hooked up to Formik via `onChange`, `onBlur`, and `value`.
4. **Error Handling**: Display validation errors below the respective input fields. Only show the error if the field has been touched (`formik.touched[fieldName]`) AND has an error (`formik.errors[fieldName]`).
5. **Styling**: Since we are using Tailwind CSS, apply standard input classes (e.g., `border-gray-300`, `rounded-md`) and error-specific classes (e.g., `border-red-500`, `text-red-500` for the error message text).

Please refer to the `formik-yup` skill for a concrete code example.
