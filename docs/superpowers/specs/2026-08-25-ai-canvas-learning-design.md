# Specyfikacja Projektowa: AI Canvas — Inteligentna Tablica Edukacyjna (MVP v1.0)

## 1. Przegląd i Cel Produktu
**AI Canvas** to inteligentna platforma edukacyjna łącząca tablicę wektorową (`tldraw`) z kontekstowym asystentem AI weryfikującym poprawność toku rozumowania ucznia w czasie rzeczywistym.

Główna wartość: **Whiteboard → Rozpoznanie toku rozumowania → Wielowarstwowa weryfikacja (Deterministyczna + Sentry) → Asocjacyjna pamięć modelu ucznia (`pgvector`).**

---

## 2. Architektura Systemu i Warstwy Danych

### 2.1. Rozdzielenie Stanu: Canvas State vs Educational State
Aplikacja rygorystycznie rozdziela surowe dane graficzne od semantycznego stanu edukacyjnego:

```
┌─────────────────────────────────────────────────────────────┐
│                        CANVAS STATE                         │
│ (tldraw: strokes, shapes, text, images, bboxes, zoom, pan)  │
└──────────────────────────────┬──────────────────────────────┘
                               │
                      Interpretation Layer
             (Stroke Grouping + Math/LaTeX OCR + Intent)
                               │
                               ▼
┌─────────────────────────────────────────────────────────────┐
│                      EDUCATIONAL STATE                      │
│ (educational_steps: recognized LaTeX, intent, operation,    │
│  confidence, detected_errors, active_hints, task_goal)      │
└─────────────────────────────────────────────────────────────┘
```

### 2.2. Wielopoziomowy Pipeline Weryfikacji (Multi-Tier Sentry Pipeline)
Sentry nie odpytuje LLM przy każdym pociągnięciu pędzla:

```
Pociągnięcie na Canvasie (Stroke)
    │
    ▼ (Debounce 1.0 - 1.2s)
Lokalne grupowanie stroke'ów & Ekstrakcja LaTeX
    │
    ▼
Intent Detection (np. solve_equation, factor_expression, simplify)
    │
    ▼
Warstwa 1: Sprawdzenie Deterministyczne (Lokalny parser algebraiczny / reguły)
    │
    ├── [ Błąd oczywisty (np. 3x=9 -> x=9) ] ──► Natychmiastowy feedback (0 tokenów!)
    │
    ├── [ Krok poprawny (algebraicznie równoważny) ] ──► Status: OK, Sentry milczy
    │
    └── [ Niejednoznaczny / Wymaga interpretacji ]
            │
            ▼
    Warstwa 2: Sentry Evaluator (LLM z buforowanym profilem sesji)
            │
            ├── Confidence < 0.75 ──► Milczenie (brak false positives)
            ├── Confidence 0.75 - 0.90 ──► Dyskretna kropka/status w HUD
            └── Confidence > 0.90 ──► Subtelny badge/dymek ze wskazówką (x, y)
```

---

## 3. Trzy Pipeline'y AI i Asocjacyjna Pamięć Ucznia

### 3.1. Sentry Pipeline (Szybki, Bezstanowy Weryfikator)
- **Charakterystyka:** Lekki, prawie stateless.
- **Kontekst:**
  - Ostatnie 5-10 logicznych kroków (`StepContext` z LaTeX, operacją, bounding boxem).
  - Pamięć podręczna sesji (3-5 najważniejszych wzorców ucznia pobranych na starcie zadania – zero zapytań wektorowych per stroke!).
- **Wyjście:** Zwięzły JSON z poziomem pewności (`confidence`), typem błędu i koordynatami.

### 3.2. Tutor Pipeline (Stanowy Mentor & "Explain My Work")
- **Charakterystyka:** Prawy panel czatu + interakcje z zaznaczonym obszarem.
- **Funkcja "Explain My Work":** Uczeń zaznacza fragment obliczeń, a Tutor rekonstruuje logiczny ciąg operacji (np. *„1. Rozłożyłeś na czynniki... 2. Zastosowałeś własność iloczynu zerowego...”*).
- **Metodyka:** Sokratejska – zadaje pytania naprowadzające, nie podaje gotowych wyników.

### 3.3. Reflector Pipeline (Asynchroniczny Konsolidator Pamięci)
- **Charakterystyka:** Worker działający w tle po zakończeniu zadania / sesji.
- **Zadanie:** Analizuje przebieg kroków, syntetyzuje wnioski, deduplikuje i generuje embeddingi do `student_longterm_memory` w `pgvector`.
- **Typy pamięci (`MemoryType`):**
  - `misconception` (błędne przekonania, np. mylenie wzorów)
  - `weakness` (trudności w konkretnych operacjach)
  - `strength` (opanowane działy i mocne strony)
  - `habit` (nawyki, np. pomijanie założeń/dziedziny)
  - `preference` (preferowany styl nauki)
  - `mastery` (potwierdzone opanowanie tematu)

