import { useEffect, useId, useRef, type ReactNode } from 'react';
import { Button, type ButtonProps } from '@/shared/components/Button';
import { ModalContext, useModalContext } from '@/shared/ui/modal/ModalContext';

type ModalSize = 'sm' | 'md' | 'lg';

const SIZE_CLASSES: Record<ModalSize, string> = {
  sm: 'max-w-sm',
  md: 'max-w-lg',
  lg: 'max-w-2xl',
};

interface ModalProps {
  /** Controlled: the parent decides when the modal is open. */
  open: boolean;
  /** Called with `false` on Escape, backdrop click or a Modal.Close button. */
  onOpenChange: (open: boolean) => void;
  size?: ModalSize;
  children: ReactNode;
}

/**
 * A modal dialog built on the native <dialog> element. showModal() gives us,
 * from the browser: the top layer (no z-index battles), an inert page behind
 * (focus and screen readers stay inside), Escape handling, and focus returned
 * to the opener on close.
 */
export function ModalRoot({ open, onOpenChange, size = 'md', children }: ModalProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const titleId = useId();

  // Synchronise the `open` prop with the browser's dialog state: an external
  // system, so an effect is the right tool (Phase 06).
  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (open && !dialog.open) dialog.showModal();
    if (!open && dialog.open) dialog.close();
  }, [open]);

  function close() {
    onOpenChange(false);
  }

  return (
    <ModalContext value={{ titleId, close }}>
      <dialog
        ref={dialogRef}
        aria-labelledby={titleId}
        // Escape fires `cancel`. Prevent the browser from closing the dialog
        // itself, so `open` stays the single source of truth.
        onCancel={(event) => {
          event.preventDefault();
          close();
        }}
        // A click whose target is the <dialog> itself landed on the backdrop:
        // the content sits in an inner element that fills the dialog.
        onClick={(event) => {
          if (event.target === event.currentTarget) close();
        }}
        className={`m-auto w-[calc(100%-2rem)] ${SIZE_CLASSES[size]} rounded-xl bg-white p-0 text-slate-900 shadow-xl dark:bg-slate-900 dark:text-slate-100`}
      >
        {/* Render the content only while open: closed modals cost nothing. */}
        {open && <div className="flex flex-col gap-4 p-6">{children}</div>}
      </dialog>
    </ModalContext>
  );
}

export function ModalTitle({ children }: { children: ReactNode }) {
  const { titleId } = useModalContext('Title');
  return (
    <h2 id={titleId} className="text-lg font-semibold">
      {children}
    </h2>
  );
}

export function ModalDescription({ children }: { children: ReactNode }) {
  useModalContext('Description');
  return <p className="text-sm text-slate-600 dark:text-slate-300">{children}</p>;
}

export function ModalBody({ children }: { children: ReactNode }) {
  useModalContext('Body');
  return <div className="text-sm">{children}</div>;
}

export function ModalFooter({ children }: { children: ReactNode }) {
  useModalContext('Footer');
  return <div className="mt-2 flex justify-end gap-2">{children}</div>;
}

/** A button that closes the modal. Accepts every Button prop. */
export function ModalClose({ children = 'Cancel', onClick, ...props }: ButtonProps) {
  const { close } = useModalContext('Close');
  return (
    <Button
      variant="secondary"
      {...props}
      onClick={(event) => {
        onClick?.(event);
        close();
      }}
    >
      {children}
    </Button>
  );
}
