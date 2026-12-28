import Link from "next/link";

export const metadata = { title: "Privacy policy" };

export default function PrivacyPage() {
  return (
    <main style={{ maxWidth: 720, margin: "0 auto", padding: "24px 16px", lineHeight: 1.5 }}>
      <h1>Privacy policy</h1>
      <p><em>Draft for review. Items in [square brackets] must be completed before launch.</em></p>
      <p>
        This policy explains what [Company name] (&quot;we&quot;) collects when you use Copper Poker,
        why, and your rights. Contact: [privacy email address].
      </p>

      <h2>What we collect</h2>
      <ul>
        <li>Account details: your email address, a password stored only as a scrambled (hashed) value, and your display name.</li>
        <li>Game details: your seat and chip balance at each table, and the results of the hands you play.</li>
        <li>Purchase details: which avatars, table themes, chips or tournament entries you buy. Card and payment details are handled by [payment provider]; we do not store them.</li>
        <li>Technical details: a session cookie that keeps you signed in, and limits on repeated sign-in attempts.</li>
      </ul>

      <h2>Why we use it</h2>
      <p>To run your account, deliver the game, process purchases, keep the service secure, and answer support requests. Where the law requires it, we also use it to keep accounting records.</p>

      <h2>Who processes it</h2>
      <ul>
        <li>Database hosting: Neon (Postgres), in the UK.</li>
        <li>Application hosting: Vercel.</li>
        <li>Email, for sign-up confirmations and password resets: Resend.</li>
        <li>Payments: [payment provider].</li>
      </ul>

      <h2>How long we keep it</h2>
      <p>While your account is open. If you delete your account, we remove your email, password, and display name. Purchase and chip records stay for [retention period] for accounting, linked to a removed name.</p>

      <h2>Your rights</h2>
      <p>
        You can delete your account at any time from <Link href="/account/delete">Delete my account</Link>.
        You can also ask us for a copy of your data or ask us to correct it, by emailing [privacy email address].
        If you are in the UK or EEA you may complain to the Information Commissioner&apos;s Office (ico.org.uk).
      </p>

      <h2>Children</h2>
      <p>Copper Poker is not for under-18s. [Confirm age rating before launch.]</p>

      <h2>Changes</h2>
      <p>We will post changes here and update the date below.</p>
      <p>Last updated: [date]</p>
      <p><Link href="/terms">Terms of use</Link></p>
    </main>
  );
}
