# Agendai

**AI booking assistant for appointment-based businesses.**

A barber, a clinic or a salon signs up, adds its services and opening hours, and shares one link. Customers open the link and chat to book, reschedule or cancel. The AI checks real availability before it confirms anything.

> 🚧 **Work in progress.** The storage engine and the first API endpoints are done. The AI agent and the dashboard are next. See the [roadmap](#roadmap).

## How it works

```text
   Customer chat page            Business dashboard
     /b/ralph-barber               (Next.js)
           │                           │
           ▼                           ▼
   ┌──────────────────────────────────────────┐
   │  FastAPI backend (Python)                │
   │  · businesses, services, opening hours   │
   │  · free-slot calculation, bookings       │
   │  · AI agent with booking tools           │
   └────────────────────┬─────────────────────┘
                        │  import kvlite
                        ▼
   ┌──────────────────────────────────────────┐
   │  engine/: pybind11 bindings              │
   └────────────────────┬─────────────────────┘
                        ▼
   ┌──────────────────────────────────────────┐
   │  KVLite: crash-safe key-value database   │
   │  written in C++17 (write-ahead log,      │
   │  snapshots, atomic compaction)           │
   └──────────────────────────────────────────┘
```

The database is [KVLite](https://github.com/RalphKahkedjian/kvlite), a storage engine I wrote from scratch in C++. It is compiled into a Python module with pybind11, so the backend calls C++ directly.

## Tech stack

| Part | Technology |
| --- | --- |
| Storage | KVLite (C++17), exposed to Python with pybind11 |
| Build | CMake + FetchContent (KVLite and pybind11 pinned to fixed versions) |
| Backend | Python, FastAPI, Pydantic, uvicorn |
| Tests | pytest |
| AI agent | LLM with tool calling *(planned)* |
| Dashboard | Next.js, TypeScript *(planned)* |

## Data model

KVLite stores string keys and values. Every key starts with the business ID, so each business has its own space in one shared database (multi-tenancy). Values are JSON.

| Key | Value |
| --- | --- |
| `counter:biz` | the last business ID given out |
| `slug:ralph-barber` | `{"business_id": 1}` (index from URL name to ID) |
| `biz:1:profile` | `{"name": "Ralph's Barber", "phone": "...", "timezone": "Asia/Beirut"}` |
| `biz:1:service:haircut` | `{"id": "haircut", "name": "Haircut", "minutes": 30, "price": 15}` |
| `biz:1:hours` | `{"monday": {"open": "09:00", "close": "19:00"}, ...}` |
| `biz:1:booking:2027-01-15:10:00` | `{"customer_name": "Maya", "service": "haircut", ...}` |

Dates are `YYYY-MM-DD` and times `HH:MM`, so sorting keys as text also sorts them by time. Listing a day's bookings is one `keys_with_prefix("biz:1:booking:2027-01-15:")` call.

## API

| Method | Path | Description |
| --- | --- | --- |
| `GET` | `/health` | Health check |
| `POST` | `/businesses` | Create a business (409 if the slug is taken) |
| `GET` | `/businesses/{business_id}` | Get a business |
| `POST` | `/businesses/{business_id}/services` | Add a service |
| `GET` | `/businesses/{business_id}/services` | List a business's services |

Interactive documentation is generated at `/docs` when the server runs.

## Getting started

Requirements: Linux or WSL, a C++17 compiler, CMake 3.22+, Ninja, Python 3.9+ with its development headers (`python3-dev`).

```bash
# 1. Build the Python module (downloads KVLite and pybind11)
cmake -S engine -B build -G Ninja
cmake --build build

# 2. Create a virtual environment and install the dependencies
python3 -m venv .venv
source .venv/bin/activate
pip install -r backend/requirements.txt

# 3. Run the tests
PYTHONPATH=build pytest engine/tests -v

# 4. Start the API on http://127.0.0.1:8000
PYTHONPATH=build uvicorn backend.app.main:app --reload
```

`PYTHONPATH=build` lets Python find the compiled `kvlite` module.

## Project structure

```text
agendai/
├── engine/                  # C++: pybind11 bindings for KVLite
│   ├── CMakeLists.txt
│   ├── bindings.cpp
│   └── tests/               # pytest tests for the Python module
├── backend/
│   ├── requirements.txt
│   └── app/
│       ├── main.py          # FastAPI app
│       ├── db.py            # JSON helpers over KVLite, with a lock
│       ├── models.py        # Pydantic models
│       └── routers/         # endpoints grouped by topic
└── web/                     # Next.js dashboard (planned)
```

## Roadmap

- [x] **Phase 0:** prefix listing in KVLite (v1.1.0), pybind11 bindings, Python tests
- [ ] **Phase 1:** backend: businesses ✅, services ✅, opening hours, free-slot calculation, bookings
- [ ] **Phase 2:** AI agent with booking tools, and a public chat page per business
- [ ] **Phase 3:** Next.js dashboard: sign-up, setup wizard, today's bookings
- [ ] **Phase 4:** deployment, usage limits, monitoring
- [ ] **Later:** WhatsApp, reminders

## Notes

- KVLite is single-process and not thread-safe, so the backend runs one process and every database call goes through a lock.
- The bindings must be built for the same Python version that runs the backend.

## License

MIT
