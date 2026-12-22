import type { Meta, StoryObj } from '@storybook/react-vite';
import { useState } from 'react';
import { expect, waitFor, within } from 'storybook/test';
import { Button } from '@/shared/components/Button';
import { Modal } from '@/shared/ui/modal';

/** Modal is controlled, so each story owns its `open` state. */
function ModalDemo({ size }: { size?: 'sm' | 'md' | 'lg' }) {
  const [open, setOpen] = useState(false);
  return (
    <>
      <Button
        onClick={() => {
          setOpen(true);
        }}
      >
        Rotate API key
      </Button>
      <Modal open={open} onOpenChange={setOpen} size={size}>
        <Modal.Title>Rotate the production API key?</Modal.Title>
        <Modal.Description>
          Services using the current key stop working until they are updated with the new one.
        </Modal.Description>
        <Modal.Footer>
          <Modal.Close />
          <Modal.Close variant="danger">Rotate key</Modal.Close>
        </Modal.Footer>
      </Modal>
    </>
  );
}

const meta = {
  title: 'Overlays/Modal',
  component: ModalDemo,
  parameters: {
    docs: {
      description: {
        component:
          'A compound modal on the native `<dialog>` element: `<Modal open onOpenChange>` with `Modal.Title`, `Modal.Description`, `Modal.Body`, `Modal.Footer` and `Modal.Close`.',
      },
    },
  },
} satisfies Meta<typeof ModalDemo>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  play: async ({ canvas, userEvent }) => {
    const opener = canvas.getByRole('button', { name: 'Rotate API key' });
    await userEvent.click(opener);
    // The dialog is in the top layer; query the whole document, not the canvas.
    const dialog = await waitFor(() =>
      within(document.body).getByRole('dialog', { name: 'Rotate the production API key?' }),
    );
    await expect(dialog).toBeVisible();
    await userEvent.keyboard('{Escape}');
    await waitFor(() => expect(opener).toHaveFocus());
  },
};

export const Small: Story = { args: { size: 'sm' } };
