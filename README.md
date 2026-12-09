# RallyManager

Sistema de gestión de campeonatos de rally. Trabajo Final de Ingeniería de Software II — Instituto Politécnico Superior.

Implementa dos casos de uso:

- **UC1** — Inscripción de una tripulación a una competencia.
- **UC2** — Gestión de carreras (ABM).

## Stack

Java 21 · Spring Boot 4 · PostgreSQL 16 · Angular 22 · Docker

## Cómo levantar

```bash
docker compose up -d
cd backend && ./mvnw spring-boot:run
cd frontend && npm install && npm start
```

## Cargar datos semilla

```powershell
cmd /c "docker exec -i rally-postgres psql -U postgres -d rally < backend\src\main\resources\data.sql"

Backend: `http://localhost:8080` · Frontend: `http://localhost:4200`

Crear `backend/.env` a partir de `backend/.env.example` antes de arrancar el backend.

## Datos semilla

```powershell
cmd /c "docker exec -i rally-postgres psql -U postgres -d rally < backend\src\main\resources\data.sql"
```

## Autores

Gregorio Dib · Thiago Traverso