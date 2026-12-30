import { redirect } from 'next/navigation';

export default function VerifyIdRedirect({ params }: { params: { id: string } }) {
  redirect(`/verify?id=${encodeURIComponent(params.id)}`);
}
