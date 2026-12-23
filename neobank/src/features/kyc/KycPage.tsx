import { useId, useRef, useState, type DragEvent } from 'react';
import { useTranslation } from 'react-i18next';
import { uploadKycDocument, type DocumentType, type KycDocument } from '@/api/files';
import { MAX_UPLOAD_BYTES, validateFile, type FileProblem } from '@/features/kyc/validateFile';
import { useFormatters } from '@/shared/i18n/LocaleContext';
import { notify } from '@/shared/notifications/notificationStore';
import { Badge } from '@/shared/ui/Badge';
import { Button } from '@/shared/ui/Button';
import { Card } from '@/shared/ui/Card';
import { cn } from '@/shared/ui/cn';
import { SelectField } from '@/shared/ui/Field';
import { UploadIcon } from '@/shared/ui/icons';
import { PageHeading } from '@/shared/ui/PageHeading';

type Upload =
  | { state: 'idle' }
  /** percent is null until the first progress event: show an indeterminate bar. */
  | { state: 'uploading'; percent: number | null; controller: AbortController }
  | { state: 'failed'; message: string };

export function KycPage() {
  const { t } = useTranslation();
  const format = useFormatters();
  const inputId = useId();
  const errorId = useId();
  const inputRef = useRef<HTMLInputElement>(null);
  const [documentType, setDocumentType] = useState<DocumentType>('PROOF_OF_ADDRESS');
  const [file, setFile] = useState<File | null>(null);
  const [problem, setProblem] = useState<FileProblem | { code: 'required' } | null>(null);
  const [dragging, setDragging] = useState(false);
  const [upload, setUpload] = useState<Upload>({ state: 'idle' });
  const [announcement, setAnnouncement] = useState('');
  const [documents, setDocuments] = useState<KycDocument[]>([]);

  async function choose(next: File | undefined) {
    setUpload({ state: 'idle' });
    if (!next) return;
    setFile(next);
    const result = await validateFile(next);
    setProblem(result.ok ? null : result.problem);
  }

  function onDrop(event: DragEvent<HTMLLabelElement>) {
    event.preventDefault();
    setDragging(false);
    void choose(event.dataTransfer.files[0]);
  }

  async function start() {
    if (!file) {
      setProblem({ code: 'required' });
      inputRef.current?.focus();
      return;
    }
    if (problem) {
      inputRef.current?.focus();
      return;
    }
    const controller = new AbortController();
    setUpload({ state: 'uploading', percent: null, controller });
    setAnnouncement(t('kyc.uploading', { name: file.name }));
    try {
      const document = await uploadKycDocument(documentType, file, {
        signal: controller.signal,
        onProgress: ({ loaded, total }) => {
          setUpload({
            state: 'uploading',
            percent: Math.round((loaded / total) * 100),
            controller,
          });
        },
      });
      setDocuments((current) => [document, ...current]);
      setUpload({ state: 'idle' });
      setFile(null);
      if (inputRef.current) inputRef.current.value = '';
      setAnnouncement(t('kyc.doneBody', { name: document.fileName }));
      notify({
        title: t('kyc.done'),
        body: t('kyc.doneBody', { name: document.fileName }),
        tone: 'success',
      });
    } catch (error) {
      if (error instanceof DOMException && error.name === 'AbortError') {
        setUpload({ state: 'idle' });
        setAnnouncement(t('kyc.cancelled'));
        return;
      }
      setUpload({
        state: 'failed',
        message: t('kyc.errors.server', { message: error instanceof Error ? error.message : '' }),
      });
    }
  }

  const errorText =
    problem === null
      ? undefined
      : problem.code === 'tooLarge'
        ? t('kyc.errors.tooLarge', { size: format.fileSize(problem.size) })
        : t(`kyc.errors.${problem.code}`);
  const uploading = upload.state === 'uploading';

  return (
    <div className="flex max-w-2xl flex-col gap-6">
      <PageHeading title={t('kyc.title')} />
      <p className="text-fg-muted">{t('kyc.intro')}</p>
      <Card className="flex flex-col gap-5 p-5">
        <SelectField
          label={t('kyc.type')}
          value={documentType}
          disabled={uploading}
          onChange={(event) => {
            setDocumentType(
              event.target.value === 'PROOF_OF_IDENTITY' ? 'PROOF_OF_IDENTITY' : 'PROOF_OF_ADDRESS',
            );
          }}
        >
          <option value="PROOF_OF_ADDRESS">{t('kyc.typeAddress')}</option>
          <option value="PROOF_OF_IDENTITY">{t('kyc.typeIdentity')}</option>
        </SelectField>

        <div className="flex flex-col gap-1">
          <span className="text-sm font-medium">{t('kyc.file')}</span>
          {/* The real control is the file input inside the label: keyboard and
              screen readers use it as usual. Dragging and dropping onto the
              label is an extra, for pointer users. */}
          <label
            htmlFor={inputId}
            onDragOver={(event) => {
              event.preventDefault();
              setDragging(true);
            }}
            onDragLeave={() => {
              setDragging(false);
            }}
            onDrop={onDrop}
            className={cn(
              'flex cursor-pointer flex-col items-center gap-2 rounded-lg border-2 border-dashed p-6 text-center text-sm',
              'focus-within:outline-2 focus-within:outline-offset-2 focus-within:outline-focus',
              dragging ? 'border-accent bg-accent-soft' : 'border-line-strong',
              errorText && 'border-negative',
            )}
          >
            <UploadIcon className="size-6 text-fg-muted" />
            <span className="font-medium text-accent">{t('kyc.choose')}</span>
            <span className="text-xs text-fg-muted">
              PDF, JPEG, PNG · {format.fileSize(MAX_UPLOAD_BYTES)}
            </span>
            <input
              ref={inputRef}
              id={inputId}
              type="file"
              // A hint for the file picker only: users can still choose anything,
              // which is why the bytes are checked.
              accept="application/pdf,image/jpeg,image/png,.pdf,.jpg,.jpeg,.png"
              disabled={uploading}
              aria-invalid={errorText ? true : undefined}
              aria-describedby={errorText ? errorId : undefined}
              onChange={(event) => void choose(event.target.files?.[0])}
              className="sr-only"
            />
          </label>
          {file && (
            <p className="text-sm text-fg-muted">
              {t('kyc.selected', { name: file.name, size: format.fileSize(file.size) })}
            </p>
          )}
          {errorText && (
            <p id={errorId} className="text-sm font-medium text-negative">
              {errorText}
            </p>
          )}
        </div>

        {upload.state === 'uploading' && file && (
          <div className="flex flex-col gap-1">
            <label htmlFor={`${inputId}-progress`} className="text-sm">
              {t('kyc.uploading', { name: file.name })}
            </label>
            {/* Without a value, <progress> is indeterminate: honest until the
                browser reports how much has been sent. */}
            {upload.percent === null ? (
              <progress
                id={`${inputId}-progress`}
                max={100}
                className="h-2 w-full overflow-hidden rounded-full accent-(--nb-accent)"
              />
            ) : (
              <>
                <progress
                  id={`${inputId}-progress`}
                  max={100}
                  value={upload.percent}
                  aria-valuetext={t('kyc.progress', {
                    percent: format.percent(String(upload.percent)),
                  })}
                  className="h-2 w-full overflow-hidden rounded-full accent-(--nb-accent)"
                />
                <span className="text-xs text-fg-muted">
                  {t('kyc.progress', { percent: format.percent(String(upload.percent)) })}
                </span>
              </>
            )}
          </div>
        )}
        {upload.state === 'failed' && (
          <p role="alert" className="rounded-lg bg-negative-soft p-3 text-sm text-negative">
            {upload.message}
          </p>
        )}

        <div className="flex gap-2">
          {uploading ? (
            <Button
              variant="secondary"
              onClick={() => {
                upload.controller.abort();
              }}
            >
              {t('kyc.cancel')}
            </Button>
          ) : (
            <Button onClick={() => void start()}>
              <UploadIcon className="size-4" />
              {t('kyc.upload')}
            </Button>
          )}
        </div>
        {/* Announces start, finish and cancel, not every percent. */}
        <p role="status" className="sr-only">
          {announcement}
        </p>
      </Card>

      {documents.length > 0 && (
        <section aria-labelledby={`${inputId}-docs`} className="flex flex-col gap-2">
          <h2 id={`${inputId}-docs`} className="text-lg font-semibold">
            {t('kyc.uploaded')}
          </h2>
          <ul className="flex flex-col gap-2">
            {documents.map((document) => (
              <li key={document.id}>
                <Card className="flex items-center justify-between gap-3 p-3 text-sm">
                  <span>
                    {document.fileName} · {format.fileSize(document.sizeBytes)}
                  </span>
                  <Badge tone="warning">{t('kyc.inReview')}</Badge>
                </Card>
              </li>
            ))}
          </ul>
        </section>
      )}
    </div>
  );
}
