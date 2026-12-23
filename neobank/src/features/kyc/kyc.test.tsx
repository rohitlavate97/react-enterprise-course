import { screen, waitFor, within } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { db } from '@/mocks/data';
import { renderApp } from '@/test/renderApp';

const PDF_HEAD = [0x25, 0x50, 0x44, 0x46, 0x2d, 0x31, 0x2e, 0x34];

async function openPage() {
  const result = renderApp('/documents');
  await screen.findByRole('heading', { level: 1, name: 'Verify your identity' });
  return result;
}

describe('KYC upload', () => {
  it('rejects a file that only pretends to be a PDF, with a linked message', async () => {
    const { user } = await openPage();
    const input = screen.getByLabelText(/Choose a file/);
    await user.upload(
      input,
      new File([new Uint8Array([0x4d, 0x5a, 0, 0])], 'invoice.pdf', { type: 'application/pdf' }),
    );
    expect(await screen.findByText(/whatever its name says/)).toBeInTheDocument();
    expect(input).toHaveAttribute('aria-invalid', 'true');
    expect(input).toHaveAccessibleDescription(/Choose a PDF, JPEG or PNG/);
  });

  it('explains a file that is too large, in the locale’s units', async () => {
    const { user } = await openPage();
    await user.upload(
      screen.getByLabelText(/Choose a file/),
      new File([new Uint8Array(PDF_HEAD), new Uint8Array(6_100_000)], 'scan.pdf'),
    );
    expect(
      await screen.findByText('This file is 6.1 MB. Choose a file of 5 MB or less.'),
    ).toBeInTheDocument();
  });

  it('uploads a valid document, lists it and records the activity', async () => {
    const { user } = await openPage();
    await user.selectOptions(
      screen.getByRole('combobox', { name: 'Document type' }),
      'PROOF_OF_IDENTITY',
    );
    await user.upload(
      screen.getByLabelText(/Choose a file/),
      new File([new Uint8Array(PDF_HEAD), new Uint8Array(1200)], 'passport.pdf'),
    );
    expect(await screen.findByText('passport.pdf · 1.2 kB')).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Upload' }));
    const list = await screen.findByRole('region', { name: 'Uploaded documents' });
    expect(within(list).getByText('In review')).toBeInTheDocument();
    expect(db.kycDocuments[0]).toMatchObject({
      documentType: 'PROOF_OF_IDENTITY',
      fileName: 'passport.pdf',
    });
    expect(db.audit[0]?.action).toBe('DOCUMENT_UPLOADED');
    await waitFor(() => {
      expect(screen.getByLabelText(/Choose a file/)).toHaveValue('');
    });
  });

  it('asks for a file before uploading', async () => {
    const { user } = await openPage();
    await user.click(screen.getByRole('button', { name: 'Upload' }));
    expect(await screen.findByText('Choose a file')).toBeInTheDocument();
    expect(screen.getByLabelText(/Choose a file/)).toHaveFocus();
  });
});
