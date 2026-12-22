import { Button } from '@/shared/components/Button';
import { Modal } from '@/shared/ui/modal';

interface ConfirmDialogProps {
  open: boolean;
  title: string;
  description: string;
  confirmLabel: string;
  tone?: 'default' | 'danger';
  onConfirm: () => void;
  onCancel: () => void;
}

/**
 * A specialised component built by composing the general Modal. Most screens
 * only need "are you sure?", so they get a five-prop API; screens with unusual
 * layouts can still use Modal's parts directly.
 */
export function ConfirmDialog({
  open,
  title,
  description,
  confirmLabel,
  tone = 'default',
  onConfirm,
  onCancel,
}: ConfirmDialogProps) {
  return (
    <Modal
      open={open}
      size="sm"
      onOpenChange={(next) => {
        if (!next) onCancel();
      }}
    >
      <Modal.Title>{title}</Modal.Title>
      <Modal.Description>{description}</Modal.Description>
      <Modal.Footer>
        <Modal.Close />
        <Button variant={tone === 'danger' ? 'danger' : 'primary'} onClick={onConfirm}>
          {confirmLabel}
        </Button>
      </Modal.Footer>
    </Modal>
  );
}
