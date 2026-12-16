import "server-only";
import { redirect } from "next/navigation";
import { sessionClient } from "./supabase/server";

/** Devuelve un cliente con la sesión del admin; si no es admin, vuelve al login. */
export async function requireAdmin() {
  const sb = await sessionClient();
  const { data: { user } } = await sb.auth.getUser();
  if (!user) redirect("/admin/login");
  const { data } = await sb.rpc("is_admin");
  if (data !== true) redirect("/admin/login?e=sin-permiso");
  return sb;
}
