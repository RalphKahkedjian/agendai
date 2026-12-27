# Agendai

**AI booking assistant for appointment-based businesses.**

A barber, a clinic or a salon signs up, adds its services and opening hours, and shares one link. Customers open the link and chat to book or cancel. The AI checks real availability before it confirms anything.

> **Status: complete.** The storage engine, the booking backend, the AI agent, the dashboard and the chat page all work. See the [roadmap](#roadmap) for what was built, and the [notes](#notes) for known limitations.

![Agendai dashboard: a day's bookings with metrics](docs/screenshots/dashboard-today.png)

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
   │  · AI agent (Gemini) with booking tools  │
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

## Example conversation

```text
Customer: Hi! Can I get a haircut on Monday afternoon?
          → list_services()
          → list_free_slots(day=2026-12-28, service_id=haircut)
Agendai:  Yes! On Monday, December 28 we have 13:00, 13:15, 13:30, 14:00 ...
          Which time works for you?

Customer: 14:00 please. I'm Rami, +961 81 444 555
          → book(day=2026-12-28, start=14:00, service_id=haircut, ...)
Agendai:  You're all set, Rami! Your haircut is booked for Monday,
          December 28 at 2:00 PM. See you then!
```

The lines with `→` are the tool calls the agent makes. The booking is saved in KVLite before the agent confirms it.

## Tech stack

| Part | Technology |
| --- | --- |
| Storage | KVLite (C++17), exposed to Python with pybind11 |
| Build | CMake + FetchContent (KVLite and pybind11 pinned to fixed versions) |
| Backend | Python, FastAPI, Pydantic, uvicorn |
| AI agent | Google Gemini (`google-genai`) with function calling |
| Tests | pytest |
| Web app | Next.js (App Router), TypeScript, Tailwind CSS |

## How it was built

This is a learning project, and the parts were built in two different ways:

| Part | How |
| --- | --- |
| `engine/` (C++, CMake, pybind11) | written by hand |
| `backend/` (Python, FastAPI, the AI agent, tests) | written by hand |
| [KVLite](https://github.com/RalphKahkedjian/kvlite) (the C++ database) | written by hand |
| `web/` (Next.js dashboard and chat page) | generated with [Claude Code](https://www.anthropic.com/claude-code) from a written spec, then reviewed and tested |

I wrote the engine and the backend myself to learn how they work: C++ bindings, API design, concurrency, free-slot logic and AI tool calling. The web app was not the learning goal, so I described what it should do and how it should look, and used an AI coding tool to build it.

## The web app

The `web/` folder is a Next.js app with two parts:

| Page | For | What it does |
| --- | --- | --- |
| `/b/{slug}` | customers | Chat with the business's AI assistant to book or cancel. The conversation survives a page refresh, and a "New chat" button starts over. |
| `/dashboard` | business owners | Create a business, add services, set weekly opening hours, see a day's bookings with the number of bookings and the revenue, cancel bookings, copy the public link, and test the assistant. |

### Screenshots

**Test your assistant.** The owner chats with their own bot. Here it answers from the business's real services and prices.

![Testing the AI assistant from the dashboard](docs/screenshots/dashboard-assistant.png)

**Services.** What customers can book, with each service's length and price.

![Services page](docs/screenshots/dashboard-services.png)

**Opening hours.** One row per day, with a "Closed" toggle. Customers can only book inside these hours.

![Opening hours page](docs/screenshots/dashboard-hours.png)

**Share.** The public booking link, and a preview of what customers see first.

![Share page with the public booking link](docs/screenshots/dashboard-share.png)

The design uses a deep indigo palette: an indigo sidebar (`#26215C`), white cards on a soft lilac-gray background (`#F4F4F8`), and indigo buttons (`#534AB7`). The chat page uses the same colors.

## The AI agent

The agent is a Gemini model that can call four Python functions:

| Tool | What it does |
| --- | --- |
| `list_services()` | lists the business's services, with length and price |
| `list_free_slots(day, service_id)` | returns the free start times for a service on a day |
| `book(day, start, service_id, customer_name, customer_phone)` | books an appointment |
| `cancel(day, start, customer_phone)` | cancels an appointment if the phone number matches the booking |

How it stays safe and correct:

- **The model never touches the database.** It can only call the tools, and the tools reuse the same functions as the API. The free-slot check and the booking lock apply to the agent too, so it cannot double-book even if it makes a mistake.
- **Tools are locked to one business.** They are created per business as closures, with the business ID built in. The model never chooses a business ID, so a customer cannot reach another business's data.
- **Errors are returned, not raised.** A taken slot or a badly formatted date comes back to the model as `{"error": ...}`, so it can explain the problem and offer other times instead of crashing the conversation.
- **A system prompt sets the rules.** It gives the business name and today's date in the business's time zone (so "next Monday" works), and tells the agent to offer only times returned by `list_free_slots`, to ask for a name and phone number before booking, and to reply in the customer's language.
- **Conversations are remembered.** Each chat has an ID, and its history is stored in KVLite, so a customer can say "14:00 please" and the agent knows which day and service they mean.

## Booking logic

A customer asks for the free times on a day for a service. The backend:

1. reads the business's opening hours for that weekday (none saved, or closed that day: no slots)
2. reads the service's length, e.g. 30 minutes for a haircut
3. lists that day's bookings with one prefix scan
4. steps through the day every 15 minutes and keeps each start time where the service **ends before closing** and **does not overlap** any booking

Two time ranges overlap when each one starts before the other ends. A booking may start exactly when another ends.

```text
Open 09:00–12:00, haircut 30 min, booked 10:00–10:30
→ 09:00 09:15 09:30 · 10:30 10:45 11:00 11:15 11:30
  (09:45 and 10:15 would overlap the booking)
```

**No double bookings.** Booking checks that the slot is still free and saves it as one step, inside a lock. Two customers who ask for the same time at the same moment cannot both get it: the second one receives `409 Slot not available`.

## Data model

KVLite stores string keys and values. Every key starts with the business ID, so each business has its own space in one shared database (multi-tenancy). Values are JSON.

| Key | Value |
| --- | --- |
| `counter:biz` | the last business ID given out |
| `slug:ralph-barber` | `{"business_id": 1}` (index from URL name to ID) |
| `biz:1:profile` | `{"name": "Ralph's Barber", "phone": "...", "timezone": "Asia/Beirut"}` |
| `biz:1:service:haircut` | `{"id": "haircut", "name": "Haircut", "minutes": 30, "price": 15}` |
| `biz:1:hours` | `{"monday": {"open": "09:00", "close": "19:00"}, ..., "sunday": null}` |
| `biz:1:booking:2026-12-28:14:00` | `{"start": "14:00", "end": "14:30", "service": "haircut", "customer_name": "Rami", ...}` |
| `biz:1:chat:508ee920...` | `{"history": [...]}` (the conversation with one customer) |

Dates are `YYYY-MM-DD` and times `HH:MM`, so sorting keys as text also sorts them by time. Listing a day's bookings is one `keys_with_prefix("biz:1:booking:2026-12-28:")` call.

## API

| Method | Path | Description |
| --- | --- | --- |
| `GET` | `/health` | Health check |
| `POST` | `/businesses` | Create a business (409 if the slug is taken) |
| `GET` | `/businesses/{business_id}` | Get a business |
| `POST` | `/businesses/{business_id}/services` | Add a service |
| `GET` | `/businesses/{business_id}/services` | List the services |
| `PUT` | `/businesses/{business_id}/hours` | Set the opening hours for the week |
| `GET` | `/businesses/{business_id}/hours` | Get the opening hours |
| `GET` | `/businesses/{business_id}/slots?day=&service=` | Free start times for a service on a day |
| `POST` | `/businesses/{business_id}/bookings` | Book a slot (409 if it is taken) |
| `GET` | `/businesses/{business_id}/bookings?day=` | List a day's bookings |
| `DELETE` | `/businesses/{business_id}/bookings/{day}/{start}` | Cancel a booking |
| `POST` | `/chat/{slug}` | Send a message to the business's AI assistant |

`POST /chat/{slug}` takes `{"chat_id": "...", "message": "..."}` and returns `{"chat_id": "...", "reply": "..."}`. Leave `chat_id` out for the first message, then send back the one you receive.

Interactive documentation is generated at `/docs` when the server runs.

## Getting started

Requirements: Linux or WSL, a C++17 compiler, CMake 3.22+, Ninja, Python 3.9+ with its development headers (`python3-dev`), and a Gemini API key from [Google AI Studio](https://aistudio.google.com).

```bash
# 1. Build the Python module (downloads KVLite and pybind11)
cmake -S engine -B build -G Ninja
cmake --build build

# 2. Create a virtual environment and install the dependencies
python3 -m venv .venv
source .venv/bin/activate
pip install -r backend/requirements.txt

# 3. Add your Gemini API key (this file is ignored by Git)
echo "GEMINI_API_KEY=your-key-here" > .env

# 4. Run all the tests
PYTHONPATH=build:. pytest -v

# 5. Start the API on http://127.0.0.1:8000
PYTHONPATH=build uvicorn backend.app.main:app --reload
```

In a second terminal, start the web app on http://localhost:3000:

```bash
cd web
npm install
echo "NEXT_PUBLIC_API_URL=http://localhost:8000" > .env.local
npm run dev
```

Then open http://localhost:3000/dashboard to set up a business, and http://localhost:3000/b/your-slug to chat with its assistant.

`PYTHONPATH=build` lets Python find the compiled `kvlite` module, and `.` lets the tests import the `backend` package.

Only one process can open the database at a time, so stop the server before running scripts that use it.

## Project structure

```text
agendai/
├── engine/                  # C++: pybind11 bindings for KVLite
│   ├── CMakeLists.txt
│   ├── bindings.cpp
│   └── tests/               # tests for the Python module
├── backend/
│   ├── requirements.txt
│   ├── app/
│   │   ├── main.py          # FastAPI app
│   │   ├── db.py            # JSON helpers over KVLite, with a lock
│   │   ├── models.py        # Pydantic models
│   │   ├── slots.py         # time conversion and free-slot calculation
│   │   ├── llm.py           # Gemini client and model name
│   │   ├── agent.py         # tools, system prompt, chat setup
│   │   └── routers/         # businesses, services, hours, slots, bookings, chat
│   └── tests/               # tests for the slot logic
├── docs/screenshots/        # images used in this README
└── web/                     # Next.js app: dashboard and customer chat page
```

## Roadmap

- [x] **Phase 0:** prefix listing in KVLite (v1.1.0), pybind11 bindings, Python tests
- [x] **Phase 1:** backend: businesses, services, opening hours, free-slot calculation, bookings and cancellations
- [x] **Phase 2:** AI agent with booking tools, system prompt and conversation memory
- [x] **Phase 3:** Next.js: public chat page per business, and a dashboard for services, hours and bookings

## Notes

- The dashboard has no login: anyone who knows a business ID can open it. The project is built to run locally as a demo, not for real businesses.
- KVLite is single-process and not thread-safe, so the backend runs one process and every database call goes through a lock.
- The bindings must be built for the same Python version that runs the backend.
- Opening hours check the `HH:MM` format but not yet that the time is real (`25:99`) or that opening comes before closing.
- On Gemini's free tier, prompts may be used by Google to improve its products, and rate limits are low. Use test data only, and switch to the paid tier before real customers use it.

## License

MIT
