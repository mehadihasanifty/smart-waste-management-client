import type { Metadata } from "next";
import { OperatorProfile } from "@/components/dashboard/operator/operator-profile";

export const metadata: Metadata = { title: "Operator Profile | Wastoria" };

export default function OperatorProfilePage() {
  return <OperatorProfile />;
}
