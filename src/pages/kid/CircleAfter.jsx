import { useState } from 'react';
import { useLocation } from 'react-router-dom';
import { useSession } from '../../lib/session';
import { useStaffList } from '../../lib/hooks';
import { saveMood } from '../../lib/api';
import { cx } from '../../lib/util';
import { Button, Card, StaffAvatar } from '../../components/ui';

const FACES = [['😔', 'Low'], ['😐', 'Meh'], ['🙂', 'Okay'], ['😌', 'Calm'], ['😊', 'Good']];

export default function CircleAfter() {
  const { member, orgId } = useSession();
  const staff = useStaffList(orgId);
  const loc = useLocation();
  const [mood, setMood] = useState(null);
  const counsellor = staff.find((s) => s.id === member.counsellorId);
  return (
    <Card className="max-w-xl mx-auto p-8 flex flex-col items-center text-center gap-5 animate-pop-in">
      <div className="relative w-full h-40 rounded-md overflow-hidden bg-card-peach">
        <img src="/img/sunrise.webp" alt="" className="w-full h-full object-cover" />
        <span className="absolute inset-0 flex items-start justify-center gap-6 pt-3 text-2xl" aria-hidden="true">🎉 ✨ 🌼</span>
      </div>
      <h1 className="font-headline text-headline-lg">Thanks for being there today</h1>
      <p className="font-body text-body-md text-on-surface-variant -mt-2">Showing up takes courage. How are you feeling right now?</p>
      <div className="flex gap-3" role="radiogroup" aria-label="How are you feeling?">
        {FACES.map(([e, l], i) => (
          <button key={l} type="button" role="radio" aria-checked={mood === i} aria-label={l} onClick={() => { setMood(i); saveMood(orgId, member, i + 1, 'after-circle'); }}
            className={cx('w-12 h-12 rounded-full text-2xl flex items-center justify-center transition-all', mood === i ? 'bg-card-peach ring-2 ring-primary scale-110' : 'bg-surface-container hover:bg-card-peach')}>{e}</button>
        ))}
      </div>
      {mood !== null && <p className="font-label text-label-md text-on-tertiary-container">Thanks for sharing. 💛</p>}
      {loc.state?.hand && (
        <div className="w-full bg-card-peach rounded-md px-4 py-3 flex items-center gap-3 text-left">
          <StaffAvatar person={counsellor || { name: 'Counsellor' }} size="sm" />
          <span className="font-label text-label-lg">Your counsellor will message you soon</span>
        </div>
      )}
      <div className="flex gap-3">
        <Button variant="secondary" to="/app">Back to home</Button>
        <Button to="/app/circles">See next circles</Button>
      </div>
    </Card>
  );
}
