export type GetPaymentLinkProps = {
  userId: string
  amount: number
  paymentLinkProvider: string
  paymentType: string
  email: string
}

export type MakeDepositProps = {
  userId: string
  orderId: string
  amount: number
  paymentType: string
}
