# AI Canvas MVP — Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Build the MVP of AI Canvas — a real-time intelligent whiteboard for math learning featuring deterministic checks, Sentry confidence-gated AI evaluation, session-cached memory with pgvector, Socratic Tutor chat, "Explain My Work", and a Canva-style dashboard with onboarding.

**Architecture:** Next.js 15 App Router with Bun. `@tldraw/tldraw` for vector canvas with stroke debounce and bbox calculation. Clean separation of Canvas State and Educational State. Multi-tier Sentry pipeline (Deterministic rule engine first -> fallback to LLM). Session-cached student memory loaded at task start with pgvector long-term persistence. Provider-agnostic AI layer.

**Tech Stack:** Next.js 15, React 19, TypeScript, Bun, Tailwind CSS, `shadcn/ui`, Lucide Icons, `@tldraw/tldraw`, KaTeX, Supabase (PostgreSQL + pgvector), OpenRouter / Provider-agnostic AI client.

## Global Constraints

- Package manager and runtime is strictly `Bun` (`bun run`, `bun test`, `bun add`).
- No file > 300 lines (modular architecture).
- Never query pgvector per-stroke (use session-cached memory).
- No unoptimized full-canvas screenshots (use LaTeX/text or local micro-crops).
- No state-in-deps useEffect loops (use `useRef`).
- Strict TypeScript types — no anonymous `any`.

---

### Task 1: Project Scaffolding & Core Dependencies

**Files:**
- Create: `package.json`, `tsconfig.json`, `next.config.ts`, `tailwind.config.ts`, `postcss.config.mjs`, `components.json`
- Create: `src/app/layout.tsx`, `src/app/page.tsx`, `src/app/globals.css`
- Test: `tests/scaffold.test.ts`

**Interfaces:**
- Produces: Working Next.js 15 + Bun dev environment, Tailwind CSS, `shadcn/ui` base, `@tldraw/tldraw` and `katex` imports.

- [ ] **Step 1: Initialize Next.js project with Bun and essential packages**
  Run:
  ```bash
  bun create next-app . --typescript --tailwind --eslint --app --src-dir --import-alias "@/*" --use-bun
  bun add @tldraw/tldraw katex lucide-react clsx tailwind-merge class-variance-authority
  bun add -d @types/katex @types/node vitest
  ```

- [ ] **Step 2: Setup Vitest test runner configuration**
  Create `vitest.config.ts`:
  ```ts
  import { defineConfig } from 'vitest/config';
  import path from 'path';

  export default defineConfig({
    test: {
      environment: 'node',
      globals: true,
    },
    resolve: {
      alias: {
        '@': path.resolve(__dirname, './src'),
      },
    },
  });
  ```

- [ ] **Step 3: Create smoke test and verify test pipeline**
  Create `tests/scaffold.test.ts`:
  ```ts
  import { describe, it, expect } from 'vitest';

  describe('Scaffold Smoke Test', () => {
    it('runs vitest with bun successfully', () => {
      expect(1 + 1).toBe(2);
    });
  });
  ```
  Run: `bun test` or `bun vitest run`
  Expected: PASS

- [ ] **Step 4: Commit**
  ```bash
  git add .
  git commit -m "chore: scaffold Next.js 15 project with Bun, tldraw, Tailwind, and Vitest"
  ```

---

### Task 2: Core Domain Models & Educational State Types

**Files:**
- Create: `src/lib/types/canvas.ts`
- Create: `src/lib/types/education.ts`
- Create: `src/lib/types/memory.ts`
- Create: `src/lib/types/ai.ts`
- Test: `tests/types.test.ts`

**Interfaces:**
- Produces: `StepContext`, `EducationalStep`, `DetectedError`, `StudentMemory`, `MemoryType`, `SentryResult`, `VisionModel`, `TextModel`.

- [ ] **Step 1: Write type verification test**
  Create `tests/types.test.ts`:
  ```ts
  import { describe, it, expect } from 'vitest';
  import { EducationalStep, SentryResult, MemoryType } from '@/lib/types/education';

  describe('Domain Types', () => {
    it('instantiates valid EducationalStep structure', () => {
      const step: EducationalStep = {
        id: 'step-1',
        sessionId: 'session-1',
        stepOrder: 1,
        latex: '2x + 3 = 7',
        detectedIntent: 'solve_equation',
        confidence: 0.95,
        bbox: { x: 100, y: 100, width: 200, height: 50 },
        createdAt: new Date().toISOString()
      };
      expect(step.latex).toBe('2x + 3 = 7');
    });
  });
  ```

