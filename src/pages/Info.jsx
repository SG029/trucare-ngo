import { DemoRibbon } from '../components/chrome';
import { PublicFooter, PublicHeader } from './Landing';
import { Button } from '../components/ui';

function Page({ title, children }) {
  return (
    <div className="min-h-screen flex flex-col">
      <DemoRibbon /><PublicHeader />
      <main className="flex-1 max-w-3xl mx-auto px-6 py-14 w-full">
        <h1 className="font-headline text-headline-lg text-on-surface mb-6">{title}</h1>
        <div className="flex flex-col gap-4 font-body text-body-md text-on-surface-variant [&_h2]:font-headline [&_h2]:text-title-lg [&_h2]:text-on-surface [&_h2]:mt-4 [&_li]:ml-5 [&_li]:list-disc">{children}</div>
      </main>
      <PublicFooter />
    </div>
  );
}

export const About = () => (
  <Page title="About TruCare">
    <p>TruCare is a safe, human-led space for teenagers aged 12–18 in NGO programmes. Teens can chat one-on-one with a verified counsellor from their NGO, or join small counsellor-led group circles.</p>
    <p>There is no AI and no emotion detection on this platform. A trained person is part of every conversation.</p>
    <h2>Who runs it?</h2>
    <p>Each NGO runs its own private space on TruCare. Counsellors are approved by the NGO before they can talk to anyone.</p>
  </Page>
);

export const Privacy = () => (
  <Page title="Privacy">
    <p>TruCare is designed around India’s Digital Personal Data Protection Act, which treats everyone under 18 as a child and requires a parent or guardian’s verifiable consent.</p>
    <h2>What we store</h2>
    <ul><li>Date of birth (to place teens in circles for their age)</li><li>Email address (for login)</li><li>Guardian’s phone number and consent record</li><li>Language preference</li><li>A nickname (alias) and avatar</li></ul>
    <h2>Your real name</h2>
    <p>Your real name is encrypted in your browser with a key made from your password. Only the ciphertext is stored, so counsellors, NGO staff and TruCare cannot read it. If you reset your password, you’ll be asked to type your name again.</p>
    <h2>What we never do</h2>
    <ul><li>No advertising, no tracking for marketing</li><li>No photo or image uploads</li><li>Circles are never recorded</li><li>Parents never see chats</li></ul>
    <h2>Your rights</h2>
    <p>Parents and guardians can download or delete their child’s data at any time from the <a className="text-primary underline" href="/guardian">guardian page</a>.</p>
  </Page>
);

export const Terms = () => (
  <Page title="Terms of use">
    <p><strong>TruCare is not an emergency service.</strong> If you or someone else is in danger, call 112, Childline 1098, or Tele-MANAS 14416.</p>
    <p>TruCare offers support conversations with NGO counsellors. It does not provide medical diagnosis or treatment.</p>
    <p>Please be kind in circles: no screenshots or recordings, and don’t share other people’s stories outside the circle.</p>
    <p>Counsellors may need to share information with the NGO’s safeguarding lead if a child is at risk of harm, as required by Indian law (POCSO Act).</p>
  </Page>
);

export const ForNgos = () => (
  <Page title="TruCare for NGOs">
    <p>Give the teens in your programme a safe way to reach your counsellors and each other. Each NGO gets its own private, multi-tenant space with:</p>
    <ul><li>Invite codes per centre or school</li><li>Guardian SMS consent</li><li>1:1 counsellor chat and booked sessions</li><li>Counsellor-led group circles by age band</li><li>A safeguarding lead role with concern tracking and an audit log</li><li>Programme reports for funders (numbers only, never chats)</li></ul>
    <Button to="/staff/signup" className="self-start mt-2">Counsellor sign-up</Button>
  </Page>
);
