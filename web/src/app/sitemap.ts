import type { MetadataRoute } from "next";
const SITE = process.env.NEXT_PUBLIC_SITE_URL ?? "https://sabor-rural-web-redes8.vercel.app";
export default function sitemap(): MetadataRoute.Sitemap {
  return ["", "/carta", "/tortas", "/kuchen", "/gift-cards", "/talleres", "/novios", "/cookies", "/cafe", "/galeria", "/visitanos", "/preguntas"].map((p) => ({ url: SITE + p, changeFrequency: p === "/carta" ? "daily" : "weekly", priority: p === "" ? 1 : 0.8 }));
}
