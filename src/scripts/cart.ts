// ============================================
// CARRITO DE COMPRAS - LAS ACACIAS COFFEE FARM
// ============================================
// Sistema de carrito con persistencia en localStorage
// y eventos personalizados para actualizar la UI

import type { Product } from '../data/products';
import { getProductById, formatPrice } from '../data/products';
import { buildWhatsAppURL } from '../data/contacto';
import type { Lang } from '../i18n';
import { ui } from '../i18n/ui';

// Re-exportados para que CartModal y WhatsAppModal sigan importándolos desde aquí
export { buildWhatsAppURL, formatPrice };

// ============================================
// TYPES
// ============================================

export interface CartItem {
  productId: string;
  quantity: number;
  product?: Product; // Información del producto (se hidrata al leer)
}

export interface Cart {
  items: CartItem[];
  customerName?: string;
  updatedAt?: number; // Último cambio (ms): de aquí sale la caducidad
}

// ============================================
// CONSTANTES
// ============================================

const CART_STORAGE_KEY = 'las-acacias-cart';
// El número de WhatsApp vive en src/data/contacto.ts

// El carrito se vacía (nombre incluido) tras este tiempo sin cambios
const CART_TTL_MS = 60 * 60 * 1000; // 1 hora

// Evento personalizado para notificar cambios en el carrito
export const CART_UPDATED_EVENT = 'cart:updated';

// Se emite además de cart:updated cuando el carrito caduca
export const CART_EXPIRED_EVENT = 'cart:expired';

// ============================================
// FUNCIONES PRINCIPALES
// ============================================

/**
 * Tiempo que le queda al carrito antes de caducar (0 o menos: ya caducó).
 * Un carrito sin fecha, de antes de que existiera la caducidad, se da por caducado.
 */
function getTimeLeft(cart: Cart): number {
  return (cart.updatedAt ?? 0) + CART_TTL_MS - Date.now();
}

/**
 * Obtener el carrito actual desde localStorage.
 * Si ya caducó, lo borra y avisa a la UI.
 */
export function getCart(): Cart {
  if (typeof window === 'undefined') {
    return { items: [] };
  }

  try {
    const storedCart = localStorage.getItem(CART_STORAGE_KEY);
    if (!storedCart) {
      return { items: [] };
    }

    const cart: Cart = JSON.parse(storedCart);

    if (getTimeLeft(cart) <= 0) {
      // Se borra antes de avisar: los listeners vuelven a leer el carrito
      localStorage.removeItem(CART_STORAGE_KEY);
      window.dispatchEvent(new CustomEvent(CART_EXPIRED_EVENT));
      window.dispatchEvent(new CustomEvent(CART_UPDATED_EVENT, {
        detail: { items: [] }
      }));
      return { items: [] };
    }
    
    // Hidratar los items con la información del producto
    cart.items = cart.items.map(item => ({
      ...item,
      product: getProductById(item.productId)
    })).filter(item => item.product !== undefined); // Filtrar productos que ya no existen

    return cart;
  } catch (error) {
    console.error('Error al leer el carrito:', error);
    return { items: [] };
  }
}

/**
 * Guardar el carrito en localStorage
 */
function saveCart(cart: Cart): void {
  if (typeof window === 'undefined') return;

  try {
    // Guardar solo los datos necesarios (sin la referencia completa al producto)
    const cartToSave: Cart = {
      items: cart.items.map(item => ({
        productId: item.productId,
        quantity: item.quantity
      })),
      customerName: cart.customerName,
      updatedAt: Date.now()
    };

    localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(cartToSave));
    
    // Disparar evento personalizado
    window.dispatchEvent(new CustomEvent(CART_UPDATED_EVENT, { 
      detail: getCart() 
    }));
  } catch (error) {
    console.error('Error al guardar el carrito:', error);
  }
}

/**
 * Agregar un producto al carrito o actualizar su cantidad
 */
export function addToCart(productId: string, quantity: number = 1): void {
  const cart = getCart();
  const existingItem = cart.items.find(item => item.productId === productId);

  if (existingItem) {
    existingItem.quantity += quantity;
  } else {
    cart.items.push({ productId, quantity });
  }

  saveCart(cart);
}

/**
 * Actualizar la cantidad de un producto en el carrito
 */
export function updateCartItemQuantity(productId: string, quantity: number): void {
  if (quantity <= 0) {
    removeFromCart(productId);
    return;
  }

  const cart = getCart();
  const item = cart.items.find(item => item.productId === productId);

  if (item) {
    item.quantity = quantity;
    saveCart(cart);
  }
}

/**
 * Eliminar un producto del carrito
 */
