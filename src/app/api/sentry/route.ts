import { generateText } from 'ai';
import { getOpenRouterProvider, DEFAULT_SENTRY_MODEL } from '@/lib/ai/openrouter-provider';

export async function POST(req: Request) {
  try {
    const { previousStep, currentStep, cachedMemories, customApiKey } = await req.json();

    const openrouter = getOpenRouterProvider(customApiKey);

    const systemPrompt = `
Jesteś inteligentnym asystentem i weryfikatorem matematycznym (Live Sentry & On-Canvas Tutor) w aplikacji AI Canvas.

Twoje zadanie:
1. Jeśli uczeń ZADAJE PYTANIE lub prosi o obliczenie (np. "Ile to 69?", "7 + 5 = ?", "Jak rozwiązać...", "Co to jest..."):
   - "isQuestion": true
   - "isValid": true
   - "confidence": 0.95
   - "thoughtfulResponse": Przemyślana, zrozumiała i życzliwa odpowiedź z formułami LaTeX ($...$), która tłumaczy tok myślenia (2-3 zdania).
   - "shortHint": "Odpowiedź na Twoje pytanie"

2. Jeśli uczeń wykonuje KROK OBLICZENIOWY:
   - Oceń poprawność przejścia z KROKU POPRZEDNIEGO do KROKU AKTUALNEGO.
   - Jeśli jest błąd: "isValid": false, "errorType": "sign_error" | "arithmetic_mistake" | "algebraic_mistake", "thoughtfulResponse": "Wyjaśnienie dlaczego ten krok jest błędny i jak go poprawić.", "shortHint": "Krótka wskazówka".
   - Jeśli jest poprawnie: "isValid": true, "thoughtfulResponse": "", "shortHint": ""

Zwróć odpowiedź TYLKO w czystym formacie JSON:
{
  "isQuestion": true/false,
  "isValid": true/false,
  "confidence": 0.0 do 1.0,
  "errorType": "question" | "sign_error" | "arithmetic_mistake" | "algebraic_mistake" | "incomplete" | "none",
  "shortHint": "Krótka wskazówka",
  "thoughtfulResponse": "Przemyślana, sformatowana w LaTeX odpowiedź / komentarz do wyświetlenia w dymku na tablicy"
}
`;

    const userPrompt = `
Krok poprzedni: "${previousStep || 'Brak'}"
Treść na tablicy: "${currentStep}"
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
        errorType: 'none',
        shortHint: '',
        thoughtfulResponse: '',
        error: error?.message,
      },
      { status: 200 }
    );
  }
}
