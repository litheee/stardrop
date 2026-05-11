import { API } from '@/shared/api'
import type { GetPaymentLinkProps, MakeDepositProps } from './payments.types'

export const getPaymentLink = async ({
  amount,
  email,
  paymentLinkProvider,
  paymentType,
  userId
}: GetPaymentLinkProps) => {
  const { data: paymentLink } = await API.post<string>('/finance/payment-link', {
    userId,
    amount,
    paymentLinkProvider,
    paymentType,
    email
  })

  return paymentLink
}

export const makeDeposit = ({ amount, orderId, userId, paymentType }: MakeDepositProps) => {
  return API.post('/finance/transaction', {
    userId,
    amount,
    orderId,
    paymentType
  })
}
