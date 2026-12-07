'use client';
import Link from 'next/link';
import { useEffect, useState } from 'react';
import { authClient } from '@/lib/auth-client';

export default function AuthControls() {
  const { data: session, isPending } = authClient.useSession();
  const [busy, setBusy] = useState(false);
  if (isPending) return <div className="top-user"><span>Loading...</span></div>;
  if (!session) return <Link href="/login" className="btn-primary" style={{padding:'9px 14px'}}>Sign in</Link>;
  const initials = (session.user.name || session.user.email).slice(0,2).toUpperCase();
  async function signOut() { setBusy(true); await authClient.signOut(); setBusy(false); window.location.href='/'; }
  return <div className="top-user"><div className="avatar small">{initials}</div><span>{session.user.name || session.user.email}</span><button className="icon-button" title="Sign out" onClick={signOut} disabled={busy}>{busy?'…':'↗'}</button></div>;
}
