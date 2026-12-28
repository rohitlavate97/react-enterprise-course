import { errorText } from './errorText';

export function ErrorMessage({ error }: { error: unknown }) {
  return (
    <p role="alert" className="rounded-lg bg-red-50 p-3 text-sm text-red-800">
      {errorText(error)}
    </p>
  );
}