- [ ] **Step 2: Implement domain type definitions**
  Create `src/lib/types/education.ts`, `src/lib/types/memory.ts`, `src/lib/types/ai.ts`, `src/lib/types/canvas.ts`.
  Ensure `MemoryType` = `'misconception' | 'weakness' | 'strength' | 'habit' | 'preference' | 'mastery'`.

- [ ] **Step 3: Run test to verify**
  Run: `bun test`
  Expected: PASS

- [ ] **Step 4: Commit**
  ```bash
  git add src/lib/types/ tests/types.test.ts
  git commit -m "feat: define domain models for educational state, memory, and AI interfaces"
  ```

---

### Task 3: Deterministic Algebraic Checking & Intent Detection

**Files:**
- Create: `src/lib/interpretation/math-parser.ts`
- Create: `src/lib/interpretation/intent-detector.ts`
- Create: `src/lib/interpretation/deterministic-checker.ts`
- Test: `tests/deterministic-checker.test.ts`

**Interfaces:**
- Consumes: `EducationalStep`, `StepContext` from `src/lib/types/education.ts`
- Produces:
  `detectIntent(latex: string): string`
  `checkStepEquivalence(prevLatex: string, currLatex: string): { isEquivalent: boolean; operation?: string; error?: string }`

- [ ] **Step 1: Write failing tests for equation step verification**
  Create `tests/deterministic-checker.test.ts`:
  ```ts
  import { describe, it, expect } from 'vitest';
  import { checkStepEquivalence } from '@/lib/interpretation/deterministic-checker';

  describe('Deterministic Step Equivalence', () => {
    it('detects valid linear equation step: 2x + 3 = 7 -> 2x = 4', () => {
      const result = checkStepEquivalence('2x + 3 = 7', '2x = 4');
      expect(result.isEquivalent).toBe(true);
      expect(result.operation).toBe('subtract_constant');
    });

    it('detects invalid linear equation step: 3x = 9 -> x = 9 (missing division)', () => {
      const result = checkStepEquivalence('3x = 9', 'x = 9');
      expect(result.isEquivalent).toBe(false);
      expect(result.error).toContain('division');
    });
  });
  ```

- [ ] **Step 2: Run test to verify failure**
  Run: `bun test`
  Expected: FAIL

- [ ] **Step 3: Implement algebraic equivalence rules and intent detector**
  Implement lightweight rule-based parser for linear expressions, constant movements, sign changes, and factoring checks in `src/lib/interpretation/`.

- [ ] **Step 4: Run test to verify pass**
  Run: `bun test`
  Expected: PASS

- [ ] **Step 5: Commit**
  ```bash
  git add src/lib/interpretation/ tests/deterministic-checker.test.ts
  git commit -m "feat: implement deterministic algebraic checks and intent detection"
  ```

---

### Task 4: AI Provider Abstraction & Sentry Pipeline

**Files:**
- Create: `src/lib/ai/provider-interface.ts`
- Create: `src/lib/ai/openrouter-client.ts`
- Create: `src/lib/ai/sentry-evaluator.ts`
- Test: `tests/sentry-evaluator.test.ts`

**Interfaces:**
- Consumes: `checkStepEquivalence`, `StudentMemory`, `StepContext`
- Produces: `evaluateStep(context: SentryInput): Promise<SentryResult>`

- [ ] **Step 1: Write failing tests for Sentry confidence gating and fallback**
  Create `tests/sentry-evaluator.test.ts`:
  ```ts
  import { describe, it, expect } from 'vitest';
  import { SentryEvaluator } from '@/lib/ai/sentry-evaluator';
  import { MockAIModel } from '@/lib/ai/mock-model';

  describe('Sentry Pipeline', () => {
    it('uses deterministic result without calling LLM when confident', async () => {
      const mockModel = new MockAIModel();
      const sentry = new SentryEvaluator(mockModel);
      const res = await sentry.evaluate({
        previousStep: '2x + 3 = 7',
        currentStep: '2x = 4',
        cachedMemories: [],
        bbox: { x: 10, y: 10, width: 100, height: 30 }
      });
      expect(res.hasError).toBe(false);
      expect(mockModel.callCount).toBe(0); // 0 token cost!
    });
  });
  ```

