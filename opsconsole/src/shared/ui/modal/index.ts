import {
  ModalBody,
  ModalClose,
  ModalDescription,
  ModalFooter,
  ModalRoot,
  ModalTitle,
} from '@/shared/ui/modal/Modal';

/**
 * Compound component: <Modal> owns the state; the parts read it from context,
 * so callers arrange title, body and buttons however they need.
 *
 * Assembled here, in a .ts file with no components of its own, because React
 * Fast Refresh only works when a component file exports nothing but
 * components; Object.assign(...) would hide them from it.
 */
export const Modal = Object.assign(ModalRoot, {
  Title: ModalTitle,
  Description: ModalDescription,
  Body: ModalBody,
  Footer: ModalFooter,
  Close: ModalClose,
});
