import PaymentForm from '../PaymentForm'

export default function EditPaymentPage({ params }: { params: { paymentId: string } }) {
  return <PaymentForm paymentId={params.paymentId} />
}
