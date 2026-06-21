import React, { createContext, useContext, useState, useCallback, useEffect, ReactNode } from 'react';
import Taro from '@tarojs/taro';
import { QueueTicket, Artisan, ScheduleSlot, StandbyEntry, SealDraft, HistoryRecord } from '@/types';
import { mockQueue, mockCallingTicket } from '@/data/queue';
import { mockArtisans } from '@/data/artisans';
import { mockScheduleSlots } from '@/data/schedule';
import { mockStandbyEntries, mockSealDrafts } from '@/data/standby';
import { generateId, generateTicketNumber } from '@/utils';

const STORAGE_KEY = 'seal_app_state_v1';
const MAX_MISS_COUNT = 3;
const TIMEOUT_MINUTES = 15;

interface PersistedState {
  queueTickets: QueueTicket[];
  callingTicket: QueueTicket | null;
  scheduleSlots: ScheduleSlot[];
  standbyEntries: StandbyEntry[];
  sealDrafts: SealDraft[];
  historyRecords: HistoryRecord[];
  currentTicket: QueueTicket | null;
  initializedAt: string;
}

interface AppContextType {
  queueTickets: QueueTicket[];
  callingTicket: QueueTicket | null;
  artisans: Artisan[];
  scheduleSlots: ScheduleSlot[];
  standbyEntries: StandbyEntry[];
  sealDrafts: SealDraft[];
  historyRecords: HistoryRecord[];
  currentTicket: QueueTicket | null;
  takeTicket: (data: { customerName: string; customerPhone: string; sealContent?: string; sealType?: string }) => QueueTicket;
  confirmArrival: (ticketId: string) => void;
  markMissed: (ticketId: string) => QueueTicket | null;
  callNext: () => QueueTicket | null;
  bookSlot: (slotId: string, data: { customerName: string; customerPhone: string; sealContent?: string }) => boolean;
  releaseExpiredSlots: () => string[];
  addStandby: (data: Omit<StandbyEntry, 'id' | 'status' | 'position' | 'createdAt'>) => StandbyEntry;
  confirmStandby: (entryId: string) => void;
  confirmSealDraft: (draftId: string, feedback?: string) => void;
  rejectSealDraft: (draftId: string, feedback?: string) => void;
  resetToMock: () => void;
}

const AppContext = createContext<AppContextType | undefined>(undefined);

const loadPersistedState = (): Partial<PersistedState> | null => {
  try {
    const raw = Taro.getStorageSync(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as PersistedState;
      return parsed;
    }
  } catch (e) {
    console.warn('Failed to load persisted state:', e);
  }
  return null;
};

const savePersistedState = (state: Omit<PersistedState, 'initializedAt'>) => {
  try {
    const toSave: PersistedState = {
      ...state,
      initializedAt: new Date().toISOString()
    };
    Taro.setStorageSync(STORAGE_KEY, JSON.stringify(toSave));
  } catch (e) {
    console.warn('Failed to persist state:', e);
  }
};

const addHistory = (
  records: HistoryRecord[],
  type: HistoryRecord['type'],
  title: string,
  detail?: string
): HistoryRecord[] => {
  const newRecord: HistoryRecord = {
    id: generateId(),
    type,
    title,
    detail,
    createdAt: new Date().toISOString()
  };
  return [newRecord, ...records].slice(0, 100);
};

