import React, { createContext, useContext, useState, useCallback, useEffect, useMemo, ReactNode } from 'react';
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
  callingTicketId: string | null;
  scheduleSlots: ScheduleSlot[];
  standbyEntries: StandbyEntry[];
  sealDrafts: SealDraft[];
  historyRecords: HistoryRecord[];
  currentTicketId: string | null;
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
  waitingTickets: QueueTicket[];
  servedCount: number;
  cancelledCount: number;
  takeTicket: (data: { customerName: string; customerPhone: string; sealContent?: string; sealType?: string }) => QueueTicket;
  confirmArrival: (ticketId: string) => boolean;
  markMissed: (ticketId: string) => QueueTicket | null;
  callNext: () => QueueTicket | null;
  bookSlot: (slotId: string, data: { customerName: string; customerPhone: string; sealContent?: string }) => boolean;
  releaseExpiredSlots: () => string[];
  addStandby: (data: Omit<StandbyEntry, 'id' | 'status' | 'position' | 'createdAt'>) => StandbyEntry;
  confirmStandby: (entryId: string) => boolean;
  confirmSealDraft: (draftId: string, feedback?: string) => boolean;
  rejectSealDraft: (draftId: string, feedback?: string) => boolean;
  resetToMock: () => void;
}

const AppContext = createContext<AppContextType | undefined>(undefined);

