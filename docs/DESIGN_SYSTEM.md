# AI Canvas — Spójny Design System i Wzorce Komponentów

Ten dokument definiuje wytyczne wizualne, tokeny stylów, paletę barw oraz wzorce komponentów UI w aplikacji **AI Canvas**.

---

## 1. Filozofia Wizualna i Zasady Projektowe

- **Edukacyjna Przejrzystość:** Interfejs nie może konkurować z treścią na tablicy. Tablica (`tldraw`) zajmuje 100% obszaru roboczego, a elementy AI są subtelne, zaokrąglone i nieinwazyjne.
- **Canva / Notion Simplicity:** Zaokrąglone karty (`rounded-2xl`, `rounded-3xl`), miękkie cienie (`shadow-sm`, `shadow-md`), czyste tła (`bg-slate-50`, `bg-white`).
- **Wizualna Hierarchia AI (Status & Live Sentry):**
  - 🟢 **Aktywny / Sukces:** Szmaragdowy/Zielony (`emerald-500` / `emerald-600`) — poprawny krok, aktywny nasłuch.
  - 🟡 **Wskazówka / Uwaga:** Bursztynowy/Złoty (`amber-500` / `amber-600`) — dyskretna podpowiedź w HUD i na canvasie.
  - 🔵 **Asystent / Mentor:** Nowoczesny błękit (`blue-600` / `indigo-600`) — elementy czatu, akcje główne, przyciski CTA.
  - 🟣 **Głęboka Analiza / Intent:** Fioletowy (`purple-600`) — funkcja *"Explain My Work"* / rekonstrukcja toku myślenia.

---

## 2. Paleta Barw i Tokeny (Color Palette)

| Rola | Klasa Tailwind | Hex (Podgląd) | Zastosowanie |
|---|---|---|---|
| **Primary (Brand)** | `bg-blue-600` / `text-blue-600` | `#2563eb` | Przyciski CTA, aktywne zakładki, ikony marki |
| **Primary Hover** | `bg-blue-700` | `#1d4ed8` | Stany hover przycisków głównych |
| **Background (App)** | `bg-slate-50` | `#f8fafc` | Tło dashboardu, paneli bocznych |
| **Surface (Card)** | `bg-white` | `#ffffff` | Karty projektów, szablony, dymki |
| **Border (Subtle)** | `border-slate-200` | `#e2e8f0` | Obramowania kart, separatory |
| **Text Primary** | `text-slate-900` | `#0f172a` | Nagłówki, kluczowy tekst |
| **Text Secondary** | `text-slate-500` | `#64748b` | Opisy, daty, metadane |
| **Sentry Hint** | `bg-amber-500` | `#f59e0b` | Dymki wskazówek `(x, y)` na canvasie |
| **Sentry Live OK** | `bg-emerald-500` | `#10b981` | Wskaźnik poprawnego toku obliczeń |

---

## 3. Typografia i Matematyka

- **Font interfejsu:** System sans-serif (`font-sans` / `-apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto...`).
- **Renderowanie Wzorów:** KaTeX z dedykowanym komponentem `KatexRenderer.tsx`:
  - Inline Math: `$ax^2 + bx + c = 0$` (wkomponowane w tekst akapitu).
  - Display Math: `$$\Delta = b^2 - 4ac$$` (wyśrodkowany blok z marginesem pionowym).
- **Skala rozmiarów tekstu:**
  - `text-[10px]` — małe badge, daty, autorzy.
  - `text-xs` (12px) — wiadomości na czacie, opisy kart, etykiety narzędzi.
  - `text-sm` (14px) — nagłówki sekcji, treść kart szablonów.
  - `text-base` / `text-xl` — tytuły stron i modali.

---

## 4. Wzorce Kluczowych Komponentów

### 4.1. Live HUD (`src/components/canvas/LiveHUD.tsx`)
Pływający, zaokrąglony widget w dolnej części canvasu (`fixed bottom-6 left-1/2 -translate-x-1/2`):
- Posiada animowany stan analizy (`Loader2 animate-spin`),
- Kliknięcie przy dostępnej wskazówce automatycznie rozwija panel czatu,
- Półprzezroczyste tło ze szklistym rozmyciem (`backdrop-blur`).

### 4.2. On-Canvas Marker Badges (`src/components/canvas/CanvasBadgeOverlay.tsx`)
Subtelny badge pojawiający się w dokładnych współrzędnych `(x, y)` błędu/wskazówki:
- Kolorystyka: `bg-amber-500 text-amber-950 shadow-xl border border-amber-300`,
- Wyposażony w ikonę żarówki (`Lightbulb`), klikalny tekst i przycisk zamknięcia `(X)`.

### 4.3. Tutor Chat Panel (`src/components/chat/TutorPanel.tsx`)
- Prawy panel boczny (`w-80 md:w-96`) z animacją wejścia (`slide-in-from-right`),
- Dymki wiadomości ucznia (`bg-blue-600 text-white rounded-tr-none`) vs Mentora (`bg-slate-100 text-slate-800 rounded-tl-none`),
- Pigułki szybkich akcji na dole (np. *"Co tutaj zrobiłem?"*, *"Jaki kolejny krok?"*).

### 4.4. Onboarding Modal (`src/components/onboarding/OnboardingModal.tsx`)
- 3-krokowy kreator z paskiem postępu,
- Przycisk szybkiego pominięcia po wyborze przedmiotu,
- Informacja o możliwości modyfikacji stylu w Ustawieniach.
