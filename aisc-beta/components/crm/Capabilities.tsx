export const CAN = [
  ["Sign in with your own role", "Admin, Executive, Manager, Coach, Non-playing member (volunteer), Associate member, Life Member, Parent and Player each see their own dashboard and only what that role is allowed to see. People with several roles switch between their dashboards with tabs."],
  ["Roles that fit the job", "Admins can give anyone several roles at once, such as Player and Coach, and set any role to end after a day, a week, or up to a year. When it ends, the access goes with it."],
  ["Choose what each role can do", "On the Roles and access page, admins tick which tools each role can open and whether it sees the whole club or just its own team, every team's photos and documents, and the committee folders."],
  ["Track associate fees", "Record each associate member's $25 fee as it's paid, see who still owes and how much has come in. Associates see their own fee status on their dashboard."],
  ["Find anyone in seconds", "Search members and filter by team, role, status, season, fees and tags. Tag one person or a whole selection at once."],
  ["See a full member profile", "Every person has one record with a lifetime ID (their username) and a history timeline: seasons, teams, fees, uniforms, attendance and changes."],
  ["Clean up duplicates", "The system spots likely duplicate records and lets you merge them in one click, keeping all the history."],
  ["Build teams", "Drag players between teams in Team Builder (or use the Move menu on a phone)."],
  ["Take attendance", "Tick who turned up to training or a game and see each player's attendance rate."],
  ["Track uniforms and gear", "Record what was issued, to whom and in what size, and who still has to return it."],
  ["Message a team", "Coaches and managers write to their team and see exactly who it would reach, parents included for juniors."],
  ["Reports and Excel", "See graphs of members, fees, attendance and uniforms, and download any list as a real Excel file."],
  ["Share photos and documents", "Members see the club gallery and documents. Each team gets its own photo album and document folder, and committee folders are for admins and the executive. Coaches and managers can upload to their own team."],
  ["Pause an account", "Admins can pause anyone so they can't sign in, and give one person access to one extra folder."],
  ["Update news and events", "Admins add, edit or take down news posts and events from the side menu, and the public News and Events pages change straight away."],
  ["Import from Excel", "Upload the member sheet to add or update people in bulk."],
  ["Member card", "Every member gets a digital member card with their ID, team and status, under My profile."],
];

export const CANT = [
  ["Real members", "Apart from the test logins, everyone in the preview is made up. Real names and contact details stay out of a demo for privacy."],
  ["Real emails and texts", "Messages show who they would go to, but nothing is actually sent."],
  ["Real security", "Test passwords are shared and the preview has no two-step sign-in. The real system signs people in with a one-time email link."],
  ["Shared changes", "What you change, including news and events, is saved in your own browser only. Other people won't see it, and Reset demo puts everything back."],
  ["Live PlayHQ or Hockey NZ link", "The real system imports the club's PlayHQ registration export. In the preview, the PlayHQ ID is just a field."],
  ["Real file storage", "Photos you upload are shrunk and kept in your browser only. Uploaded documents can be downloaded during the same visit, and the sample documents are placeholders."],
  ["Payments", "Fees are recorded as paid or owing, but no money can be taken."],
  ["Wallet passes and photos", "Member cards show initials, not photos, and can't be added to Apple or Google Wallet yet."],
  ["Cricket and netball", "The preview covers hockey only."],
];

export default function Capabilities({ compact = false }: { compact?: boolean }) {
  return (
    <div className={`grid gap-6 ${compact ? "" : "lg:grid-cols-2"}`}>
      <section>
        <h2 className="text-lg font-bold text-club-800">What you can try</h2>
        <ul className="mt-3 space-y-3">
          {CAN.map(([t, d]) => (
            <li key={t} className="flex gap-3">
              <span className="mt-0.5 grid h-5 w-5 shrink-0 place-items-center rounded-full bg-club-700 text-xs font-bold text-white" aria-hidden="true">✓</span>
              <p className="text-sm"><strong>{t}.</strong> <span className="text-club-900/70">{d}</span></p>
            </li>
          ))}
        </ul>
      </section>
      <section>
        <h2 className="text-lg font-bold text-accent-600">What the preview can&apos;t do</h2>
        <ul className="mt-3 space-y-3">
          {CANT.map(([t, d]) => (
            <li key={t} className="flex gap-3">
              <span className="mt-0.5 grid h-5 w-5 shrink-0 place-items-center rounded-full bg-accent-500 text-xs font-bold text-white" aria-hidden="true">✕</span>
              <p className="text-sm"><strong>{t}.</strong> <span className="text-club-900/70">{d}</span></p>
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}
