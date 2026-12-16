import { Chrome } from "./Chrome";

/** Marco común de las páginas públicas (header y footer del tema original). */
export async function Shell({ children }: { children: React.ReactNode }) {
  return <Chrome>{children}</Chrome>;
}