export function removeFromCart(productId: string): void {
  const cart = getCart();
  cart.items = cart.items.filter(item => item.productId !== productId);
  saveCart(cart);
}

/**
 * Vaciar completamente el carrito
 */
export function clearCart(): void {
  saveCart({ items: [] });
}

/**
 * Obtener el número total de items en el carrito
 */
export function getCartCount(): number {
  const cart = getCart();
  return cart.items.reduce((total, item) => total + item.quantity, 0);
}

/**
 * Calcular el total del carrito
 */
export function getCartTotal(): number {
  const cart = getCart();
  return cart.items.reduce((total, item) => {
    const product = getProductById(item.productId);
    return total + (product ? product.precio * item.quantity : 0);
  }, 0);
}

/**
 * Guardar el nombre del cliente
 */
export function setCustomerName(name: string): void {
  const cart = getCart();
  cart.customerName = name.trim();
  saveCart(cart);
}

/**
 * Obtener el nombre del cliente
 */
export function getCustomerName(): string {
  const cart = getCart();
  return cart.customerName || '';
}

/**
 * Vaciar el carrito a tiempo aunque la página siga abierta.
 * Se llama una sola vez por página.
 */
export function watchCartExpiry(): void {
  let timer: number | undefined;

  const schedule = () => {
    window.clearTimeout(timer);
    const cart = getCart();
    // Sin fecha no hay nada guardado
    if (cart.updatedAt === undefined) return;
    timer = window.setTimeout(schedule, getTimeLeft(cart));
  };

  window.addEventListener(CART_UPDATED_EVENT, schedule);

  // En segundo plano los temporizadores se frenan: se revisa al volver
  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'visible') schedule();
  });

  // Cambios hechos en otra pestaña (la clave es null si se borró todo)
  window.addEventListener('storage', (e) => {
    if (e.key === CART_STORAGE_KEY || e.key === null) {
      window.dispatchEvent(new CustomEvent(CART_UPDATED_EVENT, {
        detail: getCart()
      }));
    }
  });

  schedule();
}

// ============================================
// FUNCIONES DE WHATSAPP
// ============================================

/**
 * Generar mensaje formateado para WhatsApp, en el idioma de la página
 */
export function generateWhatsAppMessage(customerName?: string, lang: Lang = 'es'): string {
  const cart = getCart();
  const t = ui[lang];
  const name = customerName || cart.customerName || t.pedido.clientePorDefecto;

  if (cart.items.length === 0) {
    return '';
  }

  let message = `${t.pedido.saludo(name)}\n\n`;

  // Agregar cada producto
  cart.items.forEach(item => {
    const product = getProductById(item.productId);
    if (product) {
      const subtotal = product.precio * item.quantity;
      const tipo = t.producto.tipo[product.tipo].toLowerCase();
      message += `• ${product.nombre[lang]} (${tipo}) x${item.quantity} - ${formatPrice(subtotal, lang)}\n`;
    }
  });

  // Agregar total
  const total = getCartTotal();
  message += `\n*${t.pedido.total}: ${formatPrice(total, lang)}*\n\n`;
  message += t.pedido.gracias;

  return message;
}

/**
 * Obtener URL de WhatsApp con mensaje pre-formateado
 */
export function getWhatsAppURL(customerName?: string): string {
  return buildWhatsAppURL(generateWhatsAppMessage(customerName));
}

/**
 * Abrir WhatsApp en nueva ventana
 */
export function openWhatsApp(customerName?: string): void {
  const url = getWhatsAppURL(customerName);
  window.open(url, '_blank');
}

/**
 * Copiar mensaje al portapapeles
 */
export async function copyMessageToClipboard(customerName?: string): Promise<boolean> {
  try {
    const message = generateWhatsAppMessage(customerName);
    await navigator.clipboard.writeText(message);
    return true;
  } catch (error) {
    console.error('Error al copiar al portapapeles:', error);
    return false;
  }
}

// ============================================
// VALIDACIÓN
// ============================================

export interface ValidationResult {
  isValid: boolean;
  errors: string[];
}

/**
 * Validar que el carrito y los datos estén completos para enviar
 */
export function validateCheckout(customerName: string, lang: Lang = 'es'): ValidationResult {
  const errors: string[] = [];
  const cart = getCart();
  const t = ui[lang].pedido;

  // Validar nombre del cliente
  if (!customerName || customerName.trim().length === 0) {
    errors.push(t.errorNombre);
  }

  // Validar que haya productos en el carrito
  if (cart.items.length === 0) {
    errors.push(t.errorVacio);
  }

  return {
    isValid: errors.length === 0,
    errors
  };
}
