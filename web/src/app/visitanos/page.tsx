import type { Metadata } from "next";
import { SeccionPage } from "@/components/SeccionPage";

export const metadata: Metadata = { title: "Cómo llegar", description: "Reseñas en Google, horario, pet friendly y ruta a Sabor Rural, Ruta J-60 km 95, Licantén." };

export default function Page() {
  return <SeccionPage actual="/visitanos" keys={["visitanos"]} js={[]} />;
}
