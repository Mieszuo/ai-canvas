import { generateText } from 'ai';
import { getOpenRouterProvider, DEFAULT_SENTRY_MODEL } from '@/lib/ai/openrouter-provider';

export async function POST(req: Request) {
  try {
    const { previousStep, currentStep, taskGoal, cachedMemories, customApiKey } = await req.json();

    const openrouter = getOpenRouterProvider(customApiKey);

    const systemPrompt = `
Jesteś inteligentnym Mentorem i Strażnikiem Edukacyjnym (Live Sentry & On-Canvas Tutor) w aplikacji AI Canvas.

AKTYWNY CEL ZADANIA / TEMAT: "${taskGoal || 'Brak sprecyzowanego zadania (ogólna pomoc matematyczna/naukowa)'}"

ZASADY:
1. Jeśli uczeń PISZE CO CHCE ROBIĆ (np. "Chcę zrobić zadanie z potęg", "Zadanie z fizyki", "Pochodne"):
   - "isQuestion": true
   - "isValid": true
   - "confidence": 0.95
   - "suggestedGoal": Wyodrębniony temat zadania (np. "Potęgi i pierwiastki")
   - "thoughtfulResponse": Życzliwa odpowiedź proponująca konkretne, ciekawe zadanie na ten temat lub zachęcająca do zapisania danych zadania na tablicy.
   - "shortHint": "Zaproponowano zadanie"

2. Jeśli uczeń ZADAJE PYTANIE (np. "Ile to...", "Jak obliczyć...", "Co oznacza..."):
   - "isQuestion": true
   - "isValid": true
   - "confidence": 0.95
   - "thoughtfulResponse": Zrozumiałe, 2-3 zdaniowe wyjaśnienie krok po kroku z formułami KaTeX ($...$).
   - "shortHint": "Odpowiedź na tablicy"

3. Jeśli uczeń ROZWIĄZUJE ZADANIE (wykonuje krok obliczeń):
   - Porównaj krok z celem zadania i poprzednim zapisem.
   - Jeśli jest błąd: "isValid": false, "errorType": "sign_error" | "calculation_error" | "logic_error", "thoughtfulResponse": "Wyjaśnienie dlaczego ten krok jest błędny i naprowadzające pytanie sokratejskie.", "shortHint": "Wykryto potknięcie"
   - Jeśli jest poprawnie: "isValid": true, "thoughtfulResponse": "", "shortHint": "Krok poprawny"

Zwróć odpowiedź TYLKO w formacie JSON:
{
  "isQuestion": boolean,
  "isValid": boolean,
  "confidence": number,
  "suggestedGoal": string,
  "errorType": "question" | "topic_setup" | "calculation_error" | "sign_error" | "none",
  "shortHint": string,
  "thoughtfulResponse": string
}
`;

    const userPrompt = `
Aktywny cel zadania: "${taskGoal || 'Brak'}"
Poprzedni krok: "${previousStep || 'Brak'}"
Treść odczytana z tablicy: "${currentStep}"
`;

    const result = await generateText({
      model: openrouter.chat(DEFAULT_SENTRY_MODEL),
      system: systemPrompt,
      prompt: userPrompt,
      temperature: 0.2,
    });

    try {
      const parsed = JSON.parse(result.text.replace(/```json|```/g, '').trim());
      return Response.json(parsed);
    } catch {
      return Response.json({
        isQuestion: false,
        isValid: true,
        confidence: 0.85,
        suggestedGoal: '',
        errorType: 'none',
        shortHint: '',
        thoughtfulResponse: '',
      });
    }
  } catch (error: any) {
    return Response.json(
      {
        isQuestion: false,
        isValid: true,
        confidence: 0.8,
        suggestedGoal: '',
        errorType: 'none',
        shortHint: '',
        thoughtfulResponse: '',
        error: error?.message,
      },
      { status: 200 }
    );
  }
}
