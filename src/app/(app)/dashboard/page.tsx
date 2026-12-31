"use client";

import { useEffect, useState } from "react";
import { api } from "@/lib/api";
import { useAuth } from "@/lib/auth";
import { Badge, Card, PageHeader } from "@/components/ui";

export default function DashboardPage() {
  const { user, business } = useAuth();
  const [db, setDb] = useState<"checking" | "ok" | "down">("checking");

  useEffect(() => {
    api("/health/db")
      .then(() => setDb("ok"))
      .catch(() => setDb("down"));
  }, []);

  return (
    <div>
      <PageHeader title={`Welcome, ${user?.name}`} subtitle={business?.name} />
      <Card title="System status">
        <p className="flex items-center gap-2 text-sm">
          Database:{" "}
          {db === "checking" ? <Badge>checking…</Badge> : db === "ok" ? <Badge tone="emerald">connected</Badge> : <Badge tone="rose">unreachable</Badge>}
        </p>
      </Card>
    </div>
  );
}
