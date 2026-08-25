# AGENTS.md — System Agentowy AI Canvas

Ten dokument definiuje role, interfejsy i zasady współpracy agentów AI w aplikacji **AI Canvas**.

---

## 1. Przegląd Architektury Agentowej

W celu maksymalizacji responsywności, minimalizacji kosztu tokenów oraz zagwarantowania spersonalizowanego doświadczenia dydaktycznego, system dzieli odpowiedzialność na 3 niezależne agenty:

```
                      ┌────────────────────────┐
                      │   Canvas Activity      │
                      │  (Pismo / LaTeX / Crop) │
                      └───────────┬────────────┘
                                  │
                                  ▼ (Debounce 1.2s)
                      ┌────────────────────────┐
                      │      Sentry Agent      │ ◄─── Pamięć długotrwała (pgvector)
                      │ (Szybki Strażnik Live) │
                      └───────────┬────────────┘
                                  │
                ┌─────────────────┴─────────────────┐
                ▼                                   ▼
        [ Brak błędu ]                       [ Wykryto błąd ]
        (Milczy / Oszczędza)                 - Dymek / Badge na Canvasie (x, y)
                                             - Aktualizacja Live HUD
                                             - Przygotowanie kontekstu dla Tutora
                                                    │
                                                    ▼
                                      ┌───────────────────────────┐
                                      │        Tutor Agent        │ ◄─── Prawy Panel Czatu
                                      │  (Sokratejski Nauczyciel) │
                                      └─────────────┬─────────────┘
                                                    │
                                                    ▼ (Koniec sesji / serii)
                                      ┌───────────────────────────┐
                                      │      Reflector Agent      │ ───► Zapis do pgvector
                                      │ (Konsolidator Pamięci)    │
                                      └───────────────────────────┘
```

---

## 2. Definicje Agentów

### 2.1. Sentry Agent (Live Guard / Fast Triage)
- **Cel:** Natychmiastowa, cicha ocena poprawności ostatniego kroku ucznia.
- **Trigger:** Zmiana na canvasie (debounce ~1-1.5s po zakończeniu pociągnięcia).
- **Wejście (Prompt Input):**
  - Ostatni krok: wyekstrahowana formuła LaTeX lub mikro-wycinek obrazu wokół aktywności.
  - Ostatnie 3 kroki z pamięci krótkotrwałej.
  - Wyciąg z `pgvector`: 2 najbardziej pasujące historyczne wzorce błędów ucznia.
  - Zasada czułości: `strict` (natychmiastowy dymek) lub `subtle` (tylko wskaźnik w HUD).
- **Wyjście (JSON Schema):**
  ```json
  {
    "has_error": boolean,
    "severity": "hint" | "warning" | "error",
    "short_hint": string | null,
    "coordinates": { "x": number, "y": number },
    "error_concept": string | null
  }
  ```
- **Zasady zachowania:**
  - Jeśli rozwiązanie jest poprawne lub uczeń jest w trakcie pisania: zwraca `has_error: false`.
  - Nigdy nie podaje gotowego wyniku w `short_hint`, jedynie subtelną uwagę (np. *"Sprawdź znak przy redukcji"*).

---

### 2.2. Tutor Agent (Sokratejski Mentor / Chat Assistant)
- **Cel:** Interaktywna rozmowa z uczniem na bocznym panelu czatu.
- **Trigger:** Wiadomość użytkownika na czacie LUB kliknięcie w podpowiedź w HUD / na canvasie.
- **Metodyka Dydaktyczna:**
  - **Metoda Sokratejska:** Zadawanie pytań kierunkowych, naprowadzanie na samodzielne odkrycie błędu.
  - **Dostosowanie do poziomu:** Zgodnie z profilem ucznia (Szkoła podstawowa / Średnia / Studia).
  - **Obsługa LaTeX i diagramów:** Odpowiedzi formatowane czytelnie z KaTeX (`$...$`, `$$...$$`).
- **Narzędzia i kontekst:**
  - Dostęp do pełnego stanu tablicy (drzewo obiektów lub zrzut).
  - Pamięć długotrwała (profil ucznia).

---

### 2.3. Reflector Agent (Memory Consolidator / Background Worker)
- **Cel:** Analiza wzorców błędów i postępów w celu aktualizacji bazy wektorowej `pgvector`.
- **Trigger:** Zakończenie sesji tablicy, zmiana zadania lub oznaczenie zadania jako ukończone.
- **Zadanie:**
  1. Zbiera wykryte w trakcie sesji pomyłki i pokonane trudności.
  2. Generuje semantyczny opis nowego wzorca (np. *"Często zapomina o dziedzinie przy pierwiastkach"*).
  3. Tworzy embedding wektorowy (np. 1536 dim) i wykonuje `UPSERT` do tabeli `student_longterm_memory`.
