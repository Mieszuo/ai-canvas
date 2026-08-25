import { streamText } from 'ai';
import { getOpenRouterProvider, DEFAULT_TUTOR_MODEL } from '@/lib/ai/openrouter-provider';

export async function POST(req: Request) {
  try {
    const { messages, context, customApiKey } = await req.json();

    const openrouter = getOpenRouterProvider(customApiKey);
    const tutorStyle = context?.tutorStyle || 'socratic';
    const recentStep = context?.recentStep || '';
    const cachedMemories = context?.cachedMemories || [];
    const selection = context?.selection || '';

    let styleInstruction = `
Jesteś Sokratejskim Mentorem Matematyki w aplikacji AI Canvas.
ZASADY PEDAGOGICZNE:
1. NIGDY nie podawaj gotowego wyniku ani pełnego rozwiązania od razu. Twoim celem jest nauczyć ucznia samodzielnego myślenia.
2. Zadawaj pytania naprowadzające, które pomagają uczniowi zauważyć błąd lub kolejny krok.
3. Wszystkie formuły matematyczne zapisuj ZAWSZE w notacji LaTeX: dla formuł w tekście używaj $wzor$, a dla wyeksponowanych równań $$rownanie$$.
4. Zachowaj ciepły, motywujący ton.
`;

    if (tutorStyle === 'practical') {
      styleInstruction += `\nStyl: Praktyczny — podawaj konkretne wskazówki i przypominaj właściwe twierdzenia/wzory, zachęcając do wykonania rachunków.`;
    } else if (tutorStyle === 'subtle') {
      styleInstruction += `\nStyl: Dyskretny — odpowiadaj bardzo zwięźle (1-2 zdania) tylko wtedy, gdy uczeń o to zapyta.`;
    }

    if (recentStep) {
      styleInstruction += `\nOstatni zapis ucznia na tablicy: "${recentStep}".`;
    }

    if (selection) {
      styleInstruction += `\nUczeń zaznaczył fragment na tablicy do analizy ("Explain My Work"): "${selection}". Zrekonstruuj sens tych obliczeń i wyjaśnij ich cel.`;
    }

    if (cachedMemories.length > 0) {
      styleInstruction += `\nZnane wzorce ucznia z pamięci długotrwałej:\n${cachedMemories
        .map((m: any) => `- ${m.concept}: ${m.description}`)
        .join('\n')}`;
    }

    // Try primary model (~google/gemini-flash-latest) with fallback to openai/gpt-4o-mini
    let modelToUse = DEFAULT_TUTOR_MODEL;

    const result = streamText({
      model: openrouter.chat(modelToUse),
      system: styleInstruction,
      messages,
      temperature: 0.4,
    });

    return result.toTextStreamResponse();
  } catch (error: any) {
    return new Response(
      JSON.stringify({
        error: error?.message || 'Błąd połączenia z modelem AI przez OpenRouter.',
      }),
      { status: 500, headers: { 'Content-Type': 'application/json' } }
    );
  }
}
