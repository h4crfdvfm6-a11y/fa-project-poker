import Link from "next/link";

export const metadata = { title: "Terms of use" };

export default function TermsPage() {
  return (
    <main style={{ maxWidth: 720, margin: "0 auto", padding: "24px 16px", lineHeight: 1.5 }}>
      <h1>Terms of use</h1>
      <p><em>Draft for review. Items in [square brackets] must be completed before launch.</em></p>
      <p>These terms apply when you use Copper Poker, run by [Company name] (&quot;we&quot;). By creating an account you agree to them.</p>

      <h2>Your account</h2>
      <ul>
        <li>You must give a valid email address and keep your password private.</li>
        <li>You are responsible for activity on your account.</li>
        <li>You can delete your account at any time from <Link href="/account/delete">Delete my account</Link>.</li>
      </ul>

      <h2>Play chips are not money</h2>
      <p>Chips in Copper Poker have no cash value. They cannot be withdrawn, sold or exchanged for money, and there is no rake on hands. Chips may be bought for play, and paid items such as avatars, table themes and tournament entries may be bought. [Confirm final wording with the owner.]</p>

      <h2>Fair play</h2>
      <p>You must not use bots, scripts, collusion, or any other method to gain an unfair advantage, and you must not abuse other players. We may suspend or close accounts that break these rules.</p>

      <h2>Purchases</h2>
      <p>Paid items are non-refundable except where the law requires otherwise. [Confirm refund policy and app store terms.]</p>

      <h2>Service</h2>
      <p>We try to keep Copper Poker available and working, but we do not guarantee uninterrupted service. We may change or stop features, and we will tell you about major changes.</p>

      <h2>Liability</h2>
      <p>To the extent the law allows, we are not liable for indirect losses, including loss of chips or items, arising from use of the service. Nothing in these terms limits liability that cannot be limited by law.</p>

      <h2>Governing law</h2>
      <p>These terms are governed by the law of [England and Wales]. [Confirm.]</p>

      <h2>Contact</h2>
      <p>[Company name], [address], [contact email].</p>
      <p>Last updated: [date]</p>
      <p><Link href="/privacy">Privacy policy</Link></p>
    </main>
  );
}
