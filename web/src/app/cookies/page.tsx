import type { Metadata } from "next";
import { SeccionPage } from "@/components/SeccionPage";

export const metadata: Metadata = { title: "Cookies", description: "Cookies de Sabor Rural en Licantén. Consulta los sabores de hoy por WhatsApp." };

export default function Page() {
  return <SeccionPage actual="/cookies" keys={["cookies"]} js={[]} />;
}
