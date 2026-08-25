import { generateText } from 'ai';
import { getOpenRouterProvider, DEFAULT_SENTRY_MODEL } from '@/lib/ai/openrouter-provider';

export async function POST(req: Request) {
  try {
    const { imageBase64, rawText, customApiKey } = await req.json();

    const openrouter = getOpenRouterProvider(customApiKey);

    const systemPrompt = `
Jesteś precyzyjnym multimodalnym systemem odczytu pisma i rysunków z tablicy edukacyjnej (Math & Text OCR).
Twoim zadaniem jest dokładne odczytanie tego, co uczeń napisał lub narysował na tablicy.

ZASADY ROZPOZNAWANIA:
1. Jeśli uczeń napisał ZWYKŁY TEKST w języku polskim (np. "Chcę zrobić zadanie z potęg", "Ile to jest...", "Zadanie 1"):
   - Zwróć DOKŁADNIE ten tekst w języku polskim. NIE próbuj na siłę zamieniać go na LaTeX ani bezsensowne znaki.
2. Jeśli uczeń napisał FORMUŁĘ MATEMATYCZNĄ lub RÓWNANIE (np. "7 + 5 = ?", "2x + 3 = 7", "\\frac{1}{2}"):
   - Zwróć czystą formułę matematyczną / kod LaTeX.
3. Jeśli uczeń narysował SCHEMAT LUB RYSUNEK GEOMETRYCZNY (np. trójkąt, wykres, układ współrzędnych):
   - Zwróć krótki opis rysunku w nawiasie kwadratowym, np. "[Rysunek: Trójkąt prostokątny]".
4. Zwróć odpowiedź TYLKO w formacie JSON:
   {
     "type": "text" | "math" | "diagram" | "question",
     "content": "Odczytana treść",
     "latex": "Formuła LaTeX jeśli to matematyka, w przeciwnym razie puste"
   }
`;

    let promptContent: any[] = [];

    if (imageBase64) {
      promptContent = [
        { type: 'text', text: 'Odczytaj dokładnie treść z tego odręcznego zapisu/rysunku na tablicy i zwróć JSON:' },
        { type: 'image', image: imageBase64 },
      ];
    } else if (rawText) {
      promptContent = [
        { type: 'text', text: `Sklasyfikuj i znormalizuj tę treść: "${rawText}"` },
      ];
    } else {
      return Response.json({ type: 'text', content: '', latex: '' });
    }

    const result = await generateText({
      model: openrouter.chat(DEFAULT_SENTRY_MODEL),
      system: systemPrompt,
      messages: [
        {
          role: 'user',
          content: promptContent,
        },
      ],
      temperature: 0.1,
    });

    try {
      const cleanJson = result.text.replace(/```json|```/g, '').trim();
      const parsed = JSON.parse(cleanJson);
      return Response.json(parsed);
    } catch {
      const raw = result.text.trim();
      return Response.json({
        type: 'text',
        content: raw,
        latex: raw.includes('=') || /[\d+*^/-]/.test(raw) ? raw : '',
      });
    }
  } catch (error: any) {
    return Response.json(
      { type: 'text', content: '', latex: '', error: error?.message },
      { status: 200 }
    );
  }
}
