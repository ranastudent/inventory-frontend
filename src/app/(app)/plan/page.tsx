"use client";

import { useApi } from "@/lib/hooks";
import { useI18n } from "@/lib/i18n";
import { LIMIT_KEYS, LIMIT_LABEL, usageOf, usedShare, type MyPlan, type PlanInfo, FEATURE_LABEL } from "@/lib/plan";
import { Alert, Badge, Card, cn, ErrorBox, PageHeader, Spinner } from "@/components/ui";

export default function PlanPage() {
  const { t, d, date, money } = useI18n();
  const { data: mine, error, reload } = useApi<MyPlan>("/api/plan");
  const { data: plans } = useApi<PlanInfo[]>("/api/plans");

  if (error) return <ErrorBox error={error} onRetry={reload} />;
  if (!mine) return <Spinner />;
  const contact = mine.upgradeContact;
  const contactText = !contact ? "" : typeof contact === "string" ? contact : [contact.text, contact.phone, contact.whatsapp, contact.email].filter(Boolean).join(" · ");
  const lim = (v: number | null | undefined) => (v === null || v === undefined ? t("Unlimited") : d(v));

  return (
    <div className="space-y-4">
      <PageHeader title={t("Subscription")} subtitle={t("Your plan, its limits and how much you have used")} />
      {mine.expired && <Alert tone="amber">{t("Your paid plan has expired, so the FREE limits apply until it is renewed.")}</Alert>}
      <Card
        title={t("Current plan")}
        actions={
          <span className="flex items-center gap-2">
            <Badge tone="emerald">{mine.effectivePlan}</Badge>
            {mine.planExpiresAt && (
              <span className="text-xs text-slate-500">
                {t("Valid until")} {date(mine.planExpiresAt)}
              </span>
            )}
          </span>
        }
      >
        <div className="grid gap-3 md:grid-cols-2">
          {LIMIT_KEYS.map((k) => {
            const used = usageOf(mine, k);
            const limit = mine.limits[k];
            const share = usedShare(used, limit);
            return (
              <div key={k} data-testid={`usage-${k}`}>
                <div className="flex justify-between text-sm">
                  <span>{t(LIMIT_LABEL[k])}</span>
                  <span className="tabular-nums text-slate-600">
                    {d(used)} / {lim(limit)}
                  </span>
                </div>
                <div className="mt-1 h-2 rounded-full bg-slate-100">
                  <div
                    className={cn("h-2 rounded-full", share === null ? "bg-emerald-300" : share >= 1 ? "bg-rose-500" : share >= 0.8 ? "bg-amber-500" : "bg-emerald-500")}
                    style={{ width: `${share === null ? 8 : Math.max(2, share * 100)}%` }}
                  />
                </div>
              </div>
            );
          })}
        </div>
      </Card>
      {plans && (
        <div className="grid gap-3 md:grid-cols-3">
          {plans.map((p) => (
            <Card key={p.id} className={p.id === mine.effectivePlan ? "ring-2 ring-emerald-500" : ""} title={p.name}>
              <p className="text-2xl font-bold">
                {p.priceBdtPerMonth ? money(p.priceBdtPerMonth) : t("Free")}
                {p.priceBdtPerMonth ? <span className="text-sm font-normal text-slate-500"> / {t("month")}</span> : null}
              </p>
              <ul className="mt-3 space-y-1 text-sm text-slate-600">
                {LIMIT_KEYS.map((k) => (
                  <li key={k} className="flex justify-between gap-2">
                    <span>{t(LIMIT_LABEL[k])}</span>
                    <b className="tabular-nums">{lim(p.limits[k])}</b>
                  </li>
                ))}
              </ul>
              {!!p.features?.length && (
                <ul className="mt-3 space-y-0.5 border-t border-slate-100 pt-2 text-sm text-slate-600">
                  {p.features.map((f) => (
                    <li key={f}>✓ {t(FEATURE_LABEL[f] ?? f)}</li>
                  ))}
                </ul>
              )}
              {p.id === mine.effectivePlan && <p className="mt-3 text-sm font-medium text-emerald-700">✓ {t("Your plan")}</p>}
            </Card>
          ))}
        </div>
      )}
      <Alert tone="sky">
        {t("To upgrade, contact us")}
        {contactText ? `: ${contactText}` : "."}
      </Alert>
    </div>
  );
}
