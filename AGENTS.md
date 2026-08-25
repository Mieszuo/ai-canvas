# AI Canvas — AI Developer & Agent Guide

Przewodnik dla agentów AI i programistów pracujących nad projektem **AI Canvas**. Zasady w tym dokumencie chronią przed typowymi błędami architektonicznymi, wyciekami tokenów i problemami wydajnościowymi.

---

## 1. Kontekst Produktu (Product Context)

**AI Canvas** to inteligentna platforma edukacyjna łącząca tablicę wektorową (`tldraw`) z asystentem AI weryfikującym poprawność toku myślenia ucznia w czasie rzeczywistym.

- **Stack:** Next.js 15 (App Router) · React 19 · TypeScript · Bun · Tailwind CSS · `shadcn/ui` · `@tldraw/tldraw` · Supabase (PostgreSQL + `pgvector`) · OpenRouter (Vision + LLM) · KaTeX.
- **Środowisko uruchomieniowe i menedżer pakietów:** Zawsze używamy **`Bun`** (`bun run`, `bun test`, `bun add`).

---

## 2. Architektura Systemu AI w Aplikacji (In-App AI Pipeline)

Aplikacja wykorzystuje 3 wyspecjalizowane agenty wewnętrzne:

1. **Sentry Agent (Live Guard / Szybki Weryfikator):**
   - Działa w tle po debounce (~1.2s od zakończenia rysowania/pisania).
   - **Kluczowa zasada:** Analizuje wyekstrahowany **LaTeX / tekst** lub mikro-wycinek *bounding box* wokół kursora (zamiast całego canvasu).
   - Milczy, gdy brak błędu (`has_error: false`). Zwraca dymek ze wskazówką `(x, y)` i aktualizuje Live HUD tylko przy wykryciu błędu.
2. **Tutor Agent (Sokratejski Mentor):**
   - Obsługuje prawy panel czatu. Nie podaje gotowych wyników – naprowadza pytaniami sokratejskimi.
3. **Reflector Agent (Konsolidator Pamięci Asocjacyjnej):**
   - Po zakończeniu zadania generuje embeddingi (`pgvector`) i zapisuje wzorce błędów ucznia do `student_longterm_memory`.

---

## 3. Weryfikacja i Jakość Kodu (Verification)

Zawsze uruchamiaj weryfikację po nietrywialnych zmianach:

```bash
bun run lint
bun run typecheck
bun run test
```

---

## 4. Zasady Przed i Po Napisaniu Kodu

### Przed rozpoczęciem prac (Before You Code):
1. **Zbadaj istniejący kod:** Użyj narzędzi grafu lub przeszukiwania, aby znaleźć istniejące komponenty `tldraw`, hooki i DTO przed tworzeniem nowych.
2. **Oszczędność kontekstu:** Nigdy nie przesyłaj pełnego zrzutu ekranu 4K do LLM, jeśli wystarczy wycinek bounding-box lub zdekodowany LaTeX.
3. **Izolacja modułów:** Komponenty UI, logika canvasu (`lib/canvas/`), silnik AI (`lib/ai/`) i dostęp do bazy (`lib/db/`) muszą być ściśle odseparowane.

### Po zakończeniu prac (After You Code):
- Brak plików >300 linii (dziel na mniejsze komponenty i hooki).
- Brak niepotrzebnych re-renderów w `tldraw` – używaj dedykowanych hooków subskrypcji zdarzeń `tldraw`.
- Obsługa błędów API: zwięzłe, bezpieczne komunikaty użytkownika (bez wycieków szczegółów bazy/tokenów).

---

## 5. Zakazane Wzorce (Forbidden Patterns)

1. **Przesyłanie całego canvasu jako obrazu przy każdym pociągnięciu pędzla:** Zawsze używaj debounce (1-1.5s) oraz wycinka bounding box lub konwersji na LaTeX.
2. **Pętle w `useEffect` ze stanem w tablicy zależności (`state-in-deps`):** Do śledzenia poprzednich wartości canvasu używaj `useRef`.
3. **Brak Row Level Security (RLS):** Każda tabela w Supabase z danymi użytkownika (`projects`, `student_longterm_memory`) musi mieć włączone RLS powiązane z `auth.uid()`.
4. **Blokowanie wątku głównego przy operacjach na canvasie:** Ciężkie operacje OCR/przetwarzania ścieżek muszą być asynchroniczne lub wykonywane w Web Workerach.
5. **Anonimowe typy `any`:** Używaj ścisłych interfejsów TypeScript dla zdarzeń canvasu, schematów JSON agentów i odpowiedzi OpenRouter.

---

## 6. Konwencje Nazewnictwa i Struktura Projektu

- **Ścieżki i routing:** Język angielski (`/dashboard`, `/canvas/[id]`, `/templates`, `/settings`, `/onboarding`).
- **Komponenty:** Podział domenowy:
  - `@/components/canvas/` – Canvas `tldraw`, toolbar, live HUD, adnotacje/dymki.
  - `@/components/chat/` – Panel mentora, renderowanie KaTeX/LaTeX, szybkie akcje.
  - `@/components/dashboard/` – Projekty, szablony, statystyki ucznia.
  - `@/components/onboarding/` – Kreator pierwszego wejścia (wybór przedmiotów, styl AI).
  - `@/components/ui/` – Komponenty bazowe `shadcn/ui`.
- **Moduły logiki:**
  - `@/lib/ai/` – Klient OpenRouter, prompty agentów (Sentry, Tutor, Reflector), pipeline OCR/LaTeX.
  - `@/lib/db/` – Schemat bazy, migracje, zapytania `pgvector` similarity search.
  - `@/lib/canvas/` – Helpery tldraw, ekstrakcja bounding box, eksport wektorów do wycinka.
