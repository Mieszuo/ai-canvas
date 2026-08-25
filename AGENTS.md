# AI Canvas — AI Developer & Agent Guide

Przewodnik dla agentów AI i inżynierów pracujących nad projektem **AI Canvas**. Zasady w tym dokumencie chronią przed typowymi błędami architektonicznymi, wyciekami tokenów, zbędnymi opóźnieniami oraz degradacją UX.

---

## 1. Kontekst Produktu (Product Context)

**AI Canvas** to inteligentna platforma edukacyjna łącząca tablicę wektorową (`tldraw`) z kontekstowym asystentem AI weryfikującym poprawność toku rozumowania ucznia w czasie rzeczywistym.

- **Stack:** Next.js 15 (App Router) · React 19 · TypeScript · Bun · Tailwind CSS · `shadcn/ui` · `@tldraw/tldraw` · Supabase (PostgreSQL + `pgvector`) · KaTeX.
- **Środowisko i pakiety:** Zawsze używamy **`Bun`** (`bun run`, `bun test`, `bun add`).
- **Początkowy zakres MVP:** Matematyka szkolna/średnia (równania, nierówności, upraszczanie wyrażeń, ułamki, potęgi).

---

## 2. Architektura Systemu i Potoków AI (In-App Pipeline)

System opiera się na 3 dedykowanych pipeline'ach:

```
                      ┌────────────────────────┐
                      │   Canvas Stroke Event  │
                      └───────────┬────────────┘
                                  │
                                  ▼ (Debounce 1.0 - 1.2s)
                      ┌────────────────────────┐
                      │  Interpretation Layer  │ ──► Ekstrakcja LaTeX + Intent Detection
                      └───────────┬────────────┘
                                  │
                                  ▼
                      ┌────────────────────────┐
                      │  Deterministic Checks  │ ──► Algebra / Reguły (0 tokenów!)
                      └───────────┬────────────┘
                                  │
                    ┌─────────────┴─────────────┐
                    ▼                           ▼
            [ Pewny wynik ]            [ Niejednoznaczny ]
            - Natychmiast OK / Błąd             │
                                                ▼
                                   ┌─────────────────────────┐
                                   │     Sentry Pipeline     │ ◄─── Pamięć podręczna sesji
                                   │  (Confidence Gated LLM) │      (3-5 wzorców z pgvector)
                                   └────────────┬────────────┘
                                                │
                                                ▼
                                    ┌───────────────────────┐
                                    │      Tutor Czat       │ ◄─── "Explain My Work"
                                    │ (Sokratejski Mentor)  │
                                    └───────────┬───────────┘
                                                │ (Koniec zadania)
                                                ▼
                                    ┌───────────────────────┐
                                    │   Reflector Worker    │ ───► Zapis do pgvector
                                    └───────────────────────┘
```

1. **Sentry Pipeline (Fast Stateless Evaluator):**
   - **Warstwa deterministyczna najpierw:** Zanim zawołasz LLM, wykonaj lokalne sprawdzenie równoważności algebraicznej.
   - **Confidence Gating:** 
     - `< 0.75` → Milcz (brak fałszywych alarmów),
     - `0.75 - 0.90` → Dyskretna kropka/status w Live HUD,
     - `> 0.90` → Subtelny dymek/badge `(x, y)` na canvasie.
   - **Buforowanie pamięci:** Nie odpytuj `pgvector` per-stroke! Pobierz 3-5 najważniejszych wzorców na początku sesji zadania.
2. **Tutor Pipeline (Stanowy Mentor & "Explain My Work"):**
   - Prawy panel czatu + interakcje z zaznaczeniem na tablicy.
   - Rekonstrukcja toku myślenia ucznia (np. *"Co tutaj zrobiłem?"*).
   - Metoda Sokratejska – zadawanie pytań pomocniczych, zakaz podawania gotowych wyników.
3. **Reflector Worker (Asynchroniczny Konsolidator Pamięci):**
   - Uruchamiany po zakończeniu zadania/sesji.
   - Syntetyzuje wzorce (`misconception`, `weakness`, `strength`, `habit`, `preference`, `mastery`), deduplikuje i zapisuje embeddingi do `student_longterm_memory`.

---

## 3. Rozdzielenie Stanu (Canvas State vs Educational State)

Nigdy nie traktuj surowego `canvas_data` z `tldraw` jako jedynego źródła wiedzy edukacyjnej!

- **Canvas State (`tldraw`):** Ścieżki, kształty, współrzędne, style wizualne.
- **Educational State (`educational_steps`):** Rozpoznane formuły LaTeX, wykryty zamiar (`intent`), wykonana operacja (`operation`), poziom pewności (`confidence`), powiązane błędy (`detected_errors`).

---

## 4. Weryfikacja i Jakość Kodu (Verification)

Przed zatwierdzeniem kodu zawsze uruchom:

```bash
bun run lint
bun run typecheck
bun run test
```

---

## 5. Zasady Przed i Po Napisaniu Kodu

### Przed rozpoczęciem prac (Before You Code):
1. **Zbadaj istniejący kod:** Użyj narzędzi grafu lub przeszukiwania przed tworzeniem nowych DTO, hooków i komponentów.
2. **Oszczędzaj tokeny i zapytania:** Używaj sprawdzeń deterministycznych i buforowanej pamięci sesji zamiast natychmiastowego wywoływania LLM / pgvector.
3. **Izolacja modułów:** Komponenty UI (`@/components/`), logika interpretacji (`@/lib/interpretation/`), silnik AI (`@/lib/ai/`) i baza (`@/lib/db/`).

### Po zakończeniu prac (After You Code):
- Brak plików >300 linii (dziel na moduły).
- Brak niepotrzebnych re-renderów w `tldraw` – subskrybuj tylko specyficzne eventy.
- Bezpieczne komunikaty błędów – bez wycieków wewnętrznych struktur bazy lub kluczy.

---

## 6. Zakazane Wzorce (Forbidden Patterns)

1. **Wysyłanie zapytania do LLM przy każdym pociągnięciu pędzla:** Zawsze stosuj debounce, grupowanie ścieżek oraz deterministyczne reguły w pierwszej kolejności.
2. **Wykonywanie `pgvector similarity search` na każdy stroke:** Pamięć długotrwała jest buforowana w kontekście sesji na starcie zadania.
3. **Pętle w `useEffect` ze stanem w tablicy zależności (`state-in-deps`):** Do śledzenia poprzednich wartości canvasu używaj `useRef`.
4. **Brak Row Level Security (RLS):** Każda tabela w Supabase z danymi użytkownika (`projects`, `project_sessions`, `educational_steps`, `student_longterm_memory`) musi mieć włączone RLS z `auth.uid()`.
5. **Sztywne powiązanie kodu z jednym modelem AI:** Wszystkie wywołania AI muszą przechodzić przez generyczne interfejsy `TextModel`, `VisionModel` i `AIProviderConfig`.
