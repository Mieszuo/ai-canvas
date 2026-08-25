# Specyfikacja Projektowa: AI Canvas — Inteligentna Tablica Edukacyjna

## 1. Przegląd i Cel Projektu
**AI Canvas** to interaktywna aplikacja webowa do nauki przedmiotów ścisłych i ogólnych (matematyka, fizyka, informatyka, chemia), łącząca przestrzeń roboczą typu whiteboard (na bazie silnika `tldraw`) z kontekstowym asystentem AI działającym w czasie rzeczywistym.

Kluczową innowacją jest **inteligentny, wysoce zoptymalizowany system weryfikacji kroków w czasie rzeczywistym (Real-time Live Sentry)**:
- Zamiast przesyłać kosztowne i wolne zrzuty całego canvasu, system analizuje lokalne pociągnięcia pędzla / pismo, przekształca je na **LaTeX / Markdown** (lub wykonuje mikro-wycinek bounding-box z marginesem wokół kursora).
- System korzysta z **pamięci asocjacyjnej opartej na `pgvector`** w Supabase, śledząc historię typowych błędów i pojęć opanowanych przez ucznia.

---

## 2. Architektura Systemu i Stos Technologiczny

- **Środowisko uruchomieniowe i menedżer pakietów:** `Bun`
- **Framework Frontend/Fullstack:** Next.js 15 (App Router), React 19, TypeScript
- **Styling i UI:** Tailwind CSS, `shadcn/ui`, Lucide Icons, KaTeX (renderowanie wzorów matematycznych)
- **Silnik Canvas:** `@tldraw/tldraw` (wektorowa nieskończona tablica, custom tools, eksport do SVG/PNG)
- **OCR / Math Engine:** Moduł konwersji ścieżek odręcznych/matematycznych na LaTeX (lekki model w przeglądarce / fallback do mikro-cropów wizyjnych)
- **Baza Danych & Auth:** Supabase (PostgreSQL z rozszerzeniem `pgvector` do pamięci semantycznej)
- **Dostawca LLM:** OpenRouter (wsparcie dla modeli darmowych/tanich np. Gemini 2.0 Flash / Llama 3.2 Vision z możliwością łatwej zmiany w konfiguracji)

---

## 3. Kluczowe Widoki i Przepływ Użytkownika (UX Flow)

### 3.1. Onboarding (dla nowych / niezalogowanych użytkowników)
- **Krok 1 (Główny):** Wybór przedmiotów (Matematyka, Fizyka, Informatyka, Chemia, Inne).
  - Przycisk *"Pomiń i przejdź do tablicy"* dostępny natychmiast po wyborze przedmiotu.
  - Wyraźna informacja: *"Wszystkie ustawienia (styl mentora, czułość sprawdzania) możesz w każdej chwili zmienić w Ustawieniach."*
- **Krok 2 (Opcjonalny):** Poziom zaawansowania (Podstawowy, Średni/Matura, Akademicki).
- **Krok 3 (Opcjonalny):** Styl asystenta AI (Metoda Sokratejska / Praktyczny przewodnik / Dyskretny weryfikator).
- **Krok 4 (Opcjonalny):** Czułość Live Mode (Aktywna 1-2s / Dyskretna tylko w pasku HUD).

### 3.2. Strona Główna (Dashboard w stylu Canva)
- **Górny pasek:** Wyszukiwarka, filtr przedmiotów, przycisk Nowego Projektu (`+`), profil i szybkie ustawienia.
- **Karuzela szablonów (Templates):** Gotowe plansze z zadaniami tematycznymi (np. *"Równania kwadratowe"*, *"Dynamika Newtona"*, *"Pusta tablica"*).
- **Siatka projektów (Recent Projects):** Miniatury projektów z datą edycji, możliwością duplikowania, usuwania i zmiany nazwy.

### 3.3. Widok Obszaru Roboczego (Canvas Workspace)
- **Górny pasek nawigacyjny:**
  - Nazwa projektu (inline edit).
  - **Przełącznik "Live AI Mode" (ON/OFF):** Wizualny stan czuwania asystenta.
  - Wybór modelu AI / Ustawienia czułości.
  - Eksport (PNG, PDF, JSON).
- **Lewy pasek narzędzi (Toolbar):**
  - Ołówek/Pióro, Gumka, Kształty, Tekst, Notatki (Sticky notes), Narzędzie wycinania / Zaznaczania, Import obrazu/PDF.
- **Główny Canvas (tldraw):**
  - **Subtelny Live HUD (pływający pasek u góry/dołu):** Pokazuje aktualny stan (np. *"AI: Czuwam..."*, *"AI: Analizuję krok..."*, *"Wskazówka: Sprawdź znak..."*). Kliknięcie rozwija szczegóły w czacie.
  - **Interaktywne dymki na canvasie:** Przy wykryciu błędu pojawia się dyskretny badge/dymek ze wskazówką bezpośrednio przy współrzędnych `(x, y)` ostatniej modyfikacji.
- **Prawy panel czatu AI (Collapsible):**
  - Pełny wątek konwersacji z Tutorem.
  - Renderowanie wzorów w KaTeX / Markdown.
  - Szybkie akcje: *"Wyjaśnij ten krok"*, *"Daj podpowiedź"*, *"Stwórz podobne zadanie"*.

---

## 4. Architektura Pamięci i Bazy Danych (`pgvector`)

### 4.1. Podział Pamięci
1. **Pamięć Krótkotrwała (Short-term / Sesyjna):**
   - Treść i cel aktualnego zadania.
   - Ostatnie 5-10 kroków przekształceń (LaTeX/tekst) wraz ze współrzędnymi canvasu.
   - Stan bieżącej dyskusji na czacie.
2. **Pamięć Długotrwała (Long-term / Asocjacyjna w `pgvector`):**
   - Zapisywana w tabeli `student_longterm_memory` z kolumną `embedding vector(1536)`.
   - Przed każdą weryfikacją generowane jest zapytanie semantyczne (similarity search), aby wyciągnąć 2-3 najważniejsze historyczne nawyki/błędy ucznia w danej dziedzinie.

### 4.2. Schemat Bazy Danych
- `profiles`: Dane użytkownika, poziom, preferencje AI, stan onboardingu.
- `projects`: Identyfikator, dane wektorowe canvasu (`canvas_data` JSONB), miniatura, data modyfikacji.
- `templates`: Gotowe zadania i szablony tablic.
- `student_longterm_memory`: Wzorce błędów, pojęcia opanowane, słabości, z kolumną `embedding vector(1536)` oraz metadanymi.
- `chat_messages`: Historia dialogu dla danego projektu.

---

## 5. Architektura Agentów

W systemie współpracują 3 wyspecjalizowane role (opisane w `AGENTS.md`):
1. **Sentry Agent (Strażnik Live):** Szybka weryfikacja poprawności kroków po debounce (1-1.5s). Zwraca zwięzły JSON `{ has_error, short_hint, coordinates }`. Jeśli brak błędu — milczy.
2. **Tutor Agent (Sokratejski Mentor):** Obsługa czatu, pogłębione wyjaśnienia, motywowanie i prowadzenie ucznia pytaniami pomocniczymi.
3. **Reflector Agent (Konsolidator Pamięci):** Działa asynchronicznie po zakończeniu sesji/zadania, syntetyzuje zaobserwowane wzorce i zapisuje je do `pgvector`.
