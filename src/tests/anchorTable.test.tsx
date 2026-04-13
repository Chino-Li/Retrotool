import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, it, expect, vi } from 'vitest';
import { AnchorTable } from '../components/curve/AnchorTable';
import type { Anchor } from '../types/session';

function makeAnchor(
  id: string,
  relativeSecond: number,
  score: number,
  title = '',
  note = ''
): Anchor {
  return { id, timestampUtc: '00:05:00', relativeSecond, experienceScore: score, title, note };
}

describe('AnchorTable', () => {
  it('returns null when anchor list is empty', () => {
    const { container } = render(<AnchorTable anchors={[]} onSelectAnchor={vi.fn()} />);
    expect(container.firstChild).toBeNull();
  });

  it('renders one data row per anchor', () => {
    const anchors = [makeAnchor('a', 60, 80), makeAnchor('b', 120, 50)];
    render(<AnchorTable anchors={anchors} onSelectAnchor={vi.fn()} />);
    const rows = screen.getAllByRole('row');
    expect(rows).toHaveLength(3); // 1 header + 2 data rows
  });

  it('sorts rows by relativeSecond ascending', () => {
    const anchors = [
      makeAnchor('b', 120, 50, 'Second'),
      makeAnchor('a', 60, 80, 'First'),
    ];
    render(<AnchorTable anchors={anchors} onSelectAnchor={vi.fn()} />);
    const rows = screen.getAllByRole('row');
    expect(rows[1]).toHaveTextContent('First');
    expect(rows[2]).toHaveTextContent('Second');
  });

  it('calls onSelectAnchor with anchor id when a row is clicked', async () => {
    const onSelect = vi.fn();
    render(<AnchorTable anchors={[makeAnchor('x', 60, 75, 'Test')]} onSelectAnchor={onSelect} />);
    const dataRow = screen.getAllByRole('row')[1];
    await userEvent.click(dataRow);
    expect(onSelect).toHaveBeenCalledWith('x');
  });

  it('shows emerald badge for score >= 70', () => {
    render(<AnchorTable anchors={[makeAnchor('h', 60, 80)]} onSelectAnchor={vi.fn()} />);
    expect(screen.getByText('80')).toHaveClass('bg-emerald-100');
  });

  it('shows amber badge for score 40-69', () => {
    render(<AnchorTable anchors={[makeAnchor('m', 60, 55)]} onSelectAnchor={vi.fn()} />);
    expect(screen.getByText('55')).toHaveClass('bg-amber-100');
  });

  it('shows rose badge for score < 40', () => {
    render(<AnchorTable anchors={[makeAnchor('l', 60, 25)]} onSelectAnchor={vi.fn()} />);
    expect(screen.getByText('25')).toHaveClass('bg-rose-100');
  });

  it('displays em-dash for empty title and note', () => {
    render(<AnchorTable anchors={[makeAnchor('e', 60, 50)]} onSelectAnchor={vi.fn()} />);
    const dashes = screen.getAllByText('—');
    expect(dashes).toHaveLength(2);
  });
});
