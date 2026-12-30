# ClimbTop

Pay ₹1 more than the current top business to take the top spot. Next.js 16 + Supabase + Razorpay.

## How money reaches you

Customer pays on the site → Razorpay collects it → Razorpay settles it to your bank account (T+2 working days, minus ~2% fee). You never touch payment details.

## Setup (about 30 minutes, plus Razorpay KYC wait)

### 1. Supabase (database + logo storage)
1. Create a free project at supabase.com.
2. SQL Editor → paste all of `supabase/schema.sql` → Run.
3. Project Settings → API: copy the **Project URL** and the **service_role** key.

### 2. Razorpay (payments)
1. Sign up at razorpay.com. Start with **Test Mode** (no KYC needed) and copy the `rzp_test_` Key ID and Secret from Account & Settings → API Keys.
2. For real money, complete **Activation** (KYC): PAN, bank account, business details, and your website URL. Razorpay requires Terms, Privacy, Refund and Contact pages, which are already included at `/terms`, `/privacy`, `/refunds` and `/contact`. Approval takes a few days.
3. Account & Settings → Payment Capture: keep **automatic capture** on.
4. Webhooks → Add: URL `https://climbtop.in/api/razorpay/webhook`, event **payment.captured**, and a secret you choose. This recovers payments when a customer closes the tab right after paying.

### 3. Environment
```
cp .env.example .env.local   # fill in the values
npm run dev                  # http://localhost:3000
```
Test payment: use Razorpay test UPI `success@razorpay` or test card `4111 1111 1111 1111`.

### 4. Deploy
1. Push to GitHub, import the repo at vercel.com, and add the same variables from `.env.local` (use live `rzp_live_` keys for production).
2. Vercel → Domains → add `climbtop.in` and set the DNS records it shows at your registrar.

## Operating it

- **Take a listing down:** Supabase → Table Editor → `listings` → set `is_hidden` to true. The price is not reduced.
- **Race conditions:** if two businesses pay for the same price, the first to be confirmed wins and the other is refunded automatically (`claim_spot` in `schema.sql`).
- **Failed refunds** are logged as `REFUND_FAILED`. Refund them from the Razorpay dashboard.
- Edit the legal pages before launch and have them reviewed. Set `NEXT_PUBLIC_CONTACT_EMAIL`.
