import type { Metadata } from "next";
import { SeccionPage } from "@/components/SeccionPage";

export const metadata: Metadata = { title: "Cómo llegar", description: "Ruta J-60 km 95, Licantén. Reseñas en Google, horario y ruta en Google Maps. Pet friendly." };

export default function Page() {
  return <SeccionPage actual="/visitanos" keys={["visitanos","llegar"]} js={[]} />;
}
