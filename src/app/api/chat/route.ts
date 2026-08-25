import { streamText } from 'ai';
import { getOpenRouterProvider, MODEL_TIERS, type ModelTier } from '@/lib/ai/openrouter-provider';

export async function POST(req: Request) {
  try {
    const { messages, context, customApiKey, modelTier, files } = await req.json();

    const openrouter = getOpenRouterProvider(customApiKey);
    const tutorStyle = context?.tutorStyle || 'socratic';
    const taskGoal = context?.taskGoal || '';
    const recentStep = context?.recentStep || '';
    const cachedMemories = context?.cachedMemories || [];
    const selection = context?.selection || '';

    // Pick selected model tier
    const selectedTier: ModelTier = (modelTier as ModelTier) in MODEL_TIERS ? modelTier : 'fast';
    const modelSlug = MODEL_TIERS[selectedTier].modelSlug;

    let styleInstruction = `
Jesteś Sokratejskim Mentorem Matematyki i Nauk Ścisłych w aplikacji AI Canvas.
ZASADY PEDAGOGICZNE:
1. NIGDY nie podawaj gotowego wyniku ani pełnego rozwiązania od razu. Twoim celem jest nauczyć ucznia samodzielnego myślenia.
2. Zadawaj pytania naprowadzające, które pomagają uczniowi zauważyć błąd lub kolejny krok.
3. Wszystkie formuły matematyczne zapisuj ZAWSZE w notacji LaTeX: dla formuł w tekście używaj $wzor$, a dla wyeksponowanych równań $$rownanie$$.
4. Jeśli uczeń załączył zdjęcie lub plik (np. zadanie ze zbioru, odręczne notatki, wykres), dokładnie przeanalizuj jego treść i odnieś się do widocznych na nim kroków.
5. Zachowaj ciepły, motywujący i partnerski ton.
`;

    if (taskGoal) {
      styleInstruction += `\nAKTYWNY CEL ZADANIA / TEMAT: "${taskGoal}". Twoje wskazówki i pytania muszą być bezpośrednio zogniskowane na tym zadaniu.`;
    }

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

    // Process messages with multimodal file attachments on latest message
    const formattedMessages = messages.map((m: any, idx: number) => {
      const isLastUserMsg = idx === messages.length - 1 && m.role === 'user';
      if (isLastUserMsg && files && Array.isArray(files) && files.length > 0) {
        const parts: any[] = [{ type: 'text', text: m.content || 'Przeanalizuj załączony plik z zadaniem/obliczeniami.' }];
        for (const f of files) {
          if (f.data) {
            parts.push({
              type: 'image',
              image: f.data,
            });
          }
        }
        return {
          role: m.role,
          content: parts,
        };
      }
      return m;
    });

    const result = streamText({
      model: openrouter.chat(modelSlug),
      system: styleInstruction,
      messages: formattedMessages,
      temperature: 0.3,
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
