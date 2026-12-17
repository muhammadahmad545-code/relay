import { create } from 'zustand';
import RelayTransfer from '../../modules/relay-transfer';
import type { TransferEvent } from '../../modules/relay-transfer';
import * as Clipboard from 'expo-clipboard';
import { NO_TOTALS, addHistory, clearHistory, forgetFile, historyTotals, listHistory } from './history';
import { autoCopySetting } from './settings';
import type { HistoryEntry, HistoryTotals } from './history';

const WEEK = 7 * 86_400_000;

export interface LiveTransfer extends TransferEvent {
  startedAt: number;
  updatedAt: number;
}

export interface ReceivedText {
  id: string;
  text: string;
  at: number;
}

interface RelayState {
  transfers: Record<string, LiveTransfer>;
  texts: ReceivedText[];
  peers: string[];
  history: HistoryEntry[];
  totals: HistoryTotals;
  historyError: string | null;
  loadHistory: () => Promise<void>;
  wipeHistory: () => Promise<void>;
  forgetFile: (id: string) => Promise<void>;
  resetSession: () => void;
}

export const useRelay = create<RelayState>((set) => ({
  transfers: {},
  texts: [],
  peers: [],
  history: [],
  totals: NO_TOTALS,
  historyError: null,
  loadHistory: async () => {
    try {
      const [history, totals] = await Promise.all([listHistory(), historyTotals(Date.now() - WEEK)]);
      set({ history, totals, historyError: null });
    } catch {
      set({ historyError: 'History could not be loaded.' });
    }
  },
  forgetFile: async (id) => {
    await forgetFile(id);
    await useRelay.getState().loadHistory();
  },
  wipeHistory: async () => {
    await clearHistory();
    set({ history: [], totals: NO_TOTALS });
  },
  resetSession: () => set({ transfers: {}, texts: [], peers: [] }),
}));

let subscribed = false;
let textCounter = 0;

/** Wire native events into the store once for the lifetime of the app. */
export function subscribeToRelayEvents(): void {
  if (subscribed) return;
  subscribed = true;

  RelayTransfer.addListener('onTransfer', (event) => {
    const now = Date.now();
    useRelay.setState((state) => {
      const previous = state.transfers[event.id];
      return {
        transfers: { ...state.transfers, [event.id]: { ...event, startedAt: previous?.startedAt ?? now, updatedAt: now } },
      };
    });
    if (event.status !== 'active') {
      const entry: HistoryEntry = {
        id: event.id,
        direction: event.direction,
        name: event.name,
        size: event.size,
        status: event.status,
        error: event.error,
        savedUri: event.savedUri,
        createdAt: now,
      };
      addHistory(entry)
        .then(() => useRelay.getState().loadHistory())
        .catch(() => useRelay.setState({ historyError: 'This transfer could not be saved to history.' }));
    }
  });

  RelayTransfer.addListener('onText', (event) => {
    if (autoCopySetting.get()) Clipboard.setStringAsync(event.text).catch(() => {});
    useRelay.setState((state) => ({
      texts: [{ id: `text-${++textCounter}`, text: event.text, at: Date.now() }, ...state.texts].slice(0, 50),
    }));
  });

  RelayTransfer.addListener('onPeer', (event) => {
    useRelay.setState((state) => (state.peers.includes(event.address) ? state : { peers: [...state.peers, event.address] }));
  });
}
