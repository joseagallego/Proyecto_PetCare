/**
 * RUTAS DE IMÁGENES DE PETCARE (único archivo a editar).
 *
 * Las imágenes se suben a la carpeta `public/img/` del repositorio y se sirven como `/img/<archivo>`.
 * Si subes una imagen con otro nombre o la alojas en otra URL, cambia solo la línea correspondiente.
 * La guía docs/GUIA-IMAGENES.md indica la línea exacta de cada imagen.
 * Mientras una imagen no exista, la interfaz muestra un recuadro punteado con la ruta esperada.
 */
export const IMAGES = {
  // --- Marca y navegación ---
  logo: '/img/logo-petcare.png',
  homeIcon: '/img/icono-home.png',
  defaultAvatar: '/img/avatar-jose.png',
  // --- Ilustraciones de las pantallas de acceso ---
  loginIllustration: '/img/ilustracion-login.png',
  registerIllustration: '/img/ilustracion-registro.png',
  recoverIllustration: '/img/ilustracion-recuperar.png',
  petIllustration: '/img/ilustracion-mascota.png',
  // --- Veterinarias (Home) ---
  vetsMap: '/img/mapa-veterinarias.png',
  vetPerritos: '/img/vet-perritos.jpg',
  vetMascoticas: '/img/vet-mascoticas.png',
  vetGeneric: '/img/vet-mascoticas.png',
  // --- Alimento de mascotas ---
  foodBowl: '/img/plato-alimento.png',
  cartIcon: '/img/icono-carrito.png',
  foodPremium: '/img/alimento-premium.png',
  foodBarf: '/img/alimento-barf.jpeg',
  foodVeggies: '/img/alimento-verduras.svg',
  foodCat: '/img/alimento-premium.png',
  // --- Transporte ---
  vanIcon: '/img/van-icon.svg',
  motoImage: '/img/vehiculo-moto.png',
  driverAvatar: '/img/conductor.png',
  // --- Recordatorios ---
  remindersBanner: '/img/vet-mascoticas.png',
} as const;

export type ImageKey = keyof typeof IMAGES;
