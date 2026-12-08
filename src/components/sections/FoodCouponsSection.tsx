import React, { useMemo, useState } from 'react';
import { CheckCircle2, Download, QrCode, RotateCcw, ScanLine } from 'lucide-react';
import type { FoodCoupon, MealCategory, ParticipantTeam } from '../../types/portal';
import { buildCouponSvgDataUrl, generateCouponQrMatrix } from '../../utils/qrGenerator';

interface FoodCouponsSectionProps {
  team: ParticipantTeam | null;
  coupons: FoodCoupon[];
  onToggleRedeem: (couponId: string) => void;
  onResetCoupons: () => void;
}

const MEAL_FILTERS: Array<'All' | MealCategory> = [
  'All',
  'Morning Refreshments',
  'Finalist Lunch',
  'Evening High Tea',
];

const CouponQrSvg: React.FC<{ payload: string; label: string }> = ({ payload, label }) => {
  const matrix = useMemo(() => generateCouponQrMatrix(payload), [payload]);
  const quiet = 2;
  const total = matrix.size + quiet * 2;

  return (
    <svg
      viewBox={`0 0 ${total} ${total}`}
      role="img"
      aria-label={`QR code for ${label}`}
      shapeRendering="crispEdges"
      className="h-32 w-32 rounded-lg bg-[#F4F7F5] p-1"
    >
      <rect width={total} height={total} fill="#F4F7F5" />
      {matrix.modules.map((row, r) =>
        row.map((dark, c) =>
          dark ? (
            <rect
              key={`${r}-${c}`}
              x={c + quiet}
              y={r + quiet}
              width={1}
              height={1}
              fill="#060807"
            />
          ) : null
        )
      )}
    </svg>
  );
};

