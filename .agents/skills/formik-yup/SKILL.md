---
name: formik-yup
description: Guidelines and examples for creating forms using Formik and Yup in Next.js.
---

# Formik & Yup Implementation Guide

This skill provides a reference implementation for forms in this repository.

## Boilerplate Example

```tsx
"use client";

import React from 'react';
import { useFormik } from 'formik';
import * as Yup from 'yup';

// 1. Define schema outside the component
const validationSchema = Yup.object({
  email: Yup.string().email('Invalid email address').required('Required'),
  password: Yup.string().min(8, 'Must be at least 8 characters').required('Required'),
});

export default function ExampleForm() {
  // 2. Initialize Formik
  const formik = useFormik({
    initialValues: {
      email: '',
      password: '',
    },
    validationSchema,
    onSubmit: async (values) => {
      // Handle form submission
      console.log(values);
    },
  });

  return (
    <form onSubmit={formik.handleSubmit} className="space-y-4 max-w-md mx-auto">
      <div>
        <label htmlFor="email" className="block text-sm font-medium text-gray-700">Email</label>
        <input
          id="email"
          name="email"
          type="email"
          onChange={formik.handleChange}
          onBlur={formik.handleBlur}
          value={formik.values.email}
          className={`mt-1 block w-full rounded-md shadow-sm focus:border-indigo-500 focus:ring-indigo-500 sm:text-sm ${
            formik.touched.email && formik.errors.email ? 'border-red-500' : 'border-gray-300'
          }`}
        />
        {formik.touched.email && formik.errors.email ? (
          <p className="mt-2 text-sm text-red-600">{formik.errors.email}</p>
        ) : null}
      </div>

      <button type="submit" className="w-full flex justify-center py-2 px-4 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500">
        Submit
      </button>
    </form>
  );
}
```

## Key Takeaways
- Use `useFormik` hook.
- Connect `name`, `id`, `onChange`, `onBlur`, and `value` for all inputs.
- Conditionally style inputs based on `formik.touched` and `formik.errors`.
- Render error messages immediately below inputs.
