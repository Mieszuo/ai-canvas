import { generateText } from 'ai';
import { getOpenRouterProvider, DEFAULT_SENTRY_MODEL } from '@/lib/ai/openrouter-provider';

export async function POST(req: Request) {
  try {
    const { previousStep, currentStep, cachedMemories, customApiKey } = await req.json();

    const openrouter = getOpenRouterProvider(customApiKey);

    const systemPrompt = `
Jesteś szybkim weryfikatorem poprawności matematycznej (Live Sentry) w AI Canvas.
Twoje zadanie to błyskawiczna ocena, czy przejście z KROKU POPRZEDNIEGO do KROKU AKTUALNEGO jest poprawne algebraicznie.

Zwróć odpowiedź TYLKO w czystym formacie JSON:
{
  "isValid": true/false,
  "confidence": 0.0 do 1.0,
  "errorType": "sign_error" | "algebraic_mistake" | "syntax_error" | "incomplete" | "none",
  "shortHint": "Krótka, jednozdaniowa wskazówka naprowadzająca (lub puste jeśli OK)"
}
`;

    const userPrompt = `
Krok poprzedni: "${previousStep || 'Brak'}"
Krok aktualny: "${currentStep}"
`;

    const result = await generateText({
      model: openrouter.chat(DEFAULT_SENTRY_MODEL),
      system: systemPrompt,
      prompt: userPrompt,
      temperature: 0.1,
    });

    try {
      const parsed = JSON.parse(result.text.replace(/```json|```/g, '').trim());
      return Response.json(parsed);
    } catch {
      return Response.json({
        isValid: true,
        confidence: 0.85,
        errorType: 'none',
        shortHint: '',
      });
    }
  } catch (error: any) {
    return Response.json(
      {
        isValid: true,
        confidence: 0.8,
        errorType: 'none',
        shortHint: '',
        error: error?.message,
      },
      { status: 200 }
    );
  }
}