export const AppProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const persisted = loadPersistedState();

  const [queueTickets, setQueueTickets] = useState<QueueTicket[]>(
    persisted?.queueTickets || mockQueue
  );
  const [callingTicket, setCallingTicket] = useState<QueueTicket | null>(
    persisted?.callingTicket ?? mockCallingTicket
  );
  const [artisans] = useState<Artisan[]>(mockArtisans);
  const [scheduleSlots, setScheduleSlots] = useState<ScheduleSlot[]>(
    persisted?.scheduleSlots || mockScheduleSlots
  );
  const [standbyEntries, setStandbyEntries] = useState<StandbyEntry[]>(
    persisted?.standbyEntries || mockStandbyEntries
  );
  const [sealDrafts, setSealDrafts] = useState<SealDraft[]>(
    persisted?.sealDrafts || mockSealDrafts
  );
  const [historyRecords, setHistoryRecords] = useState<HistoryRecord[]>(
    persisted?.historyRecords || []
  );
  const [currentTicket, setCurrentTicket] = useState<QueueTicket | null>(
    persisted?.currentTicket ?? null
  );

  useEffect(() => {
    savePersistedState({
      queueTickets,
      callingTicket,
      scheduleSlots,
      standbyEntries,
      sealDrafts,
      historyRecords,
      currentTicket
    });
  }, [queueTickets, callingTicket, scheduleSlots, standbyEntries, sealDrafts, historyRecords, currentTicket]);

  const resetToMock = useCallback(() => {
    setQueueTickets(mockQueue);
    setCallingTicket(mockCallingTicket);
    setScheduleSlots(mockScheduleSlots);
    setStandbyEntries(mockStandbyEntries);
    setSealDrafts(mockSealDrafts);
    setHistoryRecords([]);
    setCurrentTicket(null);
    try {
      Taro.removeStorageSync(STORAGE_KEY);
    } catch (e) {}
  }, []);

  const takeTicket = useCallback((data): QueueTicket => {
    const newTicket: QueueTicket = {
      id: generateId(),
      number: generateTicketNumber('regular'),
      type: 'regular',
      status: 'waiting',
      customerName: data.customerName,
      customerPhone: data.customerPhone,
      estimatedWait: queueTickets.filter(t => t.status === 'waiting').length * 15,
      missCount: 0,
      createdAt: new Date().toISOString(),
      sealContent: data.sealContent,
      sealType: data.sealType
    };
    setQueueTickets(prev => [...prev, newTicket]);
    setCurrentTicket(newTicket);
    setHistoryRecords(prev =>
      addHistory(prev, 'queue', '取号成功', `号码 ${newTicket.number} · ${data.customerName}`)
    );
    return newTicket;
  }, [queueTickets]);

  const confirmArrival = useCallback((ticketId: string) => {
    const servedAt = new Date().toISOString();
    setQueueTickets(prev =>
      prev.map(t =>
        t.id === ticketId
          ? { ...t, status: 'served' as const, servedAt }
          : t
      )
    );
    setCallingTicket(prev => {
      if (prev?.id === ticketId) {
        return null;
      }
      return prev;
    });
    setHistoryRecords(prev => {
      const ticket = queueTickets.find(t => t.id === ticketId) || callingTicket;
      return addHistory(
        prev,
        'service',
        '确认到达·开始服务',
        ticket ? `${ticket.number} · ${ticket.customerName}` : undefined
      );
    });
  }, [queueTickets, callingTicket]);

  const markMissed = useCallback((ticketId: string): QueueTicket | null => {
    let result: QueueTicket | null = null;
    setQueueTickets(prev => {
      const ticket = prev.find(t => t.id === ticketId);
      if (!ticket) return prev;

      const newMissCount = ticket.missCount + 1;

      if (newMissCount >= MAX_MISS_COUNT) {
        result = {
          ...ticket,
          status: 'cancelled',
          missCount: newMissCount
        };
        setHistoryRecords(h =>
          addHistory(h, 'missed', `过号作废 ${MAX_MISS_COUNT}次`, `${ticket.number} · 连续过号${MAX_MISS_COUNT}次已作废`)
        );
        return prev.map(t =>
          t.id === ticketId ? result! : t
        );
      }

      const waitingCount = prev.filter(t => t.status === 'waiting').length;
      result = {
        ...ticket,
        status: 'waiting',
        missCount: newMissCount,
        estimatedWait: waitingCount * 15
      };
      const filtered = prev.filter(t => t.id !== ticketId);
      setHistoryRecords(h =>
        addHistory(h, 'missed', `过号重排 第${newMissCount}次`, `${ticket.number} → 移至队尾`)
      );
      return [...filtered, result];
    });
    setCallingTicket(prev => {
      if (prev?.id === ticketId) {
        return null;
      }
      return prev;
    });
    return result;
  }, []);

  const callNext = useCallback((): QueueTicket | null => {
    let nextTicket: QueueTicket | null = null;
    let calledNumber = '';

    setQueueTickets(prev => {
      if (callingTicket && callingTicket.status !== 'served') {
        return prev;
      }
      const sorted = [...prev]
        .filter(t => t.status === 'waiting')
        .sort((a, b) => {
          const aHasMiss = a.missCount > 0 ? 1 : 0;
          const bHasMiss = b.missCount > 0 ? 1 : 0;
          if (aHasMiss !== bHasMiss) return aHasMiss - bHasMiss;
          return new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime();
        });

      if (sorted.length === 0) return prev;

      nextTicket = sorted[0];
      calledNumber = nextTicket.number;

      return prev.map(t =>
        t.id === nextTicket!.id
          ? { ...t, status: 'calling' as const, calledAt: new Date().toISOString() }
          : t
      );
    });

    if (nextTicket) {
      setCallingTicket({
        ...nextTicket,
        status: 'calling',
        calledAt: new Date().toISOString()
      });
      setHistoryRecords(h =>
        addHistory(h, 'calling', '叫号中', `请 ${calledNumber} · ${nextTicket!.customerName} 到窗口`)
      );
    }
    return nextTicket;
  }, [callingTicket]);

  const bookSlot = useCallback((slotId: string, data): boolean => {
    let success = false;
    let slotInfo = '';
    setScheduleSlots(prev =>
      prev.map(slot => {
        if (slot.id === slotId && slot.status === 'available') {
          success = true;
          const now = new Date();
          const expires = new Date(now.getTime() + TIMEOUT_MINUTES * 60 * 1000);
          slotInfo = `${slot.date} ${slot.timeSlot}`;
          return {
            ...slot,
            status: 'pending' as const,
            customerName: data.customerName,
            customerPhone: data.customerPhone,
            bookedAt: now.toISOString(),
            expiresAt: expires.toISOString(),
            sealContent: data.sealContent
          };
        }
        return slot;
      })
    );
    if (success) {
      setHistoryRecords(h =>
        addHistory(h, 'schedule', '预约成功', `${slotInfo} · ${data.customerName}`)
      );
    }
    return success;
  }, []);

  const releaseExpiredSlots = useCallback((): string[] => {
    const now = new Date();
    const releasedSlots: string[] = [];
    const toNotifyMap: Map<string, StandbyEntry> = new Map();

    setScheduleSlots(prevSlots => {
      const newSlots = prevSlots.map(slot => {
        if (slot.status === 'pending' && slot.expiresAt && new Date(slot.expiresAt) < now) {
          releasedSlots.push(slot.id);

          const nextStandby = standbyEntries.find(
            e => e.artisanId === slot.artisanId && e.status === 'waiting'
          );
          if (nextStandby) {
            toNotifyMap.set(nextStandby.id, nextStandby);
          }

          return {
            ...slot,
            status: 'available' as const,
            customerName: undefined,
            customerPhone: undefined,
            bookedAt: undefined,
            expiresAt: undefined,
            sealContent: undefined
          };
        }
        return slot;
      });
      return newSlots;
    });

    if (toNotifyMap.size > 0) {
      setStandbyEntries(prev =>
        prev.map(e =>
          toNotifyMap.has(e.id)
            ? { ...e, status: 'notified' as const, notifiedAt: now.toISOString() }
            : e
        )
      );
      setHistoryRecords(h => {
        let updated = h;
        toNotifyMap.forEach(entry => {
          updated = addHistory(
            updated,
            'standby',
            '候补补位通知',
            `${entry.customerName} · 请在10分钟内确认补位`
          );
        });
        return updated;
      });
    }

    if (releasedSlots.length > 0) {
      setHistoryRecords(h =>
        addHistory(h, 'schedule', `释放超时预约 ${releasedSlots.length}个`, `超过${TIMEOUT_MINUTES}分钟未确认已自动释放`)
      );
    }

    return releasedSlots;
  }, [standbyEntries]);

  const addStandby = useCallback((data): StandbyEntry => {
    let position = 1;
    setStandbyEntries(prev => {
      position = prev.filter(e => e.artisanId === data.artisanId && e.status !== 'cancelled').length + 1;
      const newEntry: StandbyEntry = {
        ...data,
        id: generateId(),
        status: 'waiting',
        position,
        createdAt: new Date().toISOString()
      };
      setHistoryRecords(h =>
        addHistory(h, 'standby', '候补登记成功', `第${position}位 · ${data.customerName}`)
      );
      return [...prev, newEntry];
    });
    return {
      ...data,
      id: '',
      status: 'waiting',
      position,
      createdAt: new Date().toISOString()
    };
  }, []);

  const confirmStandby = useCallback((entryId: string) => {
    let confirmedInfo = '';
    setStandbyEntries(prev => {
      const entry = prev.find(e => e.id === entryId);
      if (entry) {
        confirmedInfo = `${entry.customerName} · 补位成功`;
      }
      return prev.map(e =>
        e.id === entryId ? { ...e, status: 'confirmed' as const, confirmedAt: new Date().toISOString() } : e
      );
    });
    if (confirmedInfo) {
      setHistoryRecords(h => addHistory(h, 'standby', '候补确认补位', confirmedInfo));
    }
  }, []);

  const confirmSealDraft = useCallback((draftId: string, feedback?: string) => {
    let draftInfo = '';
    setSealDrafts(prev =>
      prev.map(d => {
        if (d.id === draftId) {
          draftInfo = `${d.customerName} · 印文已确认`;
          return { ...d, status: 'confirmed' as const, confirmedAt: new Date().toISOString(), feedback };
        }
        return d;
      })
    );
    if (draftInfo) {
      setHistoryRecords(h => addHistory(h, 'draft', '样稿确认通过', draftInfo));
    }
  }, []);

  const rejectSealDraft = useCallback((draftId: string, feedback?: string) => {
    let draftInfo = '';
    setSealDrafts(prev =>
      prev.map(d => {
        if (d.id === draftId) {
          draftInfo = `${d.customerName} · 样稿退回`;
          return { ...d, status: 'rejected' as const, feedback };
        }
        return d;
      })
    );
    if (draftInfo) {
      setHistoryRecords(h => addHistory(h, 'draft', '样稿退回修改', `${draftInfo}${feedback ? ` · ${feedback}` : ''}`));
    }
  }, []);

  return (
    <AppContext.Provider
      value={{
        queueTickets,
        callingTicket,
        artisans,
        scheduleSlots,
        standbyEntries,
        sealDrafts,
        historyRecords,
        currentTicket,
        takeTicket,
        confirmArrival,
        markMissed,
        callNext,
        bookSlot,
        releaseExpiredSlots,
        addStandby,
        confirmStandby,
        confirmSealDraft,
        rejectSealDraft,
        resetToMock
      }}
    >
      {children}
    </AppContext.Provider>
  );
};

export const useApp = (): AppContextType => {
  const context = useContext(AppContext);
  if (!context) {
    throw new Error('useApp must be used within AppProvider');
  }
  return context;
};
