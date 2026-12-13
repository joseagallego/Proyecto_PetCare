# Guía de imágenes de PetCare

Todas las rutas de imágenes de la app están en **un solo archivo**: `src/styles/assets.ts`. Ningún componente tiene rutas escritas a mano.

## Opción A (recomendada): subir con el mismo nombre

1. Sube cada imagen a la carpeta **`public/img/`** del repositorio con el nombre de la columna *Archivo esperado*.
2. No hay que tocar código: Vite sirve `public/img/logo-petcare.png` como `/img/logo-petcare.png`.
3. Ejecuta `npm run dev` y verifica que ya no aparezcan los recuadros punteados con la ruta.

```bash
# desde la raíz del repo Proyecto_PetCare
cp -r pet-care-web/img/* EntregaFinalPetCare/public/img/
git add EntregaFinalPetCare/public/img
```

## Opción B: usar otro nombre o una URL

Abre `src/styles/assets.ts`, ve a la **línea** indicada y cambia solo el texto entre comillas. Ejemplos:

```ts
logo: '/img/mi-logo-nuevo.svg',                       // archivo con otro nombre en public/img
vetsMap: 'https://storage.googleapis.com/mi-bucket/mapa.png', // imagen alojada en la nube
```

| Línea en `src/styles/assets.ts` | Clave | Archivo esperado (en `public/`) | Dónde se ve |
|---|---|---|---|
| 11 | `logo` | `img/logo-petcare.png` | Logo en Login, Registro, Mascota, Recuperar y cabecera naranja |
| 12 | `homeIcon` | `img/icono-home.png` | Botón circular "Home" inferior |
| 13 | `defaultAvatar` | `img/avatar-usuario.png` | Avatar del usuario en la cabecera (si Clerk no tiene foto) |
| 15 | `loginIllustration` | `img/ilustracion-login.png` | Fondo del formulario de Iniciar Sesión |
| 16 | `registerIllustration` | `img/ilustracion-registro.png` | Fondo de Registrarse y Verificar correo |
| 17 | `recoverIllustration` | `img/ilustracion-recuperar.png` | Fondo de Recuperar Contraseña |
| 18 | `petIllustration` | `img/ilustracion-mascota.png` | Fondo de "Cuéntanos sobre tu mascota" |
| 20 | `vetsMap` | `img/mapa-veterinarias.png` | Mapa de "Veterinarias Encontradas" (Home) |
| 21 | `vetPerritos` | `img/vet-perritos.jpg` | Foto Clínica "Perritos" |
| 22 | `vetMascoticas` | `img/vet-mascoticas.png` | Foto Clínica "Mascoticas" |
| 23 | `vetGeneric` | `img/vet-generica.png` | Foto de las demás veterinarias |
| 25 | `foodBowl` | `img/plato-alimento.png` | Plato del banner de Alimento |
| 26 | `cartIcon` | `img/icono-carrito.png` | Ícono del carrito |
| 27 | `foodPremium` | `img/alimento-premium.png` | Producto Premium Dog |
| 28 | `foodBarf` | `img/alimento-barf.jpeg` | Producto Barf |
| 29 | `foodVeggies` | `img/alimento-verduras.svg` | Producto Verduras Dog |
| 30 | `foodCat` | `img/alimento-gato.png` | Productos para gatos |
| 32 | `vanIcon` | `img/van-icon.svg` | Ícono del banner de Transporte y vehículos van |
| 33 | `motoImage` | `img/vehiculo-moto.png` | Vehículos tipo moto |
| 34 | `driverAvatar` | `img/conductor.png` | Foto de los conductores |
| 36 | `remindersBanner` | `img/vet-mascoticas.png` | Banner y tarjetas de Recordatorios |

## Notas

- Mientras falte una imagen, la app muestra un recuadro punteado con la ruta esperada (igual que el prototipo HTML), así que nunca se rompe.
- `avatar-usuario.png`, `vet-generica.png` y `alimento-gato.png` son nuevas: el prototipo no las tenía porque solo mostraba dos veterinarias y productos para perros. Puedes reutilizar una imagen existente cambiando la línea correspondiente.
- `remindersBanner` apunta a `vet-mascoticas.png`, como en `calendario.html`. Si tienes `perrito-bano.png`, cambia esa línea.
- Si cambias líneas de `assets.ts`, ejecuta `npm test` para confirmar que todo sigue pasando.
