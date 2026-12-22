import { screen, within } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { renderApp } from '@/test/renderApp';

describe('invite users wizard', () => {
  it('walks through the steps, validating each, and sends the invitations', async () => {
    const { user } = await renderApp('/users', { as: 'admin' });
    await user.click(await screen.findByRole('link', { name: 'Invite users' }));
    await screen.findByRole('heading', { level: 1, name: 'Invite users' });
    expect(screen.getByText('1. People')).toHaveAttribute('aria-current', 'step');

    await user.click(screen.getByRole('button', { name: 'Next' }));
    expect(screen.getByRole('textbox', { name: 'E-mail for person 1' })).toBeInvalid();
    expect(screen.getByText('Enter a valid e-mail address.')).toBeInTheDocument();

    await user.type(
      screen.getByRole('textbox', { name: 'E-mail for person 1' }),
      'kabir.rao@opsconsole.dev',
    );
    await user.type(screen.getByRole('textbox', { name: 'Full name for person 1' }), 'Kabir Rao');
    await user.click(screen.getByRole('button', { name: 'Add another person' }));
    await user.type(
      screen.getByRole('textbox', { name: 'E-mail for person 2' }),
      'meera.iyer@opsconsole.dev',
    );
    await user.type(screen.getByRole('textbox', { name: 'Full name for person 2' }), 'Meera Iyer');
    await user.click(screen.getByRole('button', { name: 'Next' }));

    expect(screen.getByRole('heading', { level: 2, name: 'Role and message' })).toHaveFocus();
    await user.click(screen.getByRole('button', { name: 'Next' }));
    expect(screen.getByText('Choose a role.')).toBeInTheDocument();
    await user.click(screen.getByRole('radio', { name: 'Operator' }));
    await user.click(screen.getByRole('button', { name: 'Next' }));

    expect(screen.getByText('Kabir Rao <kabir.rao@opsconsole.dev>')).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Send invitations' }));
    expect(
      await screen.findByRole('heading', { level: 2, name: 'Invited 2 people.' }),
    ).toBeInTheDocument();

    await user.click(screen.getByRole('link', { name: 'Back to users' }));
    await user.type(await screen.findByRole('searchbox', { name: 'Search' }), 'kabir');
    expect(await screen.findByRole('link', { name: 'Kabir Rao' })).toBeInTheDocument();
  });

  it('shows the server’s objection next to the right person', async () => {
    const { user } = await renderApp('/users/invite', { as: 'admin' });
    await user.type(
      await screen.findByRole('textbox', { name: 'E-mail for person 1' }),
      'sneha.patil@opsconsole.dev',
    );
    await user.type(screen.getByRole('textbox', { name: 'Full name for person 1' }), 'Sneha Patil');
    await user.click(screen.getByRole('button', { name: 'Next' }));
    await user.click(screen.getByRole('radio', { name: 'Viewer' }));
    await user.click(screen.getByRole('button', { name: 'Next' }));
    await user.click(screen.getByRole('button', { name: 'Send invitations' }));

    expect(await screen.findByRole('alert')).toHaveTextContent('1 field(s) are invalid.');
    expect(screen.getByText('1. People')).toHaveAttribute('aria-current', 'step');
    expect(
      screen.getByRole('textbox', { name: 'E-mail for person 1' }),
    ).toHaveAccessibleDescription('Already has an account.');
  });

  it('keeps the draft while the user visits another page, until discarded', async () => {
    const { user } = await renderApp('/users/invite', { as: 'admin' });
    await user.type(await screen.findByRole('textbox', { name: 'E-mail for person 1' }), 'kabir@');
    const nav = screen.getByRole('navigation', { name: 'Main' });
    await user.click(within(nav).getByRole('link', { name: 'Roles' }));
    await screen.findByRole('heading', { level: 1, name: 'Roles' });
    await user.click(within(nav).getByRole('link', { name: 'Users' }));
    await user.click(await screen.findByRole('link', { name: 'Invite users' }));

    expect(await screen.findByRole('textbox', { name: 'E-mail for person 1' })).toHaveValue(
      'kabir@',
    );
    await user.click(screen.getByRole('button', { name: 'Discard draft' }));
    expect(screen.getByRole('textbox', { name: 'E-mail for person 1' })).toHaveValue('');
  });

  it('is not offered to, and refuses, viewers', async () => {
    await renderApp('/users', { as: 'viewer' });
    await screen.findByRole('heading', { level: 1, name: 'Users' });
    expect(screen.queryByRole('link', { name: 'Invite users' })).not.toBeInTheDocument();
  });

  it('answers 403 when a viewer opens the URL directly', async () => {
    await renderApp('/users/invite', { as: 'viewer' });
    expect(
      await screen.findByRole('heading', { name: 'You do not have access to this page' }),
    ).toBeInTheDocument();
  });
});
