import { useEffect, useState } from 'react';
import { watchStaff, watchCircles, watchChat, watchOrg } from './api';

export function useWatch(fn, deps, initial = undefined) {
  const [v, setV] = useState(initial);
  useEffect(() => {
    if (deps.some((d) => d === undefined || d === null)) return undefined;
    return fn(setV);
  }, deps); // eslint-disable-line react-hooks/exhaustive-deps
  return v;
}

export const useStaffList = (orgId) => useWatch((cb) => watchStaff(orgId, cb), [orgId], []);
export const useCircles = (orgId, band) => useWatch((cb) => watchCircles(orgId, cb, band), [orgId, band || ''], []);
export const useChat = (orgId, kidUid) => useWatch((cb) => watchChat(orgId, kidUid, cb), [orgId, kidUid], undefined);
export const useOrg = (orgId) => useWatch((cb) => watchOrg(orgId, cb), [orgId], null);

export function useNow(ms = 30000) {
  const [n, setN] = useState(Date.now());
  useEffect(() => { const i = setInterval(() => setN(Date.now()), ms); return () => clearInterval(i); }, [ms]);
  return n;
}

export function withinHours(org, now = Date.now()) {
  const h = new Date(now).getHours() + new Date(now).getMinutes() / 60;
  const { start = 9, end = 21 } = org?.officeHours || {};
  return h >= start && h < end;
}
export function nextOpenLabel(org) {
  const { start = 9 } = org?.officeHours || {};
  const ampm = start >= 12 ? 'PM' : 'AM';
  const hh = start % 12 || 12;
  return `${hh}:00 ${ampm}`;
}

export const upcoming = (c, now = Date.now()) => !c.hidden && c.status !== 'ended' && c.status !== 'cancelled' && c.start + (c.duration || 45) * 60000 > now;
export const canJoinCircle = (c, now = Date.now()) => c.status === 'live' || (c.status !== 'ended' && c.status !== 'cancelled' && c.start - now <= 10 * 60000 && c.start + (c.duration || 45) * 60000 > now);
