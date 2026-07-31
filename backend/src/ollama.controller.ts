import { Body, Controller, Get, Post, Query, Sse } from '@nestjs/common';
import { OllamaService } from './ollama.service';

@Controller('ollama')
export class OllamaController {
  constructor(private readonly ollamaService: OllamaService) {}

  @Get('/status')
  async status() {
    return this.ollamaService.getStatus();
  }

  @Sse('/generate')
  generate(@Query('prompt') prompt: string) {
    return this.ollamaService.generate(prompt);
  }
}
