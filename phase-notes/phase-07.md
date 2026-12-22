# Phase 07 – Forms and Validation: handoff

```text
COURSE: React Scratch-to-Enterprise (master prompt v2). Learner: Rohit.
STATUS: Phase 07 delivered. PEOPLEDESK COMPLETE. Next: Phase 08 – Composition and
  Reusable Component Architecture (OpsConsole shell, compound components, Storybook 11).

REPO: react-enterprise-course/ (tags phase-01..07-end). peopledesk v0.7.0. 169 tests, 30 files.
DEPENDENCIES ADDED: react-hook-form 7.94.0, zod 4.6.7, @hookform/resolvers 7.0.24.
  Bundle 78 kB → 117 kB gzipped.
NEW IN PHASE 07:
  model/employeeSchema.ts – DEPARTMENTS/EMPLOYMENT_TYPES/EMPLOYEE_STATUSES tuples;
    employeeSchema (API, satisfies z.ZodType<Employee>, EMP-\d{4}, z.iso.date);
    employeeListSchema; employeeDraftSchema (trim, lower-case e-mail, PHONE_PATTERN,
    requiredText); EmployeeDraftInput/EmployeeDraft; DraftRules {today, takenEmails};
    checkDraftRules (duplicate e-mail, ≤180 days ahead, ON_LEAVE only after joining);
    createEmployeeDraftSchema(rules). parseEmployees delegates (same messages).
  draft.ts: no validation/normalising (schema does it); createEmployee/applyDraft copy.
  EmployeeEditor: RHF + zodResolver, mode onSubmit/reValidate onChange, FormProvider,
    takenEmails prop. Phase 05 editor tests unchanged and passing.
  EmployeeFormFields: shared fields via useFormContext + useFormState.
  onboarding/: onboardingSchema (extend: contractEndDate dependent, emergencyContacts
    1–3, offerLetter z.file optional + required in superRefine, transform → null end
    date; toEmployeeDraft), DocumentsStep (useFieldArray, Controller file input),
    OnboardingWizard (4 steps, trigger per step, focusOnMount heading key, late errors →
    firstStepWithError, Next/Submit buttons keyed).
  invites/: invites.ts (schema, simulated sendInvite 800 ms, InviteRejectedError),
    InvitePanel (useActionState, useOptimistic, startTransition after await, values
    echoed as defaultValue). shared/forms: FormField, fieldA11y, INPUT_CLASS, SubmitButton.
  View: "Onboard new hire" + "Add employee"; derived takenEmails. App renders InvitePanel.
  Test data: factory employeeCode now 'EMP-9999'. test/onboarding.ts helpers.
FINDINGS: Zod 4 runs refinements after failed checks, skips after type errors.
  Real-browser-only bug: button reused as submit after a microtask re-render → keys.
  RHF watch() → "Compilation Skipped: Use of incompatible library" warning.
NEXT: Phase 08 – new app opsconsole/ (Vite, same stack); AppShell, Modal (replaces
  window.confirm), Tabs, Dropdown compound components; theme provider; Storybook 11.
```
