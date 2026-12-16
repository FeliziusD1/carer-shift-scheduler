# Carer Shift Scheduler

A backend service for planning care-home shift rotas. Managers define coverage blocks (e.g. a morning or night shift needing N carers, optionally a senior carer) and assign carers to them. The API validates every assignment so carers aren't double-booked by accident.

## Problem it solves

Rota planning is often done in spreadsheets, where overlapping shifts and out-of-block times slip through unnoticed. This API enforces the rules centrally:

- Assigned times must fall **within** the coverage block's start/end times.
- If a carer already has an **overlapping** assignment on the same date, the request is rejected (`409`) unless the manager explicitly confirms the overlap.

## Tech stack

- **Python 3 / FastAPI**: REST API (served with Uvicorn)
- **PostgreSQL** with **psycopg 3**: parameterised SQL, dict rows
- **Pydantic**: request validation
- **python-dotenv**: configuration via environment variables

## Architecture

```
backend/
  main.py             FastAPI app, routes, assignment validation
  db.py               PostgreSQL connection helper (reads env vars)
  requirements.txt
  .env.example        Template for DB settings
schema.sql            Tables and constraints (carers, carer_availability, coverage_blocks, assignments)
seed.sql              Sample data
frontend/             React + Vite UI (in progress, see Roadmap)
```

## API overview

| Method | Path | Description |
|--------|------|-------------|
| GET | `/carers` | List all carers |
| GET | `/coverage_blocks?date=YYYY-MM-DD` | Coverage blocks for a date |
| GET | `/assignments?block_id=<id>` | Assignments for a block |
| POST | `/assignments` | Create an assignment (validated, see below) |
| DELETE | `/assignments/{assignment_id}` | Delete an assignment |

`POST /assignments` body:

```json
{
  "block_id": 1,
  "carer_id": 2,
  "assigned_start_time": "07:00",
  "assigned_end_time": "15:00",
  "manager_confirmed_overlap": false
}
```

Responses: `404` unknown block, `400` times outside the block, `409` overlapping assignment not confirmed.

Interactive docs are served at `http://localhost:8000/docs` when running.

## Setup and run

Prerequisites: Python 3.10+, PostgreSQL.

```bash
# 1. Create the database and load schema + sample data
createdb carer_scheduler
psql -d carer_scheduler -f schema.sql
psql -d carer_scheduler -f seed.sql

# 2. Configure environment
cd backend
cp .env.example .env        # then edit with your credentials

# 3. Install and run
python -m venv .venv
source .venv/bin/activate   # Windows: .venv\Scripts\activate
pip install -r requirements.txt
uvicorn main:app --reload
```

> `schema.sql` drops and recreates tables; don't run it against data you want to keep.

## Environment variables

Set in `backend/.env` (never committed; see `backend/.env.example`):

| Variable | Example |
|----------|---------|
| `DB_HOST` | `localhost` |
| `DB_PORT` | `5432` |
| `DB_NAME` | `carer_scheduler` |
| `DB_USER` | `postgres` |
| `DB_PASSWORD` | your password |

## Planned UI / Roadmap

The React frontend (`frontend/`) is being designed and built; it is still a scaffold and not yet functional. The backend API is complete.

- [ ] Daily rota view of coverage blocks and assignments
- [ ] Assign/unassign carers with an overlap confirmation dialog
- [ ] Carer availability and weekly-hours awareness
- [ ] Automated tests and CI

## License

MIT, see [LICENSE](LICENSE).