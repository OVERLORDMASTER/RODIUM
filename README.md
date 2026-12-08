# RODIUM

Catálogo estático de perfumes para RODIUM, construido con HTML, CSS y JavaScript puro.

## Qué incluye

- 403 perfumes consolidados desde los dos catálogos entregados.
- Categorías Dama, Caballero y Unisex.
- Perfumes agrupados por marca dentro de cada categoría.
- Buscador por nombre o marca.
- Botón `+` junto a cada perfume.
- Carrito flotante inferior con cantidades y eliminación.
- Pedido por WhatsApp al número configurado `04245192867`.
- Persistencia local del carrito en el navegador.

## Abrir localmente

Como usa módulos JavaScript, sírvelo con cualquier servidor estático desde esta carpeta:

```powershell
python -m http.server 4173
```

Luego abre <http://localhost:4173>.

## Verificar

```powershell
npm test
```

## Publicar en GitHub Pages

Sube el contenido de esta carpeta a la rama que uses para GitHub Pages. No necesita build ni variables de entorno. En la configuración del repositorio, selecciona GitHub Pages desde la rama y la carpeta donde se encuentre `index.html`.

## Cambiar el WhatsApp

Edita `WHATSAPP_NUMBER` en `app.js`. Debe quedar en formato internacional, sin espacios, guiones ni el signo `+`.

