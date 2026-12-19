import type { Metadata } from "next";
import { RecyclingChat } from "@/components/ai-integration/recycling-chat";
import Footer from "@/components/footer";

export const metadata: Metadata = {
  title: "Recycling Assistant | Wastoria",
  description: "Ask Wastoria's assistant about waste categories, recycling and collection.",
};

export default function AssistantPage() {
  return <><RecyclingChat /><Footer /></>;
}
