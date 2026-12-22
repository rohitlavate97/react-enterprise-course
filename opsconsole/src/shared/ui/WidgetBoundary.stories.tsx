import type { Meta, StoryObj } from '@storybook/react-vite';
import { use } from 'react';
import { expect, userEvent, within } from 'storybook/test';
import { ApiError } from '@/api/errors';
import { WidgetBoundary } from '@/shared/ui/WidgetBoundary';

// A promise that never settles: the child suspends for as long as the story is open.
const forever = new Promise<never>(() => undefined);
function Suspends(): never {
  return use(forever);
}

// Rendering must be pure: React may render a component more than once (Strict
// Mode, or a retry after an error). So the story flips this flag from outside
// rendering; a counter incremented during render would "succeed" on React's retry.
let serviceDown = true;
function AuditWidget() {
  if (serviceDown) {
    throw new ApiError('http', 'The audit service is down.', {
      status: 503,
      traceId: 'demo-trace-01',
    });
  }
  return <p>Recent activity loaded after retrying.</p>;
}

const meta = {
  title: 'Feedback/WidgetBoundary',
  component: WidgetBoundary,
  args: { title: 'Recent activity', children: null },
  decorators: [
    (Story) => (
      <div className="max-w-xl">
        <Story />
      </div>
    ),
  ],
} satisfies Meta<typeof WidgetBoundary>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Loading: Story = {
  args: { children: <Suspends /> },
  play: async ({ canvasElement }) => {
    await expect(within(canvasElement).getByRole('status')).toHaveTextContent(
      'Loading Recent activity…',
    );
  },
};

export const FailedThenRetried: Story = {
  args: { children: <AuditWidget /> },
  beforeEach: () => {
    serviceDown = true;
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByRole('alert')).toHaveTextContent(
      'Recent activity could not be loaded.The audit service is down. (reference demo-trace-01)',
    );
    serviceDown = false; // the service recovers
    await userEvent.click(canvas.getByRole('button', { name: 'Try again' }));
    await expect(canvas.getByText('Recent activity loaded after retrying.')).toBeInTheDocument();
  },
};
