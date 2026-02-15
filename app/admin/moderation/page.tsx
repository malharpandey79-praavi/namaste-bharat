import Link from "next/link";
import {
  AlertTriangle,
  ArrowRight,
  BadgeCheck,
  CheckCircle2,
  Clock3,
  ShieldAlert,
} from "lucide-react";
import { listBusinesses } from "@/lib/backend/service";

export const dynamic = "force-dynamic";

function profileCompletionScore(business: {
  description?: string;
  keywords?: string[];
  services?: Array<unknown>;
  media?: { gallery?: string[] };
  businessHours?: Array<unknown>;
  verification?: { gstNumber?: string; licenseNumber?: string };
}) {
  let score = 0;
  if (business.description) score += 20;
  if ((business.keywords?.length ?? 0) >= 3) score += 20;
  if ((business.services?.length ?? 0) >= 1) score += 20;
  if ((business.media?.gallery?.length ?? 0) >= 1) score += 15;
  if ((business.businessHours?.length ?? 0) >= 5) score += 15;
  if (business.verification?.gstNumber || business.verification?.licenseNumber) score += 10;
  return score;
}

export default async function AdminModerationPage() {
  const listingsResult = await listBusinesses({
    page: 1,
    limit: 50,
    sort: "newest",
  });

  const listings = listingsResult.data;
  const pending = listings.filter((listing) => !listing.verified);
  const verified = listings.filter((listing) => listing.verified);
  const recent = [...listings].sort(
    (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
  );

  return (
    <div className="min-h-dvh bg-slate-50">
      <section className="mx-auto max-w-7xl space-y-5 px-4 pb-24 pt-4 md:px-6 lg:px-8">
        <div className="rounded-2xl bg-gradient-to-r from-slate-900 to-slate-700 p-6 text-white">
          <p className="text-xs font-semibold uppercase tracking-[0.14em] text-slate-300">
            Admin Moderation
          </p>
          <h1 className="mt-2 text-3xl font-semibold leading-tight md:text-4xl">
            Listing verification and quality control
          </h1>
          <p className="mt-2 max-w-3xl text-sm text-slate-200 md:text-base">
            Demo moderation queue for approving, flagging, and improving listing quality.
          </p>
        </div>

        <div className="grid gap-3 sm:grid-cols-3">
          <div className="rounded-2xl border border-slate-200 bg-white p-4">
            <p className="text-xs uppercase tracking-[0.12em] text-slate-500">Pending Verification</p>
            <p className="mt-2 text-2xl font-semibold text-amber-600">{pending.length}</p>
          </div>
          <div className="rounded-2xl border border-slate-200 bg-white p-4">
            <p className="text-xs uppercase tracking-[0.12em] text-slate-500">Verified Listings</p>
            <p className="mt-2 text-2xl font-semibold text-emerald-700">{verified.length}</p>
          </div>
          <div className="rounded-2xl border border-slate-200 bg-white p-4">
            <p className="text-xs uppercase tracking-[0.12em] text-slate-500">Total Listings</p>
            <p className="mt-2 text-2xl font-semibold text-slate-900">{listings.length}</p>
          </div>
        </div>

        <div className="grid gap-4 lg:grid-cols-[1.4fr,1fr]">
          <div className="rounded-2xl border border-slate-200 bg-white p-5">
            <p className="inline-flex items-center gap-2 text-lg font-semibold text-slate-900">
              <ShieldAlert className="h-5 w-5 text-amber-600" aria-hidden />
              Pending moderation queue
            </p>

            {pending.length === 0 ? (
              <p className="mt-3 rounded-xl border border-dashed border-slate-300 bg-slate-50 p-4 text-sm text-slate-600">
                No pending listings right now.
              </p>
            ) : (
              <div className="mt-3 space-y-2">
                {pending.map((listing) => {
                  const completion = profileCompletionScore(listing);
                  const riskFlags = [
                    completion < 50 ? "Low profile completeness" : null,
                    !listing.description ? "Missing description" : null,
                    (listing.keywords?.length ?? 0) < 3 ? "Insufficient keywords" : null,
                  ].filter(Boolean) as string[];

                  return (
                    <article
                      key={listing.id}
                      className="rounded-xl border border-slate-100 bg-slate-50 p-3"
                    >
                      <div className="flex flex-wrap items-start justify-between gap-2">
                        <div>
                          <p className="text-sm font-semibold text-slate-900">{listing.name}</p>
                          <p className="text-xs text-slate-600">
                            {listing.category} | {listing.locality}, {listing.city}
                          </p>
                        </div>
                        <span className="rounded-full bg-amber-100 px-2 py-0.5 text-xs font-medium text-amber-700">
                          Pending
                        </span>
                      </div>

                      <div className="mt-2 flex items-center gap-2">
                        <div className="h-2 flex-1 overflow-hidden rounded-full bg-slate-200">
                          <div
                            className={`h-full rounded-full ${completion >= 70 ? "bg-emerald-500" : completion >= 50 ? "bg-amber-500" : "bg-rose-500"}`}
                            style={{ width: `${Math.max(8, completion)}%` }}
                          />
                        </div>
                        <span className="text-xs font-medium text-slate-700">{completion}%</span>
                      </div>

                      {riskFlags.length > 0 ? (
                        <div className="mt-2 flex flex-wrap gap-1">
                          {riskFlags.map((flag) => (
                            <span
                              key={flag}
                              className="inline-flex items-center gap-1 rounded-full bg-rose-100 px-2 py-0.5 text-xs font-medium text-rose-700"
                            >
                              <AlertTriangle className="h-3 w-3" aria-hidden />
                              {flag}
                            </span>
                          ))}
                        </div>
                      ) : null}

                      <div className="mt-3 flex flex-wrap gap-2">
                        <button
                          type="button"
                          className="inline-flex h-9 items-center gap-1 rounded-lg bg-emerald-600 px-3 text-xs font-semibold text-white hover:bg-emerald-700"
                        >
                          <CheckCircle2 className="h-3.5 w-3.5" aria-hidden />
                          Approve
                        </button>
                        <button
                          type="button"
                          className="inline-flex h-9 items-center rounded-lg border border-slate-300 bg-white px-3 text-xs font-medium text-slate-700 hover:bg-slate-100"
                        >
                          Request changes
                        </button>
                        <Link
                          href={`/business/${listing.id}`}
                          className="inline-flex h-9 items-center rounded-lg border border-slate-300 bg-white px-3 text-xs font-medium text-slate-700 hover:bg-slate-100"
                        >
                          View profile
                        </Link>
                      </div>
                    </article>
                  );
                })}
              </div>
            )}
          </div>

          <div className="space-y-4">
            <div className="rounded-2xl border border-slate-200 bg-white p-5">
              <p className="inline-flex items-center gap-2 text-lg font-semibold text-slate-900">
                <Clock3 className="h-5 w-5 text-blue-700" aria-hidden />
                Recent submissions
              </p>
              <div className="mt-3 space-y-2">
                {recent.slice(0, 5).map((listing) => (
                  <div key={listing.id} className="rounded-lg border border-slate-100 bg-slate-50 px-3 py-2">
                    <p className="text-sm font-semibold text-slate-900">{listing.name}</p>
                    <p className="text-xs text-slate-600">
                      {new Date(listing.createdAt).toLocaleDateString("en-IN")} | {listing.city}
                    </p>
                  </div>
                ))}
              </div>
            </div>

            <div className="rounded-2xl border border-slate-200 bg-white p-5">
              <p className="inline-flex items-center gap-2 text-lg font-semibold text-slate-900">
                <BadgeCheck className="h-5 w-5 text-emerald-600" aria-hidden />
                Moderator quick links
              </p>
              <div className="mt-3 grid gap-2">
                <Link
                  href="/client-demo"
                  className="inline-flex h-10 items-center justify-between rounded-lg border border-slate-200 bg-white px-3 text-sm font-medium text-slate-700 hover:bg-slate-50"
                >
                  Demo pack hub
                  <ArrowRight className="h-3.5 w-3.5" aria-hidden />
                </Link>
                <Link
                  href="/design-review"
                  className="inline-flex h-10 items-center justify-between rounded-lg border border-slate-200 bg-white px-3 text-sm font-medium text-slate-700 hover:bg-slate-50"
                >
                  Design review hub
                  <ArrowRight className="h-3.5 w-3.5" aria-hidden />
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
