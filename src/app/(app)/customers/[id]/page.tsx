"use client";

import { useParams } from "next/navigation";
import { PartyDetailPage } from "@/components/parties";

export default function Page() {
  const { id } = useParams<{ id: string }>();
  return <PartyDetailPage kind="customers" id={id} />;
}
