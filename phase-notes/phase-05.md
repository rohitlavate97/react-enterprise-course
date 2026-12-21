# Handoff – Phase 05

```text
COURSE: React Scratch-to-Enterprise (master prompt v2). Learner: Rohit.
STATUS: Phase 05 delivered. Next: Phase 06 – Hooks Core.

REPO: react-enterprise-course/ (tags phase-01..05-end). peopledesk v0.5.0. 113 tests, 17 files.
NEW IN PHASE 05:
  features/employees/model/draft.ts – EmployeeDraft (editable fields), DraftErrors,
    emptyDraft(today), draftFromEmployee, normaliseDraft (trim, lower-case email),
    validateDraft (required + email), hasErrors, nextEmployeeCode (EMP-#### from max,
    start 1001), createEmployee(draft, existing, id), applyDraft.
  features/employees/model/mutations.ts – EmployeeMutations {onCreate(draft),
    onUpdate(id, draft), onDelete(ids), onMarkExited(ids)}.
  components/EmployeeEditor – mode: EditorMode = {kind:'add'} | {kind:'edit', employee};
    today; onSave(draft); onCancel. Local draft (lazy init) + showErrors; errors derived;
    typed update<K>(field, value); fieldProps (id, name, aria-invalid, aria-describedby);
    SubmitEvent (FormEvent deprecated in @types/react 19.3); Escape cancels; focus first
    invalid; noValidate.
  components/SelectionBar – optional onMarkExited/onDelete; inner SelectionActions
    (unmounts at 0) holds isConfirmingDelete.
  EmployeeRow/EmployeeTable – optional onEdit -> Edit button + sr-only Actions header.
  EmployeeDirectoryView – props state, asOf, onRetry?, mutations? (absent = read-only);
    editing: EditorMode | null; editorMode derived (closes if edited employee deleted);
    editor keyed by employee id; DirectoryContent clears selection after bulk actions.
  EmployeeDirectoryPage – owns employees (useState(EMPLOYEES)) + notice (role=status);
    implements mutations immutably; ids via crypto.randomUUID() in handler.
  EmployeeCard – "Not provided" for empty phone. dev/SnapshotLab (+ test).
NEXT PHASE HOOKS: Phase 06 – Rules of Hooks, useEffect as synchronisation, useRef,
  useReducer (move employee mutations into a reducer), custom hooks (useDebouncedValue,
  useLocalStorage, teaching useFetch with a JSON mock API -> real loading/error states).
```