---

## 4. Zakres MVP (Mathematics First)

W pierwszej wersji system koncentruje się na **matematyce szkolnej i średniej**:
1. Równania i nierówności liniowe oraz kwadratowe.
2. Upraszczanie wyrażeń algebraicznych i wzory skróconego mnożenia.
3. Ułamki zwykłe i dziesiętne, proporcje i procenty.
4. Potęgi i pierwiastki (w tym dziedzina).

---

## 5. Schemat Bazy Danych (Supabase / PostgreSQL + pgvector)

```sql
CREATE EXTENSION IF NOT EXISTS vector;

-- 1. Profile użytkowników
CREATE TABLE profiles (
    id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
    email TEXT,
    full_name TEXT,
    education_level TEXT, -- 'primary' | 'secondary_basic' | 'secondary_extended' | 'higher'
    tutor_style TEXT DEFAULT 'socratic', -- 'socratic' | 'practical' | 'subtle'
    live_sensitivity TEXT DEFAULT 'balanced', -- 'active' | 'balanced' | 'hud_only'
    onboarding_completed BOOLEAN DEFAULT false,
    created_at TIMESTAMPTZ DEFAULT now(),
    updated_at TIMESTAMPTZ DEFAULT now()
);

-- 2. Projekty (Tablice)
CREATE TABLE projects (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
    title TEXT NOT NULL DEFAULT 'Bez tytułu',
    category TEXT DEFAULT 'math',
    canvas_data JSONB NOT NULL, -- Surowy stan wektorów tldraw
    thumbnail_url TEXT,
    created_at TIMESTAMPTZ DEFAULT now(),
    updated_at TIMESTAMPTZ DEFAULT now()
);

-- 3. Sesje rozwiązywania zadań w projekcie
CREATE TABLE project_sessions (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    project_id UUID NOT NULL REFERENCES projects(id) ON DELETE CASCADE,
    user_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
    task_goal TEXT,
    status TEXT DEFAULT 'in_progress', -- 'in_progress' | 'completed' | 'abandoned'
    started_at TIMESTAMPTZ DEFAULT now(),
    ended_at TIMESTAMPTZ
);

-- 4. Zarejestrowane kroki edukacyjne (Educational State)
CREATE TABLE educational_steps (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    session_id UUID NOT NULL REFERENCES project_sessions(id) ON DELETE CASCADE,
    step_order INT NOT NULL,
    latex TEXT,
    text_content TEXT,
    detected_intent TEXT, -- 'solve_equation' | 'factor' | 'simplify' | 'substitute'
    operation TEXT, -- 'subtract_both_sides', 'expand_parentheses'
    confidence FLOAT DEFAULT 1.0,
    bbox JSONB, -- { x, y, width, height }
    created_at TIMESTAMPTZ DEFAULT now()
);

-- 5. Wykryte błędy / zdarzenia Sentry
CREATE TABLE detected_errors (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    step_id UUID REFERENCES educational_steps(id) ON DELETE CASCADE,
    error_concept TEXT NOT NULL,
    severity TEXT NOT NULL, -- 'hint' | 'warning' | 'error'
    short_hint TEXT,
    verified_by TEXT NOT NULL, -- 'deterministic' | 'sentry_llm'
    resolved BOOLEAN DEFAULT false,
    created_at TIMESTAMPTZ DEFAULT now()
);

-- 6. Pamięć Długotrwała Ucznia (pgvector)
CREATE TABLE student_longterm_memory (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
    concept TEXT NOT NULL,
    memory_type TEXT NOT NULL, -- 'misconception' | 'weakness' | 'strength' | 'habit' | 'preference' | 'mastery'
    description TEXT NOT NULL,
    occurrence_count INT DEFAULT 1,
    embedding vector(1536),
    last_detected_at TIMESTAMPTZ DEFAULT now()
);

-- 7. Wiadomości czatu
CREATE TABLE chat_messages (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    project_id UUID NOT NULL REFERENCES projects(id) ON DELETE CASCADE,
    session_id UUID REFERENCES project_sessions(id) ON DELETE SET NULL,
    sender TEXT NOT NULL, -- 'user' | 'assistant' | 'system_hint'
    content TEXT NOT NULL,
    referenced_step_ids UUID[],
    created_at TIMESTAMPTZ DEFAULT now()
);
```

---

## 6. Abstrakcja Dostawców AI (Provider-Agnostic Interface)

Architektura nie jest twardo powiązana z żadnym konkretnym modelem:

```ts
export interface TextModel {
  generate(input: TextInput): Promise<TextResult>;
  stream(input: TextInput): AsyncIterable<string>;
}

export interface VisionModel {
  analyze(input: VisionInput): Promise<VisionResult>;
}

export interface AIProviderConfig {
  sentryModel: TextModel | VisionModel;
  tutorModel: TextModel;
  reflectorModel: TextModel;
  embeddingModel: { getEmbedding(text: string): Promise<number[]> };
}
```
