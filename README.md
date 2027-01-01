# AI-Bank-RAG-Fullstack-Testing

**[Try the public demo](https://qaferenc.github.io/AI-Bank-RAG-Fullstack-Testing/)** · [Browser tests](frontend/tests/banking.spec.ts) · [Backend tests](backend/tests)

The page opens with an answered example, “What is the minimum age?” Only personal loans have a documented minimum age. The example runs locally and leaves the conversation empty.

### Fictional lending policy

Test Bank accepts personal loan applications from adults aged 18 and up, with no upper age limit. An 88-year-old can apply. The demo checks the details supplied and cannot grant approval. The example policy requires verified net monthly income of at least EUR 1,200 and counts regular pensions. Personal loans range from EUR 100 to EUR 25,000 over 3 to 60 months. A credit and affordability review is still required.

The three product text files include rules for fees, repayment, residency, documentation, mortgages and account services. The browser and API use [topic patterns](backend/documents/topics.json) to find matching sentences. Each prefix must identify one line in the corresponding document. [Shared examples](backend/tests/policy_cases.json) exercise both implementations. These fictional thresholds and timelines are for testing only.

Try “I am 88, can I take a loan?”, “Can I apply with a pension of €900 for a personal loan?”, “How long is mortgage preapproval valid?” or “Can I open a joint account?”

Select **Mortgage deposit** to calculate the deposit on a sample property, then ask “What about 15%?” to compare it with the minimum. Clear resets the last topic. Try **Unknown rate** to see how missing information is handled.

The static demo uses browser-side rules over three product documents and a [shared service catalog](backend/documents/services.json). Questions stay in your browser. All products, limits and app instructions are fictional. The assistant cannot access accounts or execute transactions.

Try asking “Can I borrow twenty five thousand euros for sixty months?”, “What will two years of account fees cost?”, “How do I freeze my debit card?” or “How long does a domestic transfer take?” The demo can compare loan and mortgage terms, interpret written numbers and combine several questions. It remembers the previous product, but does not store individual amounts. Unusual wording and complex numbers may be misinterpreted.

**Unknown rate** demonstrates a missing fact. No document supplies a borrowing rate, so the assistant explains the gap instead of using the mortgage deposit percentage as interest. Try “What does APR stand for?” for a definition.

Run `npm run test:demo` in `frontend` for the [demo-specific Playwright checks](frontend/tests/demo.spec.ts). Set `DEMO_URL` to the public URL with its trailing slash to run against the deployed version.

To reproduce the static demo, run `npm ci` and `npm run build:demo` in `frontend`. Publish the contents of `dist` with an empty `.nojekyll` file to the root of the `gh-pages` branch. Changes on `main` require a new deployment.

A small QA automation portfolio project. Ask about fictional personal loans, mortgages or bank accounts and see the document behind the answer. The tests isolate retrieval, provider behavior, HTTP contracts and the browser. A separate smoke test checks that these parts work together without calling a live model.

## Architecture

```mermaid
flowchart LR
    UI[HTML, CSS, TypeScript] -->|Fetch via Vite| API[FastAPI]
    API --> S[Split question and check service catalog]
    S -->|Service match or missing rate| A
    S -->|Product question| R[Keyword retrieval]
    R --> D[(Three text files)]
    R -->|No match| N[Insufficient information, null source]
    R -->|One document| P[Answer provider]
    P -->|Normal app| G[Google GenAI SDK]
    G --> V[Check against document sentences]
    P -->|Smoke server only| T[Deterministic selection]
    V --> A[Answer and filename]
    T --> A
```

1. FastAPI trims questions and accepts 1–1,000 characters. It handles up to five question parts per request. Shared service matches and unavailable rates are handled locally. The remaining questions use Gemini for document extraction. Browser-only calculations and conversational memory do not require Gemini.
2. Python case-folds and tokenizes the question. Each distinct matching keyword scores one point. Ties follow dictionary order, starting with mortgages, then loans, then accounts. Zero matches skip Gemini.
3. Gemini receives the question and one document. The prompt asks for a single verbatim sentence. The backend accepts only an exact line from that file. Other text becomes `Insufficient information.` A matched file remains visible even if it lacks the requested fact.
4. The UI shows the result as plain text. Clear cancels pending requests.

## Setup

Use Python 3.12 and a recent Node.js with npm. The verified environment used Python 3.12.16 and Node.js 26.13.1. Use a terminal or cloud workspace. If already in the repository root, skip the clone and directory change. No editor or paid infrastructure is required. Initial dependency and browser downloads need network access.

```sh
git clone https://github.com/QAFerenc/AI-Bank-RAG-Fullstack-Testing.git
cd AI-Bank-RAG-Fullstack-Testing
python3.12 -m venv .venv
source .venv/bin/activate
python -m pip install -r backend/requirements.txt
cd frontend
npm ci
npx playwright install --only-shell chromium
cd ..
```

On Windows PowerShell, replace the virtual environment creation and activation commands with `py -3.12 -m venv .venv` and `.\.venv\Scripts\Activate.ps1`. On a minimal Linux runner with package installation privileges, use `npx playwright install --with-deps --only-shell chromium` to include system libraries.

## Run locally

For live answers, set both variables in the backend shell or the cloud workspace secret manager. Use a valid model ID from the [Gemini model catalog](https://ai.google.dev/gemini-api/docs/models). The blank [.env.example](.env.example) lists the names. The app reads the process environment and does not automatically load a file. Keep credentials out of Git and frontend variables.

```bash
read -rsp 'Gemini API key: ' GEMINI_API_KEY
export GEMINI_API_KEY
read -rp 'Gemini model ID: ' GEMINI_MODEL
export GEMINI_MODEL
python -m uvicorn backend.main:app --host 127.0.0.1 --port 8000
```

In PowerShell, use `$env:GEMINI_API_KEY = [System.Net.NetworkCredential]::new('', (Read-Host 'Gemini API key' -AsSecureString)).Password` and `$env:GEMINI_MODEL = Read-Host 'Gemini model ID'` before the same Python command.

In a second terminal from the root, run

```sh
cd frontend
npm run dev -- --host 127.0.0.1 --port 5173 --strictPort
```

Open [the assistant](http://127.0.0.1:5173) or forward port 5173 in a cloud workspace. Vite proxies `/ask` to the backend. The backend also permits CORS from localhost and 127.0.0.1 on port 5173.

For a key-free walkthrough, use `python -m uvicorn backend.tests.smoke:app --port 8000` instead of the normal backend. Ask **What is the minimum mortgage deposit?** The smoke provider selects the deposit sentence from the retrieved file. It supports just that question.

| Endpoint | Behavior |
| --- | --- |
| `GET /health` | 200 with `{"status":"ok"}`. Checks the service without contacting Gemini. |
| `POST /ask` | Send `{"question":"What is the minimum mortgage deposit?"}`. A grounded response is `{"answer":"The minimum mortgage deposit is 20%.","source":"mortgage.txt"}`. |
| No matching document | 200 with `{"answer":"Insufficient information.","source":null}` |
| Invalid question | 422 with validation details |
| Missing configuration, provider failure or empty output | 502 with a generic error |

## Test strategy

Run the offline checks from the root with the Python environment active. Playwright starts and stops its own Vite and FastAPI servers on ports 5174 and 8001. Keep both ports free.

```sh
python -m pytest -q
cd frontend
npm run build
npm test
npm run report
```

- Pytest exercises file retrieval and uses `unittest.mock` for Gemini. FastAPI TestClient with HTTPX verifies validation, JSON, CORS, error mapping and provider calls.
- Playwright runs eight UI cases and one integration case per viewport. Network interception supplies controlled responses and a delayed failure. The smoke case goes through Vite, FastAPI and the actual mortgage document. Only the provider is deterministic.
- The HTML report is written to `frontend/playwright-report/index.html`. Failed runs retain traces. The mobile project uses Chromium emulation.

### Optional live evaluation

With both environment variables configured, run `python -m pytest -q -m live` from the root. This overrides the default marker filter. These calls send fictional questions and document text to Google and can consume API quota. Three checks expect exact facts and filenames. A fourth asks about a made-up interest rate and expects abstention. Mocked tests cannot assess real Gemini answer quality.

## Limitations and future work

The vocabulary misses some paraphrases. The API can combine independent answers but retrieves only one product document per question part. Exact matching rejects valid rewordings and cannot tell whether a genuine sentence answers the question. The text files assume one fact per line. This demo uses fictional information only. Avoid submitting personal details.

Future work could measure retrieval accuracy on paraphrases, expand the live evaluation set and run the offline suite in CI. See [the development checklist](CHECKLIST.md) for task-level results.

## Verified results

| Check | Result on Windows |
| --- | --- |
| Python unit and API suite | 71 passed, 4 live cases deselected |
| Static demo Chromium | Includes 28 scenarios shared with the API suite |
| TypeScript and Vite production build | Passed |
| Desktop Chromium | 9 passed |
| Mobile Chromium emulation | 9 passed |
| Live Gemini | Not run. No API key was configured. |

Starlette emitted one deprecation warning about TestClient using HTTPX. This project retains the requested HTTPX stack. Recheck compatibility before upgrading Starlette.
