# Confirm Delete Rule

Whenever you are implementing a delete action (e.g., clicking a Trash icon to delete an entity):
1. **Never** use the native `window.confirm()` method.
2. **Always** use the reusable `<ConfirmModal>` component located at `components/ConfirmModal.tsx`.
3. The modal must be hooked up to a state variable (e.g., `itemToDelete`) which controls its `isOpen` prop.
4. Pass appropriate `title` and `message` strings to contextualize the deletion (e.g., "Delete User").
5. The `onConfirm` prop should execute the actual API call to perform the deletion.

Example Usage:
```tsx
import ConfirmModal from '@/components/ConfirmModal';

const [itemToDelete, setItemToDelete] = useState<string | null>(null);

const executeDelete = async () => {
    // API logic to delete using `itemToDelete`
}

<button onClick={() => setItemToDelete(item.id)}>Delete</button>

<ConfirmModal 
  isOpen={!!itemToDelete}
  onClose={() => setItemToDelete(null)}
  onConfirm={executeDelete}
  title="Delete Item"
  message="Are you sure you want to delete this item? This cannot be undone."
  confirmText="Delete"
/>
```
