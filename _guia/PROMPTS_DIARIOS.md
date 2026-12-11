# Prompts Cortos para el Día a Día (Uso Mínimo de Cuota)

Abre siempre un **chat nuevo** en Antigravity para cada tema, hoja de ejercicios o examen. Pega el prompt que corresponda adjuntando tus diapositivas o enunciados.

---

## 1. Crear un tema de teoría
```text
Crea el apuntes HTML del Tema [N] ([Título]) de [ASIGNATURA] en `[carpeta_destino]/tema_[N]_[slug].html` a partir del material adjunto.
Sigue estrictamente `_guia/REGLAS.md`, `_guia/plantillas/teoria.html` y `_guia/matices/[asignatura].md`.
No modifiques ningún otro archivo del repositorio.
```

## 2. Crear una colección de ejercicios resueltos
```text
Crea la hoja de ejercicios resueltos en `[carpeta_destino]/[nombre_archivo].html` a partir de los enunciados adjuntos.
Sigue estrictamente `_guia/REGLAS.md`, `_guia/plantillas/ejercicios.html` y `_guia/matices/[asignatura].md`.
Verifica todos los cálculos paso a paso antes de escribir el resultado final. No modifiques otros archivos.
```

## 3. Crear un examen resuelto
```text
Resuelve el examen adjunto y genera el HTML en `[carpeta_destino]/examen_[convocatoria].html`.
Sigue estrictamente `_guia/REGLAS.md`, `_guia/plantillas/examen.html` y `_guia/matices/[asignatura].md`.
Incluye las trampas típicas de cada problema y comprueba unidades y signos. No modifiques otros archivos.
```

## 4. Flujo final tras generar el HTML (0 gasto de IA)
1. Abre el `.html` generado en tu navegador y revísalo.
2. Si quieres versión PDF descargable, pulsa **Imprimir / Exportar PDF (A4)** (en ejercicios/exámenes, pulsa primero **Mostrar todas las soluciones** si quieres el PDF resuelto) y guárdalo en la misma carpeta con el **mismo nombre base** (`.pdf`).
3. Haz `git add . && git commit -m "Añadir tema/examen" && git push` → Cloudflare actualiza la web automáticamente.
