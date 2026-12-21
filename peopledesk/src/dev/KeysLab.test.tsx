import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it } from 'vitest';
import { KeysLab } from '@/dev/KeysLab';

/** Proves the behaviour the lab demonstrates, so the course's claim is tested. */
describe('KeysLab', () => {
  async function typeNoteThenSort(sectionName: string) {
    const user = userEvent.setup();
    render(<KeysLab />);
    const section = screen.getByRole('region', { name: sectionName });

    // Rahul is first before sorting; give him a note.
    await user.type(
      within(section).getByRole('textbox', { name: 'Note for Rahul Deshpande' }),
      'On leave',
    );
    await user.click(screen.getByRole('button', { name: 'Sort by name' }));
    return section;
  }

  it('with index keys, the note stays in row 1 and ends up next to the wrong person', async () => {
    const section = await typeNoteThenSort('Index keys');
    // After sorting, row 1 is Asha. Her input kept the DOM node that Rahul had.
    expect(within(section).getByRole('textbox', { name: 'Note for Asha Kulkarni' })).toHaveValue(
      'On leave',
    );
    expect(within(section).getByRole('textbox', { name: 'Note for Rahul Deshpande' })).toHaveValue(
      '',
    );
  });

  it('with id keys, the note moves with Rahul', async () => {
    const section = await typeNoteThenSort('Id keys');
    expect(within(section).getByRole('textbox', { name: 'Note for Rahul Deshpande' })).toHaveValue(
      'On leave',
    );
    expect(within(section).getByRole('textbox', { name: 'Note for Asha Kulkarni' })).toHaveValue(
      '',
    );
  });
});
