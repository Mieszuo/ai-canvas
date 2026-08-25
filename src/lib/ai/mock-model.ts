import type { TextModel, TextInput, TextResult, VisionModel, VisionInput, VisionResult } from '../types/ai';

export interface MockAIModelOptions {
  responseText?: string;
  jsonResponse?: Record<string, unknown>;
}

export class MockAIModel implements TextModel, VisionModel {
  public callCount = 0;
  public lastInput?: TextInput;
  public lastVisionInput?: VisionInput;
  private options: MockAIModelOptions;

  constructor(options: MockAIModelOptions = {}) {
    this.options = options;
  }

  async generate(input: TextInput): Promise<TextResult> {
    this.callCount++;
    this.lastInput = input;

    if (this.options.jsonResponse) {
      return {
        content: JSON.stringify(this.options.jsonResponse),
        usage: { promptTokens: 40, completionTokens: 20 },
      };
    }

    return {
      content: this.options.responseText || 'OK',
      usage: { promptTokens: 20, completionTokens: 10 },
    };
  }

  async *stream(input: TextInput): AsyncIterable<string> {
    this.callCount++;
    this.lastInput = input;
    const text = this.options.responseText || 'To jest przykładowa odpowiedź mentora.';
    const words = text.split(' ');
    for (const word of words) {
      yield word + ' ';
    }
  }

  async analyze(input: VisionInput): Promise<VisionResult> {
    this.callCount++;
    this.lastVisionInput = input;
    return {
      content: 'Wykryto wzór: 2x + 3 = 7',
      extractedLatex: '2x + 3 = 7',
      confidence: 0.95,
    };
  }
}