- [ ] **Step 2: Implement Provider-Agnostic AI Client and Sentry Pipeline**
  Implement `OpenRouterClient`, `MockAIModel`, `SentryEvaluator` with confidence threshold gating (`<0.75` silent, `0.75-0.90` hud, `>0.90` badge).

- [ ] **Step 3: Run test to verify pass**
  Run: `bun test`
  Expected: PASS

- [ ] **Step 4: Commit**
  ```bash
  git add src/lib/ai/ tests/sentry-evaluator.test.ts
  git commit -m "feat: implement provider-agnostic AI client and confidence-gated Sentry pipeline"
  ```

---

### Task 5: Database Schema, Session Memory Cache & Supabase Repository

**Files:**
- Create: `src/lib/db/supabase-client.ts`
- Create: `src/lib/db/memory-repository.ts`
- Create: `supabase/migrations/20260825_initial_schema.sql`
- Test: `tests/memory-repository.test.ts`

**Interfaces:**
- Produces:
  `getCachedSessionMemories(userId: string, topic: string): Promise<StudentMemory[]>`
  `saveStudentMemory(memory: Omit<StudentMemory, 'id'>): Promise<void>`
  `saveProjectSession(session: ProjectSession): Promise<string>`

- [ ] **Step 1: Write SQL migration file with pgvector support & RLS**
  Write `supabase/migrations/20260825_initial_schema.sql` containing tables `profiles`, `projects`, `project_sessions`, `educational_steps`, `detected_errors`, `student_longterm_memory` (with `vector(1536)` and RLS).

- [ ] **Step 2: Write tests for memory repository and session cache**
  Create `tests/memory-repository.test.ts` verifying memory fetching, ranking, and deduplication.

- [ ] **Step 3: Implement Memory Repository with fallback local/mock store**
  Create `src/lib/db/memory-repository.ts` with transparent offline/localStorage fallback for unregistered users.

- [ ] **Step 4: Run test to verify pass**
  Run: `bun test`
  Expected: PASS

- [ ] **Step 5: Commit**
  ```bash
  git add src/lib/db/ supabase/ tests/memory-repository.test.ts
  git commit -m "feat: implement database schema, pgvector migrations, and cached memory repository"
  ```

---

### Task 6: Canvas Workspace with tldraw, Live HUD & Coordinate Badges

**Files:**
- Create: `src/components/canvas/TldrawCanvas.tsx`
- Create: `src/components/canvas/LiveHUD.tsx`
- Create: `src/components/canvas/CanvasBadgeOverlay.tsx`
- Create: `src/components/canvas/CanvasTopBar.tsx`
- Create: `src/hooks/use-stroke-debounce.ts`
- Create: `src/app/canvas/[id]/page.tsx`
- Test: `tests/stroke-debounce.test.ts`

**Interfaces:**
- Consumes: `tldraw`, `SentryEvaluator`, `LiveHUD`
- Produces: Full interactive canvas with real-time HUD, toggleable AI Live Mode, and clickable on-canvas hint badges.

- [ ] **Step 1: Implement stroke debounce hook and tests**
  Create `src/hooks/use-stroke-debounce.ts` and test debounce timing with fake timers.

- [ ] **Step 2: Build LiveHUD component and CanvasBadgeOverlay**
  Create reactive status badge (Active / Analyzing / Hint) and coordinate pin overlay `(x, y)`.

- [ ] **Step 3: Build TldrawCanvas container with custom UI integration**
  Integrate `Tldraw` with top navigation bar, toggle switch for Live AI mode, and hook subscription.

- [ ] **Step 4: Commit**
  ```bash
  git add src/components/canvas/ src/hooks/ src/app/canvas/ tests/stroke-debounce.test.ts
  git commit -m "feat: build tldraw canvas workspace with Live HUD and coordinate hint overlays"
  ```

