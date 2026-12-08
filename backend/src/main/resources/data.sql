-- ============================================================
-- Datos semilla para desarrollo de RallyManager
-- Idempotente: se puede ejecutar múltiples veces sin duplicar
-- ============================================================

-- Campeonatos
INSERT INTO campeonatos (id, nombre, anio) OVERRIDING SYSTEM VALUE VALUES
    (1, 'Campeonato Argentino de Rally 2026', 2026),
    (2, 'Campeonato Argentino de Rally 2025', 2025)
ON CONFLICT (id) DO NOTHING;

-- Localidades
INSERT INTO localidades (id, nombre, provincia) OVERRIDING SYSTEM VALUE VALUES
    (1, 'Villa Carlos Paz', 'Cordoba'),
    (2, 'San Rafael', 'Mendoza'),
    (3, 'San Carlos de Bariloche', 'Rio Negro')
ON CONFLICT (id) DO NOTHING;

-- Categorías
INSERT INTO categorias (id, nombre) OVERRIDING SYSTEM VALUE VALUES
    (1, 'RC2'),
    (2, 'RC3'),
    (3, 'RC4'),
    (4, 'RC5'),
    (5, 'RC2N'),
    (6, 'RC3N')
ON CONFLICT (id) DO NOTHING;

-- Carreras
INSERT INTO carreras (
    id, nombre, fecha_inicio, fecha_fin,
    campeonato_id, localidad_id, estado,
    fecha_alta, fecha_modificacion
) OVERRIDING SYSTEM VALUE VALUES
    (1, 'Rally de las Sierras', '2026-03-13', '2026-03-15', 1, 1, 'ACTIVO', CURRENT_TIMESTAMP, CURRENT_TIMESTAMP),
    (2, 'Rally de Cuyo', '2026-05-08', '2026-05-10', 1, 2, 'ACTIVO', CURRENT_TIMESTAMP, CURRENT_TIMESTAMP),
    (3, 'Rally de la Patagonia', '2026-07-17', '2026-07-19', 1, 3, 'ACTIVO', CURRENT_TIMESTAMP, CURRENT_TIMESTAMP),
    (4, 'Rally de las Sierras 2025', '2025-03-14', '2025-03-16', 2, 1, 'INACTIVO', CURRENT_TIMESTAMP, CURRENT_TIMESTAMP)
ON CONFLICT (id) DO NOTHING;

-- Resetear secuencias para que futuros INSERT (desde la app) no colisionen
SELECT setval(pg_get_serial_sequence('campeonatos', 'id'), (SELECT MAX(id) FROM campeonatos));
SELECT setval(pg_get_serial_sequence('localidades', 'id'), (SELECT MAX(id) FROM localidades));
SELECT setval(pg_get_serial_sequence('categorias', 'id'), (SELECT MAX(id) FROM categorias));
SELECT setval(pg_get_serial_sequence('carreras', 'id'), (SELECT MAX(id) FROM carreras));