import { act } from '@testing-library/react';
import { describe, it, expect, beforeEach } from 'vitest';
import { useSessionStore } from '../store/sessionStore';

describe('setTimelineWindow strategy 2', () => {
  beforeEach(() => {
    act(() => {
      useSessionStore.getState().reset();
    });
  });

  it('keeps anchors whose UTC timestamps fall within the new window', () => {
    act(() => {
      useSessionStore.getState().setTimelineWindow('09:00:00', '09:10:00');
    });
    act(() => {
      useSessionStore.getState().setAnchors(() => [
        {
          id: 'a1',
          timestampUtc: '09:02:00',
          relativeSecond: 120,
          title: '',
          note: '',
          experienceScore: 60,
        },
        {
          id: 'a2',
          timestampUtc: '09:08:00',
          relativeSecond: 480,
          title: '',
          note: '',
          experienceScore: 70,
        },
      ]);
    });
    act(() => {
      useSessionStore.getState().setTimelineWindow('09:01:00', '09:09:00');
    });
    const { anchors } = useSessionStore.getState();
    expect(anchors).toHaveLength(2);
    expect(anchors.map((a) => a.id).sort()).toEqual(['a1', 'a2']);
  });

  it('removes anchors whose UTC timestamps fall outside the new window', () => {
    act(() => {
      useSessionStore.getState().setTimelineWindow('09:00:00', '09:10:00');
    });
    act(() => {
      useSessionStore.getState().setAnchors(() => [
        {
          id: 'a1',
          timestampUtc: '09:00:00',
          relativeSecond: 0,
          title: '',
          note: '',
          experienceScore: 60,
        },
        {
          id: 'a2',
          timestampUtc: '09:05:00',
          relativeSecond: 300,
          title: '',
          note: '',
          experienceScore: 70,
        },
        {
          id: 'a3',
          timestampUtc: '09:09:00',
          relativeSecond: 540,
          title: '',
          note: '',
          experienceScore: 80,
        },
      ]);
    });
    act(() => {
      useSessionStore.getState().setTimelineWindow('09:01:00', '09:08:00');
    });
    const { anchors } = useSessionStore.getState();
    expect(anchors).toHaveLength(1);
    expect(anchors[0].id).toBe('a2');
  });

  it('recalculates relativeSecond relative to the new start time', () => {
    act(() => {
      useSessionStore.getState().setTimelineWindow('09:00:00', '09:10:00');
    });
    act(() => {
      useSessionStore
        .getState()
        .setAnchors(() => [
          {
            id: 'a1',
            timestampUtc: '09:05:00',
            relativeSecond: 300,
            title: '',
            note: '',
            experienceScore: 70,
          },
        ]);
    });
    act(() => {
      useSessionStore.getState().setTimelineWindow('09:02:00', '09:10:00');
    });
    const { anchors } = useSessionStore.getState();
    expect(anchors[0].relativeSecond).toBe(180); // 09:05:00 - 09:02:00 = 180s
  });

  it('silently updates when no anchors are affected', () => {
    act(() => {
      useSessionStore.getState().setTimelineWindow('09:00:00', '09:10:00');
    });
    act(() => {
      useSessionStore
        .getState()
        .setAnchors(() => [
          {
            id: 'a1',
            timestampUtc: '09:05:00',
            relativeSecond: 300,
            title: '',
            note: '',
            experienceScore: 70,
          },
        ]);
    });
    act(() => {
      useSessionStore.getState().setTimelineWindow('09:00:00', '09:15:00');
    });
    const { anchors } = useSessionStore.getState();
    expect(anchors).toHaveLength(1);
    expect(anchors[0].id).toBe('a1');
  });
});

describe('setExportMode', () => {
  beforeEach(() => {
    act(() => {
      useSessionStore.getState().reset();
    });
  });

  it('sets exportMode via setExportMode', () => {
    act(() => {
      useSessionStore.getState().setExportMode('relative');
    });
    expect(useSessionStore.getState().exportMode).toBe('relative');
    act(() => {
      useSessionStore.getState().setExportMode('utc');
    });
    expect(useSessionStore.getState().exportMode).toBe('utc');
  });
});
