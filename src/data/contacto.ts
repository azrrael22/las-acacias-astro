// ============================================
// CONTACTO — Las Acacias Coffee Farm
// ============================================
// Módulo puro (sin acceso al DOM): se puede importar tanto en el
// frontmatter de las páginas como en los scripts del cliente.
// Los datos del negocio alimentan el footer y el JSON-LD (src/data/schema.ts):
// si cambian, cambian en los dos sitios a la vez.

export const WHATSAPP_NUMBER = '573175336091'; // ← EDITAR NÚMERO DE WHATSAPP AQUÍ

/**
 * Construir URL de WhatsApp para un mensaje dado (por defecto, al número principal)
 */
export function buildWhatsAppURL(message: string, numero: string = WHATSAPP_NUMBER): string {
  return `https://wa.me/${numero}?text=${encodeURIComponent(message)}`;
}

/** Datos del negocio. Usa siempre el mismo nombre que en Google, Instagram y Facebook */
export const NEGOCIO = {
  nombre: 'Las Acacias Coffee Farm',
  nombreAlterno: 'Finca Las Acacias',
  direccion: {
    finca: 'Finca Las Acacias',
    vereda: 'Vereda Palestina',
    municipio: 'Salento',
    departamento: 'Quindío',
    pais: 'Colombia',
    codigoPais: 'CO',
  },
  /** Teléfonos con WhatsApp, sin '+' ni espacios; el primero es el de pedidos y preguntas */
  telefonos: [WHATSAPP_NUMBER, '573104638585'],
  /** Coffee Tour: todos los días, sin reserva */
  horario: { abre: '09:00', cierra: '16:00' },
  /** Coffee Tour: precio por persona en COP, desde los 7 años (los menores de 7 entran gratis;
   *  ese texto está en src/i18n/inicio.ts) */
  tour: { precio: 42000 }, // ← EDITAR PRECIO DEL TOUR AQUÍ
  instagram: { url: 'https://instagram.com/las_acacias_coffee_farm', usuario: '@las_acacias_coffee_farm' },
  facebook: { url: 'https://facebook.com/LasAcaciasCoffee', nombre: 'Las Acacias Coffee' },
  /** Ficha de Google Business Profile: coordenadas de la finca y enlace de la ficha en Google Maps.
   *  Los usa src/data/schema.ts (`geo`, `hasMap` y `sameAs`) */
  googleMaps: {
    lat: 4.6235581,
    lng: -75.5892009,
    url: 'https://maps.app.goo.gl/6EqsnjaFACkDRxz97',
  },
} as const;

/** '573175336091' → '+57 317 533 6091' (móviles de Colombia) */
export function formatTelefono(numero: string): string {
  return `+${numero.slice(0, 2)} ${numero.slice(2, 5)} ${numero.slice(5, 8)} ${numero.slice(8)}`;
}

/** Chat de WhatsApp sin mensaje prellenado */
export function whatsAppChatURL(numero: string): string {
  return `https://wa.me/${numero}`;
}
