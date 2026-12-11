import { useEffect, useState } from 'react';
import { useSession } from '../../lib/session';
import { overviewStats } from '../../lib/api';
import { topicOf, TOPICS, cx } from '../../lib/util';
import { Badge, Card, Icon, Spinner } from '../../components/ui';
import { PageHeader } from '../../components/chrome';

function LineChart({ weeks }) {
  const W = 560; const H = 170; const P = 28;
  const max = Math.max(4, ...weeks.flatMap((w) => [w.chats, w.circles]));
  const x = (i) => P + (i * (W - P * 2)) / (weeks.length - 1);
  const y = (v) => H - P - (v / max) * (H - P * 2);
  const path = (k) => weeks.map((w, i) => `${i ? 'L' : 'M'}${x(i)},${y(w[k])}`).join(' ');
  return (
    <svg viewBox={`0 0 ${W} ${H}`} className="w-full h-auto" role="img" aria-label="Weekly 1:1 chats and circles">
      {[0, 0.5, 1].map((t) => <line key={t} x1={P} x2={W - P} y1={y(max * t)} y2={y(max * t)} stroke="#F4DDD1" />)}
      <path d={path('chats')} fill="none" stroke="#FF7A59" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
      <path d={path('circles')} fill="none" stroke="#7BC4A4" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
      {weeks.map((w, i) => (
        <g key={w.label}>
          <circle cx={x(i)} cy={y(w.chats)} r="3.5" fill="#FF7A59"><title>{`${w.label}: ${w.chats} chats`}</title></circle>
          <circle cx={x(i)} cy={y(w.circles)} r="3.5" fill="#7BC4A4"><title>{`${w.label}: ${w.circles} circles`}</title></circle>
          <text x={x(i)} y={H - 6} textAnchor="middle" className="fill-on-surface-variant" style={{ font: '500 11px Poppins' }}>{w.label}</text>
        </g>
      ))}
    </svg>
  );
}

export default function Overview() {
  const { orgId } = useSession();
  const [s, setS] = useState(null);
  useEffect(() => { overviewStats(orgId).then(setS); }, [orgId]);
  const fmtReply = (ms) => { if (!ms) return '—'; const m = Math.floor(ms / 60000); const sec = Math.round((ms % 60000) / 1000); return `${m}m ${sec}s`; };
  return (
    <>
      <PageHeader title="Programme overview"><Badge tone="sage" className="!px-3.5 !py-1.5"><Icon name="lock" className="text-[16px]" />Admins see numbers only, never chats.</Badge></PageHeader>
      {!s ? <div className="flex justify-center py-24 text-primary"><Spinner /></div> : (
        <div className="p-8 flex flex-col gap-6">
          <div className="grid grid-cols-2 lg:grid-cols-5 gap-4">
            {[['Kids joined', s.kids], ['Consents completed', s.consents], ['Weekly active kids', s.weeklyActive], ['Circles held', s.circlesHeld], ['Avg first reply', fmtReply(s.avgReply), true]].map(([l, v, hi]) => (
              <div key={l} className={cx('rounded-lg p-5 border', hi ? 'bg-card-peach border-transparent' : 'bg-surface-container-low border-outline-variant shadow-soft')}>
                <p className="font-label text-label-sm text-on-surface-variant">{l}</p>
                <p className="font-headline text-headline-lg mt-1">{v}</p>
              </div>
            ))}
          </div>
          <div className="grid grid-cols-12 gap-6">
            <Card className="col-span-12 lg:col-span-7 p-6">
              <div className="flex items-center justify-between mb-2"><h2 className="font-headline text-title-lg">Weekly activity</h2>
                <span className="flex gap-4 font-label text-label-sm"><span className="flex items-center gap-1.5"><span className="w-2.5 h-2.5 rounded-full bg-primary" />1:1 chats</span><span className="flex items-center gap-1.5"><span className="w-2.5 h-2.5 rounded-full bg-tertiary" />Circles</span></span>
              </div>
              <LineChart weeks={s.weeks} />
            </Card>
            <Card className="col-span-12 lg:col-span-5 p-6 flex flex-col gap-4">
              <h2 className="font-headline text-title-lg">Circles by topic</h2>
              {(() => {
                const max = Math.max(1, ...Object.values(s.byTopic));
                const colors = ['bg-primary', 'bg-secondary', 'bg-tertiary', 'bg-on-surface', 'bg-[#E6A08C]'];
                return TOPICS.map((tp, i) => (
                  <div key={tp.id} className="grid grid-cols-[100px_1fr_28px] items-center gap-3">
                    <span className="font-label text-label-md">{topicOf(tp.id).label}</span>
                    <span className="h-3 rounded-full bg-card-peach overflow-hidden"><span className={cx('block h-full rounded-full', colors[i])} style={{ width: `${((s.byTopic[tp.id] || 0) / max) * 100}%` }} /></span>
                    <span className="font-label text-label-md text-right">{s.byTopic[tp.id] || 0}</span>
                  </div>
                ));
              })()}
            </Card>
          </div>
          <Card className="overflow-hidden">
            <h2 className="font-headline text-title-lg px-6 py-4">Breakdown by centre &amp; school</h2>
            <table className="w-full">
              <thead className="bg-card-peach/70 text-left font-label text-label-sm text-on-surface-variant"><tr><th className="px-6 py-3">Centre / school</th><th className="px-4">Kids joined</th><th className="px-4">Consents</th><th className="px-6">Weekly active</th></tr></thead>
              <tbody className="divide-y divide-outline-variant">
                {Object.entries(s.centres).map(([k, v]) => (
                  <tr key={k} className="font-body text-body-sm"><td className="px-6 py-3.5 font-label text-label-lg">{k}</td><td className="px-4">{v.joined}</td><td className="px-4">{v.consents} ({v.joined ? Math.round((v.consents / v.joined) * 100) : 0}%)</td><td className="px-6">{v.active}</td></tr>
                ))}
                {Object.keys(s.centres).length === 0 && <tr><td colSpan={4} className="px-6 py-6 font-body text-body-sm text-on-surface-variant">No teens have joined yet. Create an invite code to get started.</td></tr>}
              </tbody>
            </table>
          </Card>
        </div>
      )}
    </>
  );
}
