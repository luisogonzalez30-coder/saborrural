import type { Metadata } from "next";
import { SeccionPage } from "@/components/SeccionPage";

export const metadata: Metadata = { title: "Nuestro trabajo", description: "Galería de tortas, tartas y cookies hechas a mano en Sabor Rural, Licantén." };

export default function Page() {
  return <SeccionPage actual="/galeria" keys={["trabajo"]} js={["encargo"]} />;
}
