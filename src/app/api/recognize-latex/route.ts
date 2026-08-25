import { generateText } from 'ai';
import { getOpenRouterProvider, DEFAULT_SENTRY_MODEL } from '@/lib/ai/openrouter-provider';

export async function POST(req: Request) {
  try {
    const { imageBase64, rawText, customApiKey } = await req.json();

    const openrouter = getOpenRouterProvider(customApiKey);

    const systemPrompt = `
Jesteś precyzyjnym systemem rozpoznawania pisma matematycznego (Math OCR to LaTeX).
Twoim zadaniem jest zamiana odręcznych zapisków lub rysunku na czysty kod LaTeX.

ZASADY:
1. Zwróć TYLKO czystą formułę LaTeX (np. "2x + 3 = 7", "\\frac{a}{b} = c", "x^2 - 4 = 0").
2. NIE dodawaj znaczników Markdown, słów wstępnych ani formatowania w stylu \`\`\`latex.
3. Jeśli zapis jest niejednoznaczny lub pusty, zwróć pusty ciąg.
`;

    let promptContent: any[] = [];

    if (imageBase64) {
      promptContent = [
        { type: 'text', text: 'Rozpoznaj formułę matematyczną z tego rysunku i zwróć wyłącznie kod LaTeX:' },
        { type: 'image', image: imageBase64 },
      ];
    } else if (rawText) {
      promptContent = [
        { type: 'text', text: `Przekształć ten tekst na czysty zapis LaTeX: "${rawText}"` },
      ];
    } else {
      return Response.json({ latex: '' });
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

    const cleanLatex = result.text.replace(/```latex|```|^\$+|\$+$/g, '').trim();

    return Response.json({ latex: cleanLatex });
  } catch (error: any) {
    return Response.json({ latex: '', error: error?.message }, { status: 200 });
  }
}
