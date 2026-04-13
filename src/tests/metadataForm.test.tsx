import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { act } from '@testing-library/react';
import { describe, it, expect, beforeEach } from 'vitest';
import { MetadataFields } from '../components/sidebar/MetadataFields';
import { useSessionStore } from '../store/sessionStore';

describe('MetadataFields', () => {
  beforeEach(() => {
    act(() => { useSessionStore.getState().reset(); });
  });

  it('renders placeholder dashes for empty fields', () => {
    render(<MetadataFields />);
    expect(screen.getAllByText('—').length).toBeGreaterThanOrEqual(2);
  });

  it('shows an input on click and auto-saves on blur', async () => {
    render(<MetadataFields />);
    const participantButton = screen.getAllByRole('button')[1]; // participantId field
    await userEvent.click(participantButton);
    const input = screen.getByRole('textbox');
    await userEvent.type(input, 'P-042');
    await userEvent.tab(); // triggers blur
    expect(useSessionStore.getState().metadata.participantId).toBe('P-042');
  });
});
