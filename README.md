# Despensa inteligente

Prototipo web responsive en HTML, CSS y JavaScript. Incluye:
- Inicio con Desayuno, Almuerzo, Cena y Merienda.
- Inventario editable con disponibilidad Sí/No y guardado automático local.
- Recetas Normales y Vegetarianas, filtradas por ingredientes principales disponibles; los acompañamientos opcionales no bloquean una receta.
- Detalle de ingredientes, porciones y preparación.
- Paleta morada y blanca.

## Probar localmente
Abre `index.html` en el navegador. En esta primera versión el inventario se guarda en el almacenamiento local del navegador, por lo que todavía NO se sincroniza entre familiares ni dispositivos.

## Publicar y sincronizar
1. Crea un proyecto en Supabase.
2. Ejecuta `supabase.sql` en SQL Editor.
3. Habilita Realtime para `pantry_items`.
4. Configura la URL y la clave pública `anon` del proyecto en la integración JavaScript.
5. Publica estos archivos en un repositorio GitHub y activa GitHub Pages.

**Importante:** la modalidad sin usuarios ni contraseñas implica que cualquiera que acceda al enlace público puede modificar o borrar la despensa. No coloques información privada en la aplicación.

## Alcance nutricional
Las recetas de ejemplo usan opciones y porciones que aparecen en el plan nutricional compartido. Las notas FODMAP son advertencias de tolerancia, no una clasificación clínica ni garantía de compatibilidad. Revisa las cantidades y tolerancias con la nutricionista antes de ampliar el recetario.
