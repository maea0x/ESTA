import { Injectable } from '@nestjs/common';
import { Observable } from 'rxjs';

@Injectable()
export class OllamaService {
  async getStatus() {
    const baseUrl = process.env.OLLAMA_BASE_URL || 'http://127.0.0.1:11434';
    const model = process.env.OLLAMA_MODEL || 'llama3.2';

    try {
      const response = await fetch(`${baseUrl}/api/tags`);
      if (!response.ok) {
        return { connected: false, message: 'Ollama server not reachable', baseUrl, model };
      }

      const data = await response.json();
      const models = Array.isArray(data?.models) ? data.models.map((entry: any) => entry?.name || entry?.model) : [];
      return {
        connected: true,
        baseUrl,
        model,
        availableModels: models,
        message: models.includes(model) ? 'Model ready' : 'Ollama reachable but model not present',
      };
    } catch (error) {
      return { connected: false, message: 'Ollama server not reachable', baseUrl, model, error: (error as Error).message };
    }
  }

  generate(prompt: string): Observable<MessageEvent> {
    return new Observable((subscriber) => {
      const generateResponse = async () => {
        const baseUrl = process.env.OLLAMA_BASE_URL || 'http://127.0.0.1:11434';
        const model = process.env.OLLAMA_MODEL || 'llama3.2';

        try {
          const response = await fetch(`${baseUrl}/api/generate`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ model, prompt, stream: true }), // تفعيل البث
          });

          if (!response.ok) {
            subscriber.error(new Error(`Ollama request failed with status ${response.status}`));
            return;
          }

          if (!response.body) {
            subscriber.error(new Error('Response body is null'));
            return;
          }

          const reader = response.body.getReader();
          const decoder = new TextDecoder();

          while (true) {
            const { done, value } = await reader.read();
            if (done) break;
            const chunk = decoder.decode(value);
            const lines = chunk.split('\n').filter((line) => line.trim() !== '');
            for (const line of lines) {
              const parsed = JSON.parse(line);
              subscriber.next({ data: parsed.response } as MessageEvent);
            }
          }
          // إرسال إشارة خاصة للإعلام بانتهاء البث بنجاح
          subscriber.next({ data: '[DONE]' } as MessageEvent);
          subscriber.complete();
        } catch (error) {
          subscriber.error(error);
        }
      };

      generateResponse();
    });
  }
}
