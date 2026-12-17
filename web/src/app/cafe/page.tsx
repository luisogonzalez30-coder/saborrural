import type { Metadata } from "next";
import { SeccionPage } from "@/components/SeccionPage";

export const metadata: Metadata = { title: "Nuestro café", description: "Café de especialidad preparado al momento en Sabor Rural, Ruta J-60 km 95, Licantén." };

export default function Page() {
  return <SeccionPage actual="/cafe" keys={["cafe"]} js={[]} />;
}
