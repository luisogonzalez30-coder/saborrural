import { waLink } from "@/lib/format";

/** Botón flotante de consultas. Los pedidos se hacen en la web; WhatsApp es para dudas y diseños especiales. */
export function WhatsAppFab({ phone }: { phone: string }) {
  return (
    <a className="fab" href={waLink(phone, "Hola Sabor Rural, tengo una consulta.")} aria-label="Consultas por WhatsApp" target="_blank" rel="noopener noreferrer">
      <svg viewBox="0 0 24 24" width="24" height="24" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M4 20l1.4-4.2A8 8 0 1 1 8.300 18.700L4 20z" /><path d="M9 9.500c.3 2.500 2.500 4.700 5.200 5.300l1.300-1.400-2-1-.9.800c-1-.5-1.700-1.200-2.200-2.200l.8-.9-1-2L9 9.500z" fill="currentColor" stroke="none" />
      </svg>
      <span>WhatsApp</span>
    </a>
  );
}
