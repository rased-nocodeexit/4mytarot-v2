import { listPayments, subscriptionSummary } from '@/features/member/account'
import { errorResponse, requireUser } from '@/server/auth/guards'
import { noStore } from '@/server/http'

/** GET → { payments, unusedPurchases, subscription } (v1 usePaymentHistory + useSubscription). */
export async function GET() {
  try {
    const user = await requireUser()
    const [payments, summary] = await Promise.all([listPayments(user._id), subscriptionSummary(user._id)])
    return Response.json({ payments, ...summary }, { headers: noStore })
  } catch (error) {
    return errorResponse(error)
  }
}
