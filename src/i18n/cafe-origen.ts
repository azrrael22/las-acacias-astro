// ============================================
// CAFÉ DE ORIGEN (tienda) — textos en español e inglés
// ============================================
// Los titulares admiten <em> para el énfasis en itálica (se pintan con set:html).
// Los nombres y descripciones de cada café viven en src/data/products.ts.

import type { Lang } from './index';

interface ContenidoCafeOrigen {
  title: string;
  description: string;
  hero: {
    rotulo: string;    // va dentro del <h1>, antes del titular: lleva la palabra clave
    titular: string[]; // una línea por <span>
    descripcion: string;
    nota: string;
  };
  productos: { rotulo: string; titulo: string };
  // Solo datos confirmados por la finca; el proceso coincide con `proceso` de src/data/products.ts
  origen: {
    rotulo: string;
    titulo: string;
    entrada: string;
    datos: { cifra: string; etiqueta: string }[];
  };
}

export const cafeOrigen = {
  es: {
    title: 'Café de Salento, Quindío · Café de origen Las Acacias',
    description: 'Café de Salento, Quindío: variedad Castillo cultivada a 1.850 m, en proceso lavado o natural y cosechada a mano. En grano o molido, con envíos a toda Colombia.',
    hero: {
      rotulo: 'Café de Salento · Quindío',
      titular: ['Café de origen', '<em>Las Acacias</em>'],
      descripcion: 'Nuestro café es 100% artesanal, cultivado y procesado a mano en nuestra finca familiar en Salento, Quindío. Cada bolsa representa el trabajo dedicado de varias generaciones y el amor por el café colombiano de altura.',
      nota: 'Coordinamos la entrega por WhatsApp',
    },
    productos: {
      rotulo: 'Presentaciones',
      titulo: 'Nuestros <em>cafés</em>',
    },
    origen: {
      rotulo: 'El origen',
      titulo: 'Café de Salento, <em>Quindío</em>',
      entrada: 'Un café del Quindío cultivado a 1.850 metros en la cordillera Central, a 3,5 km de Salento. Sembramos la variedad Castillo, recogemos cada cereza a mano y procesamos la cosecha en la finca, en lavado o natural.',
      datos: [
        { cifra: '1.850 m',  etiqueta: 'sobre el nivel del mar' },
        { cifra: 'Castillo', etiqueta: 'variedad de café' },
        { cifra: '2',        etiqueta: 'procesos: lavado y natural' },
        { cifra: '100%',     etiqueta: 'cosechado y procesado a mano' },
      ],
    },
  },

  en: {
    title: 'Coffee from Salento, Quindío · Las Acacias Coffee Farm',
    description: 'Coffee from Salento, Quindío: Castillo variety grown at 1,850 m, washed or natural process, picked by hand. Whole bean or ground, with shipping across Colombia.',
    hero: {
      rotulo: 'Coffee from Salento · Quindío',
      titular: ['Single-origin', 'coffee', '<em>from Las Acacias</em>'],
      descripcion: 'Our coffee is 100% handcrafted, grown and processed by hand on our family farm in Salento, Quindío. Every bag carries the dedicated work of several generations and a love for Colombian high-altitude coffee.',
      nota: 'We arrange delivery over WhatsApp',
    },
    productos: {
      rotulo: 'Sizes',
      titulo: 'Our <em>coffees</em>',
    },
    origen: {
      rotulo: 'The origin',
      titulo: 'Coffee from Salento, <em>Quindío</em>',
      entrada: 'Coffee from Quindío, grown at 1,850 metres in the Central Andes, 3.5 km from Salento. We grow the Castillo variety, pick every cherry by hand and process each harvest on the farm, washed or natural.',
      datos: [
        { cifra: '1,850 m',  etiqueta: 'above sea level' },
        { cifra: 'Castillo', etiqueta: 'coffee variety' },
        { cifra: '2',        etiqueta: 'processes: washed and natural' },
        { cifra: '100%',     etiqueta: 'picked and processed by hand' },
      ],
    },
  },
} satisfies Record<Lang, ContenidoCafeOrigen>;