---

### Task 7: Socratic Tutor Chat & "Explain My Work" Feature

**Files:**
- Create: `src/components/chat/TutorPanel.tsx`
- Create: `src/components/chat/KatexRenderer.tsx`
- Create: `src/lib/ai/tutor-pipeline.ts`
- Create: `src/lib/ai/explain-work.ts`
- Test: `tests/tutor-pipeline.test.ts`

**Interfaces:**
- Consumes: `StepContext[]`, `StudentMemory[]`, `KatexRenderer`
- Produces: Socratic conversation stream, LaTeX math rendering, and multi-step reasoning reconstruction.

- [ ] **Step 1: Write test for "Explain My Work" reasoning reconstructor**
  Create `tests/tutor-pipeline.test.ts` testing reconstruction of selected steps.

- [ ] **Step 2: Implement Tutor pipeline with Socratic prompting & LaTeX rendering**
  Create `src/components/chat/KatexRenderer.tsx` and `src/lib/ai/tutor-pipeline.ts`.

- [ ] **Step 3: Implement collapsible TutorPanel UI with quick action buttons**
  Build chat input, streaming messages, "Explain My Work" trigger button, and suggestion pills.

- [ ] **Step 4: Run test to verify pass**
  Run: `bun test`
  Expected: PASS

- [ ] **Step 5: Commit**
  ```bash
  git add src/components/chat/ src/lib/ai/tutor-pipeline.ts src/lib/ai/explain-work.ts tests/tutor-pipeline.test.ts
  git commit -m "feat: implement Socratic Tutor chat panel and 'Explain My Work' reasoning feature"
  ```

---

### Task 8: Onboarding Flow, Canva-Style Dashboard & Templates

**Files:**
- Create: `src/components/onboarding/OnboardingModal.tsx`
- Create: `src/components/dashboard/DashboardHeader.tsx`
- Create: `src/components/dashboard/TemplateCarousel.tsx`
- Create: `src/components/dashboard/ProjectGrid.tsx`
- Create: `src/lib/templates/math-templates.ts`
- Create: `src/app/page.tsx` (Dashboard)
- Test: `tests/onboarding.test.ts`

**Interfaces:**
- Produces: 
  - First-time onboarding dialog (subject selection, quick skip, settings info note).
  - Canva-like home dashboard with math templates ("Równania liniowe", "Wzory skróconego mnożenia", "Pusta tablica").
  - Project creation and redirection to `/canvas/[id]`.

- [ ] **Step 1: Write tests for onboarding storage and skip logic**
  Test default preferences and skipping mechanism.

- [ ] **Step 2: Build OnboardingModal component with subject selector and skip button**
  Include the explicit notice: *"Styl mentora i czułość możesz w każdej chwili dostosować w Ustawieniach"*.

- [ ] **Step 3: Build Dashboard, TemplateCarousel, and ProjectGrid**
  Assemble the main page with modern Canva-style cards, search filter, and quick create.

- [ ] **Step 4: Run test to verify pass**
  Run: `bun test`
  Expected: PASS

- [ ] **Step 5: Commit**
  ```bash
  git add src/components/onboarding/ src/components/dashboard/ src/lib/templates/ src/app/page.tsx tests/onboarding.test.ts
  git commit -m "feat: build onboarding wizard, Canva-style dashboard, and educational templates"
  ```

---

### Task 9: End-to-End Verification & Walkthrough

**Files:**
- Test: `tests/e2e-workflow.test.ts`
- Documentation: `docs/superpowers/plans/2026-08-25-ai-canvas-mvp.md`, `walkthrough.md`

- [ ] **Step 1: Write integration test covering full equation flow (`2x + 3 = 7 -> 2x = 4 -> x = 2`)**
  Verify that deterministic checker passes, Sentry remains silent, and Tutor can explain the full solution.

- [ ] **Step 2: Run full test suite & lint verification**
  ```bash
  bun run lint
  bun run typecheck
  bun test
  ```

- [ ] **Step 3: Create walkthrough documentation and verify final build**
  ```bash
  bun run build
  ```

- [ ] **Step 4: Final commit**
  ```bash
  git add .
  git commit -m "chore: complete MVP implementation with all tests passing"
  ```
