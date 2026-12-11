import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { auth } from './backend';
import { getUserIndex, watchMember, watchOrg, updateMember, setOnline } from './api';
import { sessionName, unlockFlag, pinStore } from './crypto';
import { translate } from './i18n';
import { QUICK_EXIT_URL } from './config';

const Ctx = createContext(null);

export function SessionProvider({ children }) {
  const [user, setUser] = useState(undefined); // undefined = loading
  const [orgId, setOrgId] = useState(null);
  const [member, setMember] = useState(undefined);
  const [org, setOrg] = useState(null);
  const [privateName, setPrivateNameState] = useState(sessionName.get());
  const [lang, setLangState] = useState(localStorage.getItem('tc-lang') || 'en');
  const [helpOpen, setHelpOpen] = useState(false);
  const [unlocked, setUnlocked] = useState(unlockFlag.get());

  // Look up which NGO this account belongs to. Retries briefly because during sign-up the
  // auth account exists a moment before its users/{uid} record is written.
  const resolve = useCallback(async (u, tries = 4) => {
    for (let i = 0; i < tries; i++) {
      const idx = await getUserIndex(u.uid).catch(() => null);
      if (idx) { setOrgId(idx.orgId); return idx; }
      await new Promise((r) => setTimeout(r, 600));
    }
    setOrgId(null); setMember(null);
    return null;
  }, []);

  useEffect(() => auth.onChange(async (u) => {
    if (!u) { setUser(null); setOrgId(null); setMember(null); setOrg(null); return; }
    setUser(u);
    await resolve(u);
  }), [resolve]);

  useEffect(() => {
    if (!user || !orgId) return undefined;
    setMember(undefined);
    const a = watchMember(orgId, user.uid, (m) => setMember(m));
    const b = watchOrg(orgId, setOrg);
    return () => { a(); b(); };
  }, [user, orgId]);

  useEffect(() => { if (member?.language && member.language !== lang) { setLangState(member.language); localStorage.setItem('tc-lang', member.language); } }, [member?.language]); // eslint-disable-line

  // keep lastSeen fresh for kids (used in weekly-active stats)
  useEffect(() => {
    if (member?.role === 'kid' && orgId && user && Date.now() - (member.lastSeen || 0) > 6 * 36e5) updateMember(orgId, user.uid, { lastSeen: Date.now() }).catch(() => {});
  }, [member?.id]); // eslint-disable-line

  const setLang = useCallback((l) => {
    setLangState(l); localStorage.setItem('tc-lang', l);
    if (member?.role === 'kid' && orgId && user) updateMember(orgId, user.uid, { language: l }).catch(() => {});
  }, [member?.role, orgId, user]);

  const value = useMemo(() => ({
    user, orgId, org, lang, setLang, helpOpen, setHelpOpen,
    member: member && user ? { ...member, id: user.uid } : member,
    loading: user === undefined || (user && member === undefined),
    privateName,
    setPrivateName: (n) => { if (n) sessionName.set(n); else sessionName.clear(); setPrivateNameState(n); },
    locked: !!(user && member?.role === 'kid' && pinStore.has(user.uid) && !unlocked),
    unlock: (name) => { unlockFlag.set(); setUnlocked(true); if (name) { sessionName.set(name); setPrivateNameState(name); } },
    t: (s) => translate(lang, s),
    async reload() { const u = auth.current(); if (u) { setMember(undefined); setUser({ ...u }); await resolve(u, 6); } },
    async signOut() {
      if (member && ['counsellor', 'safeguarding'].includes(member.role) && orgId && user) await setOnline(orgId, user.uid, false).catch(() => {});
      sessionName.clear(); unlockFlag.clear(); setPrivateNameState(null); setUnlocked(false);
      await auth.signOut();
    },
    quickExit() {
      try { sessionName.clear(); unlockFlag.clear(); } catch { /* */ }
      window.location.replace(QUICK_EXIT_URL);
    },
  }), [user, orgId, org, member, lang, setLang, helpOpen, privateName, unlocked, resolve]);

  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export const useSession = () => useContext(Ctx);

export function homeFor(member) {
  if (!member) return '/login';
  if (member.role === 'kid') return member.consentStatus === 'approved' ? '/app' : '/join/waiting';
  if (member.role === 'admin') return '/admin';
  if (member.status !== 'active') return '/staff/pending';
  return '/staff';
}
