import type { Metadata } from "next";
import { SeccionPage } from "@/components/SeccionPage";

export const metadata: Metadata = { title: "Preguntas frecuentes", description: "Horario, cómo llegar, tortas y encargos: las respuestas de Sabor Rural." };

export default function Page() {
  return <SeccionPage actual="/preguntas" keys={["faq"]} js={[]} />;
}
