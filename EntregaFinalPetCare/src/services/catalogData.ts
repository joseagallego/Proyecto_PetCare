import { IMAGES } from '../styles/assets';
import type { FoodProduct, TransportOption, Veterinary } from '../types';

/** Datos de demostración del MVP (Pereira). Se reemplazan por la API FastAPI en el módulo de backend. */
export const VETERINARIES: Veterinary[] = [
  { id: 'vet-perritos', name: 'Clínica Veterinaria "Perritos"', rating: 4.5, distanceKm: 2.3, opensAt: '08:00', closesAt: '17:00', open24h: false, openWeekends: false, consultPrice: 45000, address: 'Cra. 8 #20-15, Pereira', phone: '606 335 1200', lat: 4.8133, lng: -75.6961, image: IMAGES.vetPerritos },
  { id: 'vet-mascoticas', name: 'Clínica Veterinaria "Mascoticas"', rating: 4.3, distanceKm: 2.3, opensAt: '08:00', closesAt: '18:00', open24h: false, openWeekends: true, consultPrice: 55000, address: 'Av. Circunvalar #5-40, Pereira', phone: '606 340 2211', lat: 4.8087, lng: -75.6906, image: IMAGES.vetMascoticas },
  { id: 'vet-huellitas', name: 'Hospital Veterinario "Huellitas 24h"', rating: 4.7, distanceKm: 5.8, opensAt: '00:00', closesAt: '23:59', open24h: true, openWeekends: true, consultPrice: 85000, address: 'Calle 14 #25-60, Pereira', phone: '606 321 9090', lat: 4.8058, lng: -75.7105, image: IMAGES.vetGeneric },
  { id: 'vet-cuba', name: 'Veterinaria "Cuba Pets"', rating: 4.1, distanceKm: 7.4, opensAt: '09:00', closesAt: '19:00', open24h: false, openWeekends: true, consultPrice: 40000, address: 'Av. de las Américas #70-10, Pereira', phone: '606 330 4545', lat: 4.7966, lng: -75.7372, image: IMAGES.vetGeneric },
  { id: 'vet-dosquebradas', name: 'Centro Veterinario "Dosquebradas"', rating: 4.4, distanceKm: 12.5, opensAt: '07:00', closesAt: '20:00', open24h: false, openWeekends: false, consultPrice: 70000, address: 'Av. Simón Bolívar #36-20, Dosquebradas', phone: '606 332 7788', lat: 4.8338, lng: -75.6728, image: IMAGES.vetGeneric },
];

export const FOODS: FoodProduct[] = [
  { id: 'food-premium', name: 'Premium Dog', description: 'Premium Dog, perros adultos 15 kgms roscas pequeñas, lleva bonus un rascador gratis', petType: 'perro', price: 80000, rating: 4.0, image: IMAGES.foodPremium },
  { id: 'food-barf', name: 'Barf', description: 'Barf, perros adultos 10 kgms. Debe mantenerse congelado', petType: 'perro', price: 70000, rating: 4.0, image: IMAGES.foodBarf },
  { id: 'food-veggies', name: 'Verduras Dog', description: 'Verduras Dog, perros adultos 15 kgms roscas pequeñas, alimento a base de verduras para fortalecer su digestión', petType: 'perro', price: 60000, rating: 4.0, image: IMAGES.foodVeggies },
  { id: 'food-cat-salmon', name: 'Cat Salmón', description: 'Cat Salmón, gatos adultos 7 kgms, croquetas con omega 3 para pelaje brillante', petType: 'gato', price: 65000, rating: 4.5, image: IMAGES.foodCat },
  { id: 'food-cat-kitten', name: 'Kitten Mix', description: 'Kitten Mix, gatitos 3 kgms, fórmula de crecimiento con DHA', petType: 'gato', price: 42000, rating: 4.2, image: IMAGES.foodCat },
];

export const TRANSPORT_OPTIONS: TransportOption[] = [
  { id: 'tr-van-luis', driverName: 'Luis Bermudez', vehicle: 'van', description: 'Luis Bermudez (vehículo van) adaptado para mascotas con guacal', priceFrom: 25000, rating: 4.8, amenities: ['Aire Acondicionado', 'Guacal', 'cobijas', 'botiquín'], driverImage: IMAGES.driverAvatar, vehicleImage: IMAGES.vanIcon },
  { id: 'tr-moto-luis', driverName: 'Luis Bermudez', vehicle: 'moto', description: 'Luis Bermudez (motocicleta) adaptado para mascotas con guacal', priceFrom: 10000, rating: 4.8, amenities: ['Guacal'], driverImage: IMAGES.driverAvatar, vehicleImage: IMAGES.motoImage },
  { id: 'tr-van-carla', driverName: 'Carla Ríos', vehicle: 'van', description: 'Carla Ríos (vehículo van) con espacio para dos guacales grandes', priceFrom: 30000, rating: 4.9, amenities: ['Aire Acondicionado', 'Guacal', 'cobijas'], driverImage: IMAGES.driverAvatar, vehicleImage: IMAGES.vanIcon },
  { id: 'tr-moto-andres', driverName: 'Andrés Mejía', vehicle: 'moto', description: 'Andrés Mejía (motocicleta) para mascotas pequeñas con guacal', priceFrom: 12000, rating: 4.6, amenities: ['Guacal'], driverImage: IMAGES.driverAvatar, vehicleImage: IMAGES.motoImage },
  { id: 'tr-van-sofia', driverName: 'Sofía Arango', vehicle: 'van', description: 'Sofía Arango (vehículo van) traslado sin guacal, mascota acompañada', priceFrom: 28000, rating: 4.7, amenities: ['Aire Acondicionado', 'cobijas', 'botiquín'], driverImage: IMAGES.driverAvatar, vehicleImage: IMAGES.vanIcon },
];
