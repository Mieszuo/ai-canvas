import type { TextModel, TextInput, TextResult, VisionModel, VisionInput, VisionResult } from '../types/ai';

export interface OpenRouterConfig {
  apiKey?: string;
  defaultModel?: string;
  siteUrl?: string;
  siteName?: string;
}

export class OpenRouterClient implements TextModel, VisionModel {
  private apiKey: string;
  private defaultModel: string;
  private siteUrl: string;
  private siteName: string;

  constructor(config: OpenRouterConfig = {}) {
    this.apiKey = config.apiKey || process.env.OPENROUTER_API_KEY || '';
    this.defaultModel = config.defaultModel || process.env.OPENROUTER_MODEL || 'google/gemini-2.0-flash-exp:free';
    this.siteUrl = config.siteUrl || 'https://ai-canvas.local';
    this.siteName = config.siteName || 'AI Canvas';
  }

  async generate(input: TextInput): Promise<TextResult> {
    if (!this.apiKey) {
      // Fallback response in development mode without API key
      return {
        content: '{"has_error": false, "confidence": 1.0}',
        usage: { promptTokens: 0, completionTokens: 0 },
      };
    }

    const messages = [
      { role: 'system', content: input.systemPrompt },
      ...input.messages,
    ];

    const response = await fetch('https://openrouter.ai/api/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${this.apiKey}`,
        'HTTP-Referer': this.siteUrl,
        'X-Title': this.siteName,
      },
      body: JSON.stringify({
        model: this.defaultModel,
        messages,
        temperature: input.temperature ?? 0.2,
        max_tokens: input.maxTokens ?? 500,
      }),
    });

    if (!response.ok) {
      const errorText = await response.text();
      throw new Error(`OpenRouter API error (${response.status}): ${errorText}`);
    }

    const data = await response.json();
    const content = data.choices?.[0]?.message?.content || '';
    const usage = data.usage ? {
      promptTokens: data.usage.prompt_tokens || 0,
      completionTokens: data.usage.completion_tokens || 0,
    } : undefined;

    return { content, usage };
  }

  async analyze(input: VisionInput): Promise<VisionResult> {
    if (!this.apiKey) {
      return {
        content: 'Vision OCR mock analysis',
        extractedLatex: '',
        confidence: 0.8,
      };
    }

    const mime = input.mimeType || 'image/png';
    const imageUrl = input.imageBase64.startsWith('data:')
      ? input.imageBase64
      : `data:${mime};base64,${input.imageBase64}`;

    const messages = [
      { role: 'system', content: input.systemPrompt },
      {
        role: 'user',
        content: [
          { type: 'text', text: input.promptText },
          { type: 'image_url', image_url: { url: imageUrl } },
        ],
      },
    ];

    const response = await fetch('https://openrouter.ai/api/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${this.apiKey}`,
        'HTTP-Referer': this.siteUrl,
        'X-Title': this.siteName,
      },
      body: JSON.stringify({
        model: this.defaultModel,
        messages,
        temperature: 0.1,
      }),
    });

    if (!response.ok) {
      throw new Error(`OpenRouter Vision API error (${response.status})`);
    }

    const data = await response.json();
    const content = data.choices?.[0]?.message?.content || '';

    return { content, confidence: 0.9 };
  }
}
