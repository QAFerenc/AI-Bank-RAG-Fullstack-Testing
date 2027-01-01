# AI-Bank-RAG-Fullstack-Testing development checklist

Scope follows the project brief. Complete tasks in order.

- [x] **1. Initialize the repository** — Verify Git, scaffold the specified paths, add secret exclusions and check the structure.
- [x] **2. Build retrieval** — Add the seven fictional facts across three documents. Check case-insensitive keyword matching, best document selection and no match.
- [x] **3. Integrate Gemini** — Use the Google GenAI SDK with GEMINI_API_KEY and GEMINI_MODEL. Check context-only prompting, insufficient information and errors with mocks.
- [x] **4. Implement FastAPI** — Add GET /health and POST /ask, validation, logging, local CORS and error handling. Verify status codes, JSON and null source for no match.
- [x] **5. Test the backend** — Run Pytest retrieval, mocked LLM and TestClient API tests offline. Keep optional live quality checks separate and opt-in.
- [x] **6. Build the frontend** — Implement responsive HTML, CSS and TypeScript with Vite and Fetch. Check accessible labels, seven test IDs, disabled states, loading, errors, answer, source and clearing.
- [x] **7. Test the frontend** — Run eight intercepted Playwright tests and one real FastAPI smoke test with a deterministic provider. Generate an HTML report.
- [x] **8. Verify and document** — Start both services, run all offline suites, fix failures and check for secrets. Document architecture, stack, RAG, cloud-compatible setup, startup, configuration, test commands, actual results, limitations and improvements.

## Completion routine

After each task, record the changes, affected paths, checks run, actual results and blockers. Fix failures before proceeding and update the checklist. Mocked tests cannot establish live answer quality.

## Task 1 record

Reused the empty Git repository. Created the following files, leaving implementation and test files empty for later tasks.

- .env.example
- .gitignore
- CHECKLIST.md
- README.md
- backend/documents/accounts.txt
- backend/documents/loans.txt
- backend/documents/mortgage.txt
- backend/llm.py
- backend/main.py
- backend/rag.py
- backend/requirements.txt
- backend/tests/test_api.py
- backend/tests/test_llm.py
- backend/tests/test_retrieval.py
- frontend/index.html
- frontend/package.json
- frontend/playwright.config.ts
- frontend/src/main.ts
- frontend/src/style.css
- frontend/tests/banking.spec.ts

Git listed all 20 files. The environment template has two blank values. Git ignored all five sample paths for local secrets, dependencies and reports. Node parsed the private package manifest. No application tests exist yet.

No scaffold blockers. The Windows Python launcher lists only Python 3.15. Provision Python 3.12 before running the backend suite.

## Task 2

Added all seven facts in backend/documents/{accounts,loans,mortgage}.txt and whole-word ranking in backend/rag.py. Ignored local runtime directories in .gitignore. Six retrieval checks passed.

## Task 3

Added backend/llm.py and backend/requirements.txt. Installed Python 3.12.16 locally. Four mocked checks passed for prompt, answer, invented text and timeout.

## Task 4

Implemented backend/main.py with validation, local CORS, provider injection and safe error responses. Four TestClient checks passed outside the restricted sandbox.

## Task 5

Added backend/tests/test_{retrieval,llm,api,live}.py and pytest.ini. Pytest passed 27 tests, deselected four live cases and reported one HTTPX deprecation warning.

## Task 6

Implemented frontend/index.html, src/{main.ts,style.css,bank.svg}, vite.config.ts, tsconfig.json and package files including package-lock.json. After npm installation completed, TypeScript and the Vite production build passed.

## Task 7

Added frontend/tests/banking.spec.ts, frontend/playwright.config.ts and backend/tests/smoke.py. Fixed the Windows Python path. The installed Chromium passed all 18 executions including both real API smoke checks. Reviewed the UI at 390, 900 and 1280 pixels.

## Task 8

Completed README.md, pinned backend/requirements.txt and updated CHECKLIST.md. The normal Uvicorn app passed three HTTP checks. Pytest passed 27 offline tests with one deprecation warning. The build passed and npm test passed all 18 Chromium executions after the browser installation retried successfully. Verified the HTML report and scanned repository files for common credential patterns. Four live tests remain unexecuted because no key was set.

## Semantic retrieval update

- [x] Package a pinned MIT-licensed Model2Vec embedding table for Python and TypeScript.
- [x] Rank individual rules and service answers by cosine similarity, retaining explicit policy checks.
- [x] Expose raw retrieval through POST /search and ground Gemini responses in ranked context.
- [x] Verify eight shared paraphrases, unrelated questions, source links and local extraction.
- [x] Document the model, deployment, limitations and key-free setup in README.md.

The offline Python suite passed 85 tests. Four optional live Gemini cases were excluded.
