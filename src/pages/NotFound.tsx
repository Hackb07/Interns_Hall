import { Link } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';

export function NotFoundPage() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-canvas px-6 text-center">
      <p className="display-title text-7xl text-brand-600">404</p>
      <h1 className="mt-3 text-xl font-semibold text-ink-900">This page is not on the portal</h1>
      <p className="mt-2 max-w-md text-sm leading-relaxed text-ink-500">
        The link may be from an older batch. Everything lives in the eleven portal routes — head
        back to the dashboard and use search.
      </p>
      <Link
        to="/"
        className="mt-6 inline-flex items-center gap-2 rounded-xl bg-brand-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-brand-700"
      >
        <ArrowLeft className="h-4 w-4" /> Back to dashboard
      </Link>
    </div>
  );
}