const loadPersistedState = (): Partial<PersistedState> | null => {
  try {
    const raw = Taro.getStorageSync(STORAGE_KEY);
    if (raw) {
      return JSON.parse(raw) as PersistedState;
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

const findTicketById = (tickets: QueueTicket[], id: string | null): QueueTicket | null => {
  if (!id) return null;
  return tickets.find(t => t.id === id) || null;
};

export const AppProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const persisted = loadPersistedState();

  const initialCallingId = persisted?.callingTicketId ?? mockCallingTicket?.id ?? null;
  const initialTickets = persisted?.queueTickets || mockQueue;
  const initialCurrentId = persisted?.currentTicketId ?? null;

  const [queueTickets, setQueueTickets] = useState<QueueTicket[]>(initialTickets);
  const [callingTicketId, setCallingTicketId] = useState<string | null>(initialCallingId);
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
  const [currentTicketId, setCurrentTicketId] = useState<string | null>(initialCurrentId);

  const callingTicket = useMemo(
    () => findTicketById(queueTickets, callingTicketId),
    [queueTickets, callingTicketId]
  );

  const currentTicket = useMemo(
    () => findTicketById(queueTickets, currentTicketId),
    [queueTickets, currentTicketId]
  );

  const waitingTickets = useMemo(
    () => queueTickets.filter(t => t.status === 'waiting'),
    [queueTickets]
  );

  const servedCount = useMemo(
    () => queueTickets.filter(t => t.status === 'served').length,
    [queueTickets]
  );

  const cancelledCount = useMemo(
    () => queueTickets.filter(t => t.status === 'cancelled').length,
    [queueTickets]
  );

  useEffect(() => {
    savePersistedState({
      queueTickets,
      callingTicketId,
      scheduleSlots,
      standbyEntries,
      sealDrafts,
      historyRecords,
      currentTicketId
    });
  }, [queueTickets, callingTicketId, scheduleSlots, standbyEntries, sealDrafts, historyRecords, currentTicketId]);

  const addHistoryRecord = useCallback((
    type: HistoryRecord['type'],
    title: string,
    detail?: string
  ) => {
    setHistoryRecords(prev => {
      const newRecord: HistoryRecord = {
        id: generateId(),
        type,
        title,
        detail,
        createdAt: new Date().toISOString()
      };
      return [newRecord, ...prev].slice(0, 100);
    });
  }, []);

  const resetToMock = useCallback(() => {
    setQueueTickets(mockQueue);
    setCallingTicketId(mockCallingTicket?.id ?? null);
    setScheduleSlots(mockScheduleSlots);
    setStandbyEntries(mockStandbyEntries);
    setSealDrafts(mockSealDrafts);
    setHistoryRecords([]);
    setCurrentTicketId(null);
    try {
      Taro.removeStorageSync(STORAGE_KEY);
    } catch (e) {}
  }, []);

  const takeTicket = useCallback((data): QueueTicket => {
    const now = new Date().toISOString();
    let newTicket: QueueTicket;

    setQueueTickets(prev => {
      const waitingCount = prev.filter(t => t.status === 'waiting').length;
      newTicket = {
        id: generateId(),
        number: generateTicketNumber('regular'),
        type: 'regular',
        status: 'waiting',
        customerName: data.customerName,
        customerPhone: data.customerPhone,
        estimatedWait: waitingCount * 15,
        missCount: 0,
        createdAt: now,
        sealContent: data.sealContent,
        sealType: data.sealType
      };
      return [...prev, newTicket];
    });

    setCurrentTicketId(newTicket!.id);
    addHistoryRecord('queue', '取号成功', `号码 ${newTicket!.number} · ${data.customerName}`);
    return newTicket!;
  }, [addHistoryRecord]);

  const confirmArrival = useCallback((ticketId: string): boolean => {
    const now = new Date().toISOString();
    let success = false;
    let ticketInfo = '';

    setQueueTickets(prev =>
      prev.map(t => {
        if (t.id === ticketId) {
          success = true;
          ticketInfo = `${t.number} · ${t.customerName}`;
          return { ...t, status: 'served' as const, servedAt: now };
        }
        return t;
      })
    );

    if (success) {
      setCallingTicketId(prev => (prev === ticketId ? null : prev));
      addHistoryRecord('service', '确认到达·开始服务', ticketInfo);
    }
    return success;
  }, [addHistoryRecord]);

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
        addHistoryRecord(
          'missed',
          `过号作废·第${newMissCount}次`,
          `${ticket.number} · 连续过号${MAX_MISS_COUNT}次已作废`
        );
        return prev.map(t => (t.id === ticketId ? result! : t));
      }

      const waitingCount = prev.filter(t => t.status === 'waiting').length;
      result = {
        ...ticket,
        status: 'waiting',
        missCount: newMissCount,
        estimatedWait: waitingCount * 15
      };

      addHistoryRecord(
        'missed',
        `过号重排·第${newMissCount}次`,
        `${ticket.number} → 移至队尾，还剩${MAX_MISS_COUNT - newMissCount}次机会`
      );

      const filtered = prev.filter(t => t.id !== ticketId);
      return [...filtered, result];
    });

    setCallingTicketId(prev => (prev === ticketId ? null : prev));
    return result;
  }, [addHistoryRecord]);

  const callNext = useCallback((): QueueTicket | null => {
    if (callingTicketId && callingTicket?.status !== 'served') {
      return null;
    }

    let nextTicket: QueueTicket | null = null;

    setQueueTickets(prev => {
      const sorted = [...prev]
        .filter(t => t.status === 'waiting')
        .sort((a, b) => {
          const aHasMiss = a.missCount > 0 ? 1 : 0;
          const bHasMiss = b.missCount > 0 ? 1 : 0;
          if (aHasMiss !== bHasMiss) return aHasMiss - bHasMiss;
          return new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime();
        });

      if (sorted.length === 0) return prev;

      nextTicket = {
        ...sorted[0],
        status: 'calling',
        calledAt: new Date().toISOString()
      };

      addHistoryRecord(
        'calling',
        '叫号中',
        `请 ${nextTicket.number} · ${nextTicket.customerName} 到窗口`
      );

      return prev.map(t => (t.id === nextTicket!.id ? nextTicket! : t));
    });

    if (nextTicket) {
      setCallingTicketId(nextTicket.id);
      Taro.vibrateShort && Taro.vibrateShort({ type: 'medium' });
    }
    return nextTicket;
  }, [callingTicketId, callingTicket, addHistoryRecord]);

  const bookSlot = useCallback((slotId: string, data): boolean => {
    let success = false;
    let slotInfo = '';

    setScheduleSlots(prev =>
      prev.map(slot => {
        if (slot.id === slotId && slot.status === 'available') {
          success = true;
          const now = new Date();
          const expires = new Date(now.getTime() + TIMEOUT_MINUTES * 60 * 1000);
          slotInfo = `${slot.date} ${slot.startTime}-${slot.endTime}`;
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
      addHistoryRecord('schedule', '预约成功', `${slotInfo} · ${data.customerName} · 请15分钟内到店确认`);
    }
    return success;
  }, [addHistoryRecord]);

  const releaseExpiredSlots = useCallback((): string[] => {
    const now = new Date();
    const releasedSlots: string[] = [];
    const toNotifyMap: Map<string, StandbyEntry> = new Map();
    const notifyMessages: Array<{ name: string; artisanName: string }> = [];

    setScheduleSlots(prevSlots => {
      return prevSlots.map(slot => {
        if (slot.status === 'pending' && slot.expiresAt && new Date(slot.expiresAt) < now) {
          releasedSlots.push(slot.id);

          const nextStandby = standbyEntries.find(
            e => e.artisanId === slot.artisanId && e.status === 'waiting'
          );
          if (nextStandby) {
            toNotifyMap.set(nextStandby.id, nextStandby);
            const artisan = artisans.find(a => a.id === slot.artisanId);
            notifyMessages.push({
              name: nextStandby.customerName,
              artisanName: artisan?.name || '篆刻师'
            });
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
    });

    if (toNotifyMap.size > 0) {
      setStandbyEntries(prev =>
        prev.map(e =>
          toNotifyMap.has(e.id)
            ? { ...e, status: 'notified' as const, notifiedAt: now.toISOString() }
            : e
        )
      );

      notifyMessages.forEach(msg => {
        addHistoryRecord(
          'standby',
          '候补补位通知',
          `${msg.name} · ${msg.artisanName}档期已释放，请在10分钟内确认补位`
        );
      });
    }

    if (releasedSlots.length > 0) {
      addHistoryRecord(
        'schedule',
        `自动释放${releasedSlots.length}个超时档期`,
        `超过${TIMEOUT_MINUTES}分钟未确认，已自动释放并通知候补客户`
      );
    }

    return releasedSlots;
  }, [standbyEntries, artisans, addHistoryRecord]);

  const addStandby = useCallback((data): StandbyEntry => {
    let position = 1;
    let newEntry: StandbyEntry;

    setStandbyEntries(prev => {
      position = prev.filter(e => e.artisanId === data.artisanId && e.status !== 'cancelled').length + 1;
      newEntry = {
        ...data,
        id: generateId(),
        status: 'waiting',
        position,
        createdAt: new Date().toISOString()
      };
      return [...prev, newEntry];
    });

    addHistoryRecord('standby', '候补登记成功', `第${position}位 · ${data.customerName} · ${data.artisanName}`);
    return newEntry!;
  }, [addHistoryRecord]);

  const confirmStandby = useCallback((entryId: string): boolean => {
    let success = false;
    let entryInfo = '';

    setStandbyEntries(prev =>
      prev.map(e => {
        if (e.id === entryId && e.status === 'notified') {
          success = true;
          entryInfo = `${e.customerName} · ${e.artisanName} 补位成功`;
          return { ...e, status: 'confirmed' as const, confirmedAt: new Date().toISOString() };
        }
        return e;
      })
    );

    if (success) {
      addHistoryRecord('standby', '候补确认补位', entryInfo);
    }
    return success;
  }, [addHistoryRecord]);

  const confirmSealDraft = useCallback((draftId: string, feedback?: string): boolean => {
    let success = false;
    let draftInfo = '';

    setSealDrafts(prev =>
      prev.map(d => {
        if (d.id === draftId && d.status === 'pending') {
          success = true;
          draftInfo = `${d.customerName} · 印文「${d.content}」已确认`;
          return { ...d, status: 'confirmed' as const, confirmedAt: new Date().toISOString(), feedback };
        }
        return d;
      })
    );

    if (success) {
      addHistoryRecord('draft', '样稿确认通过', draftInfo);
    }
    return success;
  }, [addHistoryRecord]);

  const rejectSealDraft = useCallback((draftId: string, feedback?: string): boolean => {
    let success = false;
    let draftInfo = '';

    setSealDrafts(prev =>
      prev.map(d => {
        if (d.id === draftId && d.status === 'pending') {
          success = true;
          draftInfo = `${d.customerName} · 印文「${d.content}」`;
          return { ...d, status: 'rejected' as const, feedback };
        }
        return d;
      })
    );

    if (success) {
      addHistoryRecord('draft', '样稿退回修改', `${draftInfo}${feedback ? ` · ${feedback}` : ''}`);
    }
    return success;
  }, [addHistoryRecord]);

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
        waitingTickets,
        servedCount,
        cancelledCount,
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
