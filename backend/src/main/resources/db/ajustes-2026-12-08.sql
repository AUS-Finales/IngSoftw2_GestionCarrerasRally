-- ============================================================
-- Ajustes de esquema para bases creadas antes del 2026-12-08.
--
-- spring.jpa.hibernate.ddl-auto=update agrega tablas y columnas,
-- pero NO quita restricciones que ya existen. Estos cambios hay
-- que aplicarlos a mano una sola vez. Es idempotente.
--
-- Docker:
--   cmd /c "docker exec -i rally-postgres psql -U postgres -d rally < backend\src\main\resources\db\ajustes-2026-12-08.sql"
-- ============================================================

-- Los usuarios de tripulación entran por DNI y no tienen email.
ALTER TABLE usuarios ALTER COLUMN email DROP NOT NULL;

-- Un piloto reutiliza su usuario en cada carrera que corre:
-- usuario_app_id ya no es único en inscripciones (antes era OneToOne).
ALTER TABLE inscripciones DROP CONSTRAINT IF EXISTS ukqndx1pku7ady15qd8fa8lctua;
