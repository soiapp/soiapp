# Soiapp

App de recuperación de cirugía de rodilla (proyecto de INEF, A Coruña).

- **Mi perfil**: datos del usuario, cirugía y lesiones reparadas. El plan por fases se calcula según la lesión más restrictiva.
- **Calendario**: entrenos del plan día a día, coloreados por fase.
- **Entreno del día**: ejercicios pautados (series, repeticiones, carga, descanso, RPE) y registro de dolor (EVA), inflamación y grados de movilidad.
- **Tests y progreso**: valoraciones con cálculo automático del LSI, criterios de paso de fase y gráficas de evolución.

## Cómo funciona

- `index.html` es toda la app (HTML, CSS y JavaScript en un solo archivo), publicada con GitHub Pages.
- Los datos se guardan en **Supabase** (PostgreSQL), con inicio de sesión por email.
- Cada usuario solo puede ver y editar sus propios datos (Row Level Security).
- También se puede probar sin cuenta con datos de ejemplo, que se guardan solo en el navegador.

## Base de datos (modelo Entidad-Correspondencia)

9 entidades y 2 correspondencias m:n → 11 tablas:

| Tabla | Clave primaria | Claves foráneas |
|---|---|---|
| usuario | id_usuario | — |
| cirugia | id_cirugia | id_usuario |
| lesion (catálogo) | id_lesion | — |
| repara (m:n) | id_cirugia + id_lesion | id_cirugia, id_lesion |
| plan | id_plan | id_cirugia |
| fase | id_fase | id_plan |
| sesion | id_sesion | id_fase |
| tarea | id_tarea | id_sesion, id_ejercicio |
| ejercicio (catálogo) | id_ejercicio | — |
| indicacion (m:n) | id_ejercicio + id_lesion | id_ejercicio, id_lesion |
| test | id_test | id_usuario |

Los tiempos de cada fase y las semanas mínimas de cada ejercicio son orientativos, basados en protocolos habituales; en la práctica los ajusta el fisioterapeuta o el cirujano.
