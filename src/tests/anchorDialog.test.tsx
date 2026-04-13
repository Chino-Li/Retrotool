import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, it, expect, vi } from 'vitest';
import { AnchorDialog } from '../components/curve/AnchorDialog';

const baseProps = {
  mode: 'create' as const,
  anchorId: 'test-id',
  initialTimestampUtc: '09:05:00',
  initialScore: 72,
  initialTitle: '',
  initialNote: '',
  startSeconds: 32400, // 09:00:00
  durationSeconds: 600,
  existingAnchors: [],
  onSave: vi.fn(),
  onCancel: vi.fn(),
};

describe('AnchorDialog', () => {
  it('pre-fills timestamp and score from props', () => {
    render(<AnchorDialog {...baseProps} />);
    expect(screen.getByDisplayValue('09:05:00')).toBeInTheDocument();
    expect(screen.getByDisplayValue('72')).toBeInTheDocument();
  });

  it('calls onCancel when Cancel is clicked', async () => {
    const onCancel = vi.fn();
    render(<AnchorDialog {...baseProps} onCancel={onCancel} />);
    await userEvent.click(screen.getByRole('button', { name: /cancel/i }));
    expect(onCancel).toHaveBeenCalledOnce();
  });

  it('calls onSave with correct Anchor data when saved', async () => {
    const onSave = vi.fn();
    render(<AnchorDialog {...baseProps} onSave={onSave} initialTitle="" />);
    await userEvent.type(screen.getByLabelText(/title/i), 'Friction point');
    await userEvent.click(screen.getByRole('button', { name: /save/i }));
    expect(onSave).toHaveBeenCalledWith(
      expect.objectContaining({
        id: 'test-id',
        timestampUtc: '09:05:00',
        experienceScore: 72,
        title: 'Friction point',
      })
    );
  });

  it('shows validation error when timestamp is empty', async () => {
    render(<AnchorDialog {...baseProps} initialTimestampUtc="" />);
    await userEvent.click(screen.getByRole('button', { name: /save/i }));
    expect(screen.getByText(/timestamp is required/i)).toBeInTheDocument();
  });

  it('shows validation error for out-of-window timestamp', async () => {
    render(<AnchorDialog {...baseProps} initialTimestampUtc="09:15:00" />);
    await userEvent.click(screen.getByRole('button', { name: /save/i }));
    expect(screen.getByText(/outside the session window/i)).toBeInTheDocument();
  });

  it('shows Delete button in edit mode', () => {
    render(<AnchorDialog {...baseProps} mode="edit" initialTitle="existing" onDelete={vi.fn()} />);
    expect(screen.getByRole('button', { name: /delete/i })).toBeInTheDocument();
  });

  it('does not show Delete button in create mode', () => {
    render(<AnchorDialog {...baseProps} mode="create" />);
    expect(screen.queryByRole('button', { name: /delete/i })).not.toBeInTheDocument();
  });

  it('calls onDelete when Delete is clicked in edit mode', async () => {
    const onDelete = vi.fn();
    render(<AnchorDialog {...baseProps} mode="edit" initialTitle="existing" onDelete={onDelete} />);
    await userEvent.click(screen.getByRole('button', { name: /delete/i }));
    expect(onDelete).toHaveBeenCalledOnce();
  });

  it('renders as an inline card without a full-screen backdrop or fixed positioning', () => {
    const { container } = render(<AnchorDialog {...baseProps} />);
    const outer = container.firstChild as HTMLElement;
    // Must not use full-screen overlay classes
    expect(outer.className).not.toContain('inset-0');
    expect(outer.className).not.toContain('fixed');
    // Card should have the rounded/shadow styling
    expect(outer.className).toContain('rounded-2xl');
  });
});
