# No Browser Alert / Confirm / Prompt Dialogs

- NEVER use native browser `window.alert()`, `window.confirm()`, or `window.prompt()` anywhere in the application.
- Always use the reusable popup modal components:
  - `ConfirmModal` (`@/components/ui/ConfirmModal`) for confirmations (e.g., delete, destructive actions).
  - `PromptModal` (`@/components/ui/PromptModal`) for single-field input prompts (e.g., rename).
  - `AlertBanner` (`@/components/ui/AlertBanner`) for inline error/success feedback.