export const FoodCouponsSection: React.FC<FoodCouponsSectionProps> = ({
  team,
  coupons,
  onToggleRedeem,
  onResetCoupons,
}) => {
  const [mealFilter, setMealFilter] = useState<'All' | MealCategory>('All');
  const [memberFilter, setMemberFilter] = useState<string>('All');

  const filteredCoupons = useMemo(() => {
    return coupons.filter((coupon) => {
      const mealMatch = mealFilter === 'All' || coupon.mealCategory === mealFilter;
      const memberMatch = memberFilter === 'All' || coupon.participantId === memberFilter;
      return mealMatch && memberMatch;
    });
  }, [coupons, mealFilter, memberFilter]);

  const redeemedCount = coupons.filter((c) => c.status === 'Redeemed').length;
  const availableCount = coupons.length - redeemedCount;

  const handleDownloadQr = (coupon: FoodCoupon) => {
    const payload = `IGNITE2.0|${coupon.teamId}|${coupon.participantId}|${coupon.couponCode}`;
    const dataUrl = buildCouponSvgDataUrl(payload);
    const link = document.createElement('a');
    link.href = dataUrl;
    link.download = `${coupon.couponCode}.svg`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  if (!team || coupons.length === 0) {
    return (
      <div className="rounded-xl border border-white/[0.08] bg-[#0B100E] px-6 py-14 text-center">
        <QrCode className="mx-auto h-8 w-8 text-emerald-400/60" aria-hidden="true" />
        <p className="mt-3 font-display text-lg font-semibold text-[#F2F7F4]">
          No Digital Food Coupons Issued
        </p>
        <p className="mx-auto mt-1.5 max-w-md text-sm text-[#8E9E95]">
          Once a finalist team roster is loaded, individual QR-coded passes for Morning
          Refreshments, Finalist Lunch, and Evening High Tea appear automatically here.
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      {/* Header Summary & Controls */}
      <div className="flex flex-col justify-between gap-5 border-b border-white/[0.08] pb-6 lg:flex-row lg:items-end">
        <div className="space-y-2">
          <div className="flex flex-wrap items-center gap-2.5 text-xs text-[#8D9D94]">
            <span className="font-mono tabular-nums text-emerald-300">
              {availableCount} Available
            </span>
            <span aria-hidden="true">·</span>
            <span className="font-mono tabular-nums">{redeemedCount} Redeemed (Demo)</span>
            <span aria-hidden="true">·</span>
            <span>{team.members.length} Registered Participants</span>
          </div>
          <p className="max-w-2xl text-sm leading-relaxed text-[#B2C0B8]">
            Every registered finalist receives a unique QR pass per meal category. Passes start
            unredeemed; volunteers verify and mark each coupon at the dining counter.
          </p>
        </div>

        {redeemedCount > 0 && (
          <button
            type="button"
            onClick={onResetCoupons}
            className="inline-flex items-center gap-1.5 rounded-lg border border-white/[0.12] px-3.5 py-2 text-xs font-medium text-[#D6E2DC] transition-colors hover:border-emerald-400/40 hover:text-emerald-200 whitespace-nowrap shrink-0"
          >
            <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
            Reset Demo Redemptions
          </button>
        )}
      </div>

      {/* Filters Row */}
      <div className="flex flex-col justify-between gap-4 md:flex-row md:items-center">
        <div
          role="tablist"
          aria-label="Filter by meal category"
          className="flex flex-wrap items-center gap-1 rounded-lg border border-white/[0.08] bg-[#0B100E] p-1"
        >
          {MEAL_FILTERS.map((cat) => {
            const active = mealFilter === cat;
            return (
              <button
                key={cat}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setMealFilter(cat)}
                className={`rounded-md px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                  active
                    ? 'bg-emerald-500 text-[#04120C]'
                    : 'text-[#96A59D] hover:text-[#EEF5F1]'
                }`}
              >
                {cat}
              </button>
            );
          })}
        </div>

        <div className="flex items-center gap-2.5">
          <label htmlFor="coupon-member-filter" className="text-xs text-[#8D9D94] whitespace-nowrap">
            Participant
          </label>
          <select
            id="coupon-member-filter"
            value={memberFilter}
            onChange={(e) => setMemberFilter(e.target.value)}
            className="rounded-lg border border-white/[0.1] bg-[#0B110E] px-3 py-2 text-xs text-[#ECF3EF] focus:border-emerald-400/50 focus:outline-none"
          >
            <option value="All">All Team Members ({team.members.length})</option>
            {team.members.map((m) => (
              <option key={m.id} value={m.id}>
                {m.name}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Digital QR Coupon Cards Grid */}
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
        {filteredCoupons.map((coupon) => {
          const isRedeemed = coupon.status === 'Redeemed';
          const payload = `IGNITE2.0|${coupon.teamId}|${coupon.participantId}|${coupon.couponCode}`;

          return (
            <article
              key={coupon.id}
              className={`flex flex-col justify-between gap-5 rounded-xl border p-5 transition-colors sm:flex-row sm:items-center ${
                isRedeemed
                  ? 'border-white/[0.06] bg-[#090D0B] opacity-75'
                  : 'border-white/[0.09] bg-[#0B120F]'
              }`}
            >
              {/* Left Info Column */}
              <div className="min-w-0 flex-1 space-y-3">
                <div className="flex flex-wrap items-center gap-2 text-xs">
                  <span className="font-mono tabular-nums text-emerald-300">
                    {coupon.couponCode}
                  </span>
                  <span aria-hidden="true" className="text-white/20">
                    ·
                  </span>
                  {isRedeemed ? (
                    <span className="inline-flex items-center gap-1 font-medium text-[#92A39A]">
                      <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                      Redeemed
                    </span>
                  ) : (
                    <span className="inline-flex items-center gap-1 font-medium text-emerald-300">
                      <ScanLine className="h-3.5 w-3.5" aria-hidden="true" />
                      Available for Scan
                    </span>
                  )}
                </div>

                <div>
                  <h4 className="font-display text-lg font-semibold text-[#F4F8F6]">
                    {coupon.mealCategory}
                  </h4>
                  <div className="mt-1 truncate text-sm font-medium text-[#D1DDD6]">
                    {coupon.participantName}
                  </div>
                  <div className="mt-0.5 text-xs text-[#83948B]">
                    {coupon.teamId} · {coupon.participantId}
                  </div>
                </div>

                <div className="space-y-1 border-t border-white/[0.07] pt-3 text-xs text-[#9AA9A1]">
                  <div>Window: {coupon.availabilityWindow}</div>
                  <div>Counter: {coupon.counterLocation}</div>
                  {isRedeemed && coupon.redeemedAt && (
                    <div className="font-mono text-[11px] text-emerald-300/80">
                      Demo scan logged at {coupon.redeemedAt}
                    </div>
                  )}
                </div>

                <div className="flex flex-wrap items-center gap-2 pt-1">
                  <button
                    type="button"
                    onClick={() => onToggleRedeem(coupon.id)}
                    className={`rounded-lg px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                      isRedeemed
                        ? 'border border-white/[0.12] text-[#C8D4CE] hover:border-emerald-400/40'
                        : 'bg-emerald-500/15 text-emerald-200 border border-emerald-400/30 hover:bg-emerald-500/25'
                    }`}
                  >
                    {isRedeemed ? 'Restore Available' : 'Simulate Scan'}
                  </button>

                  <button
                    type="button"
                    onClick={() => handleDownloadQr(coupon)}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-white/[0.1] px-3 py-1.5 text-xs font-medium text-[#B8C6BE] transition-colors hover:border-white/[0.22] hover:text-[#F2F7F4] whitespace-nowrap shrink-0"
                  >
                    <Download className="h-3.5 w-3.5" aria-hidden="true" />
                    Save QR
                  </button>
                </div>
              </div>

              {/* Right QR Pass Matrix */}
              <div className="flex shrink-0 flex-col items-center gap-2 border-t border-white/[0.07] pt-4 sm:border-t-0 sm:border-l sm:pl-5 sm:pt-0">
                <div className={isRedeemed ? 'opacity-45 grayscale' : ''}>
                  <CouponQrSvg
                    payload={payload}
                    label={`${coupon.participantName} ${coupon.mealCategory}`}
                  />
                </div>
                <span className="font-mono text-[10px] tracking-wider text-[#7C8C84]">
                  {coupon.couponCode}
                </span>
              </div>
            </article>
          );
        })}
      </div>

      {/* Clear Scanning & Redemption Instructions */}
      <div className="border-t border-white/[0.08] pt-6">
        <h4 className="font-display text-base font-semibold text-[#F4F8F6]">
          Scanning & Redemption Instructions
        </h4>
        <ol className="mt-4 grid grid-cols-1 gap-5 text-sm text-[#A5B4AC] md:grid-cols-3">
          <li className="space-y-1.5">
            <div className="font-mono text-xs text-emerald-300">Step 01</div>
            <div className="font-medium text-[#E8F1EC]">Select Participant Pass</div>
            <p className="text-xs leading-relaxed text-[#8B9B92]">
              Filter by your name and the active meal window, or save the SVG QR pass to your
              device before heading to the hospitality lounge.
            </p>
          </li>
          <li className="space-y-1.5">
            <div className="font-mono text-xs text-emerald-300">Step 02</div>
            <div className="font-medium text-[#E8F1EC]">Present at Designated Counter</div>
            <p className="text-xs leading-relaxed text-[#8B9B92]">
              Increase screen brightness at the counter and show your unique QR alongside your
              IGNITE 2.0 finalist lanyard for instant verification.
            </p>
          </li>
          <li className="space-y-1.5">
            <div className="font-mono text-xs text-emerald-300">Step 03</div>
            <div className="font-medium text-[#E8F1EC]">Single-Use Confirmation</div>
            <p className="text-xs leading-relaxed text-[#8B9B92]">
              Each meal pass is valid for one redemption per participant. Contact the Hospitality
              Help Desk in Section 06 for any dietary or scanning issues.
            </p>
          </li>
        </ol>
      </div>
    </div>
  );
};
