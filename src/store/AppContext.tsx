import React, { createContext, useContext, useState, useCallback, ReactNode } from 'react';
import { QueueTicket, Artisan, ScheduleSlot, StandbyEntry, SealDraft, HistoryRecord } from '@/types';
import { mockQueue, mockCallingTicket } from '@/data/queue';
import { mockArtisans } from '@/data/artisans';
import { mockScheduleSlots } from '@/data/schedule';
import { mockStandbyEntries, mockSealDrafts } from '@/data/standby';
import { generateId, generateTicketNumber } from '@/utils';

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
  markMissed: (ticketId: string) => void;
  bookSlot: (slotId: string, data: { customerName: string; customerPhone: string; sealContent?: string }) => boolean;
  releaseExpiredSlots: () => void;
  addStandby: (data: Omit<StandbyEntry, 'id' | 'status' | 'position' | 'createdAt'>) => StandbyEntry;
  confirmStandby: (entryId: string) => void;
  confirmSealDraft: (draftId: string, feedback?: string) => void;
  rejectSealDraft: (draftId: string, feedback?: string) => void;
}

const AppContext = createContext<AppContextType | undefined>(undefined);

export const AppProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [queueTickets, setQueueTickets] = useState<QueueTicket[]>(mockQueue);
  const [callingTicket, setCallingTicket] = useState<QueueTicket | null>(mockCallingTicket);
  const [artisans] = useState<Artisan[]>(mockArtisans);
  const [scheduleSlots, setScheduleSlots] = useState<ScheduleSlot[]>(mockScheduleSlots);
  const [standbyEntries, setStandbyEntries] = useState<StandbyEntry[]>(mockStandbyEntries);
  const [sealDrafts, setSealDrafts] = useState<SealDraft[]>(mockSealDrafts);
  const [historyRecords, setHistoryRecords] = useState<HistoryRecord[]>([]);
  const [currentTicket, setCurrentTicket] = useState<QueueTicket | null>(null);

  const takeTicket = useCallback((data) => {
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
    return newTicket;
  }, [queueTickets]);

  const confirmArrival = useCallback((ticketId: string) => {
    setQueueTickets(prev =>
      prev.map(t =>
        t.id === ticketId
          ? { ...t, status: 'served' as const, servedAt: new Date().toISOString() }
          : t
      )
    );
    if (callingTicket?.id === ticketId) {
      setCallingTicket(null);
    }
  }, [callingTicket]);

  const markMissed = useCallback((ticketId: string) => {
    setQueueTickets(prev => {
      const ticket = prev.find(t => t.id === ticketId);
      if (!ticket) return prev;
      const newMissCount = ticket.missCount + 1;
      if (newMissCount >= 3) {
        return prev.map(t =>
          t.id === ticketId ? { ...t, status: 'cancelled' as const, missCount: newMissCount } : t
        );
      }
      const updated: QueueTicket = {
        ...ticket,
        status: 'waiting' as const,
        missCount: newMissCount,
        estimatedWait: prev.filter(t => t.status === 'waiting').length * 15
      };
      const filtered = prev.filter(t => t.id !== ticketId);
      return [...filtered, updated];
    });
  }, []);

  const bookSlot = useCallback((slotId: string, data) => {
    let success = false;
    setScheduleSlots(prev =>
      prev.map(slot => {
        if (slot.id === slotId && slot.status === 'available') {
          success = true;
          const now = new Date();
          const expires = new Date(now.getTime() + 15 * 60 * 1000);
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
    return success;
  }, []);

  const releaseExpiredSlots = useCallback(() => {
    const now = new Date();
    setScheduleSlots(prev =>
      prev.map(slot => {
        if (slot.status === 'pending' && slot.expiresAt && new Date(slot.expiresAt) < now) {
          const nextStandby = standbyEntries.find(
            e => e.artisanId === slot.artisanId && e.status === 'waiting'
          );
          if (nextStandby) {
            setStandbyEntries(entries =>
              entries.map(e =>
                e.id === nextStandby.id
                  ? { ...e, status: 'notified' as const, notifiedAt: now.toISOString() }
                  : e
              )
            );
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
      })
    );
  }, [standbyEntries]);

  const addStandby = useCallback((data) => {
    const position = standbyEntries.filter(e => e.artisanId === data.artisanId && e.status !== 'cancelled').length + 1;
    const newEntry: StandbyEntry = {
      ...data,
      id: generateId(),
      status: 'waiting',
      position,
      createdAt: new Date().toISOString()
    };
    setStandbyEntries(prev => [...prev, newEntry]);
    return newEntry;
  }, [standbyEntries]);

  const confirmStandby = useCallback((entryId: string) => {
    setStandbyEntries(prev =>
      prev.map(e =>
        e.id === entryId ? { ...e, status: 'confirmed' as const } : e
      )
    );
  }, []);

  const confirmSealDraft = useCallback((draftId: string, feedback?: string) => {
    setSealDrafts(prev =>
      prev.map(d =>
        d.id === draftId
          ? { ...d, status: 'confirmed' as const, confirmedAt: new Date().toISOString(), feedback }
          : d
      )
    );
  }, []);

  const rejectSealDraft = useCallback((draftId: string, feedback?: string) => {
    setSealDrafts(prev =>
      prev.map(d =>
        d.id === draftId ? { ...d, status: 'rejected' as const, feedback } : d
      )
    );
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
        bookSlot,
        releaseExpiredSlots,
        addStandby,
        confirmStandby,
        confirmSealDraft,
        rejectSealDraft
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
