import type { Meta, StoryObj } from '@storybook/react-vite';
import { useState } from 'react';
import { expect, waitFor, within } from 'storybook/test';
import { Button } from '@/shared/ui/Button';
import { Dialog } from '@/shared/ui/Dialog';
import { TextField } from '@/shared/ui/Field';

function DialogDemo() {
  const [open, setOpen] = useState(false);
  return (
    <>
      <Button
        onClick={() => {
          setOpen(true);
        }}
      >
        Open dialog
      </Button>
      <Dialog
        open={open}
        onClose={() => {
          setOpen(false);
        }}
        title="New transfer"
        description="Send money to a saved payee."
        closeLabel="Close"
      >
        <TextField label="Amount (INR)" />
      </Dialog>
    </>
  );
}

const meta = { title: 'Design system/Dialog', component: DialogDemo } satisfies Meta<
  typeof DialogDemo
>;

export default meta;
type Story = StoryObj<typeof meta>;

/**
 * Real browser: top layer, inert page, focus returned to the opener.
 * Closes with the button, not Escape: play functions dispatch synthetic
 * (untrusted) key events, and browsers fire a dialog's native `cancel` only
 * for trusted input. Escape is checked with Playwright's real keyboard.
 */
export const OpenAndClose: Story = {
  play: async ({ canvas, canvasElement, userEvent }) => {
    const opener = canvas.getByRole('button', { name: 'Open dialog' });
    await userEvent.click(opener);
    // The dialog is in the top layer, but still inside the story's DOM.
    const dialog = within(canvasElement).getByRole('dialog', { name: 'New transfer' });
    await expect(dialog).toHaveAccessibleDescription('Send money to a saved payee.');
    await userEvent.click(within(dialog).getByRole('button', { name: 'Close' }));
    await waitFor(() => expect(opener).toHaveFocus());
  },
};
