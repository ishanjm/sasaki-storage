# No Unused Code Rule

To keep the codebase clean, maintainable, and free of clutter, you MUST adhere to the following principles regarding unused code:

1. **Remove Unused Variables**: Do not leave declared variables, state hooks, or imported modules that are never read or executed.
2. **Remove Unused Methods**: Any functions or methods that are no longer called should be completely removed from the file.
3. **Clean Up After Refactoring**: When refactoring a component (e.g., switching from a local state toggle to a hardcoded constant), proactively scan the file to remove any dependencies or variables that became obsolete as a result of the change.
4. **Avoid Commenting Out Code**: Instead of commenting out dead code, delete it. Version control (git) retains the history if it's ever needed again.
