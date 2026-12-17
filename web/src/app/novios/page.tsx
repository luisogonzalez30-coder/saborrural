import type { Metadata } from "next";
import { SeccionPage } from "@/components/SeccionPage";

export const metadata: Metadata = { title: "Tortas de novios", description: "Tu torta de matrimonio hecha a tu gusto, desde cero, en Sabor Rural, Licantén." };

export default function Page() {
  return <SeccionPage actual="/novios" keys={["novios"]} js={["encargo"]} />;
}
