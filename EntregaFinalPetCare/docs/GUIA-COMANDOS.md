# Guía de comandos · Llevar `EntregaFinalPetCare` al repositorio `Proyecto_PetCare`

La carpeta `pet-care-web/` (prototipo ya calificado) **no se toca**. Todo el código nuevo vive en una carpeta hermana:

```
Proyecto_PetCare/
├── Documentacion/
├── pet-care-web/            ← prototipo anterior (no se modifica)
└── EntregaFinalPetCare/     ← NUEVO: esta entrega
```

> Reemplaza `C:\Users\TU_USUARIO\Documents\Proyecto_PetCare` por la ruta real de tu repositorio local y `Downloads` por la carpeta donde guardaste el `.zip`.

---

## 1. Preparar el repositorio

**Windows (PowerShell)**
```powershell
cd C:\Users\TU_USUARIO\Documents\Proyecto_PetCare
git checkout main
git pull origin main
git checkout -b feature/entrega-final      # rama de trabajo (Git Flow)
```

**macOS / Linux / Git Bash**
```bash
cd ~/Documents/Proyecto_PetCare
git checkout main
git pull origin main
git checkout -b feature/entrega-final
```

## 2. Crear la carpeta con el código nuevo

El archivo `EntregaFinalPetCare.zip` ya trae la carpeta `EntregaFinalPetCare/` adentro. Descomprímelo en la **raíz** del repo:

**Windows (PowerShell)**
```powershell
Expand-Archive -Path "$HOME\Downloads\EntregaFinalPetCare.zip" -DestinationPath . -Force
dir EntregaFinalPetCare        # debe mostrar package.json, server, src, Iniciar-PetCare.bat…
```

**macOS / Linux / Git Bash**
```bash
unzip ~/Downloads/EntregaFinalPetCare.zip -d .
ls EntregaFinalPetCare
```

*(Alternativa manual: crea la carpeta con `mkdir EntregaFinalPetCare` y copia dentro el contenido del zip.)*

## 3. Copiar las imágenes del prototipo

Las imágenes no viajan en el zip (son las mismas del prototipo). Cópialas desde `pet-care-web/img`:

**Windows (PowerShell)**
```powershell
Copy-Item -Path "pet-care-web\img\*" -Destination "EntregaFinalPetCare\public\img\" -Recurse -Force
```

**macOS / Linux / Git Bash**
```bash
cp -r pet-care-web/img/* EntregaFinalPetCare/public/img/
```

Si tu proyecto web anterior (con Clerk) tenía más imágenes en `public/img/`, cópialas también. Los nombres esperados están en `docs/GUIA-IMAGENES.md`; si falta alguna, la app muestra un recuadro punteado con el nombre en lugar de romperse.

## 4. (Opcional) Usar tu Clerk real

Sin este paso la app funciona en **modo demostración**. Para usar Clerk:

```powershell
cd EntregaFinalPetCare
Copy-Item .env.example .env        # macOS/Linux: cp .env.example .env
notepad .env                       # pega VITE_CLERK_PUBLISHABLE_KEY=pk_test_...
```

Si ya tenías un `.env` en tu proyecto web anterior, puedes copiarlo tal cual. El archivo `.env` **nunca** se sube a GitHub (está en `.gitignore`).

## 5. Instalar, probar y ejecutar

```bash
cd EntregaFinalPetCare
npm install          # una sola vez
npm test             # 173 pruebas (153 frontend + 20 backend)
npm start            # abre http://localhost:4173
```

En Windows también puedes hacer doble clic en `EntregaFinalPetCare\Iniciar-PetCare.bat`.

## 6. Subir al repositorio

```bash
cd ..                                   # vuelve a la raíz de Proyecto_PetCare
git status                              # revisa: NO deben aparecer node_modules, dist, .env ni server/data/db.json
git add EntregaFinalPetCare
git commit -m "feat: entrega final PetCare - 7 HU, backend simulado y ejecutable"
git push -u origin feature/entrega-final
```

Luego integra a `develop`/`main` con un Pull Request en GitHub, o directamente:

```bash
git checkout main
git merge --no-ff feature/entrega-final -m "merge: entrega final PetCare"
git push origin main
```

## 7. Comprobación rápida (lo que verá el docente)

```bash
git clone https://github.com/TU_USUARIO/Proyecto_PetCare.git
cd Proyecto_PetCare/EntregaFinalPetCare
npm install
npm start
```

Recorrido sugerido: Registrarse → copiar el código del recuadro azul → registrar la mascota → Home (filtrar veterinarias) → Alimento (ordenar y añadir al carrito) → Transporte (Solicitar) → Recordatorios (agregar con hora y lugar) → Salir → Ingresar con el mismo correo (los datos siguen ahí) → ¿Olvidaste tu contraseña?

## Problemas frecuentes

| Mensaje | Solución |
|---|---|
| `node no se reconoce…` | Instala Node.js 22 LTS y abre una terminal nueva. |
| `Se requiere Node.js 22 o superior` | Actualiza Node (`nvm install 22 && nvm use 22`). |
| `El puerto 4173 ya está en uso` | Cierra la otra ventana de PetCare o ejecuta `set PORT=4180 && npm start` (Windows) / `PORT=4180 npm start`. |
| Recuadros punteados en vez de imágenes | Falta el paso 3. |
| Quiero empezar con datos limpios | `npm run reset-data` |
| PowerShell bloquea `npm` (scripts deshabilitados) | `Set-ExecutionPolicy -Scope CurrentUser RemoteSigned` o usa el `.bat`. |
