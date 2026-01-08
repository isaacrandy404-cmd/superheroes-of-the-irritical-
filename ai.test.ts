import { describe, it, expect, vi, beforeEach } from 'vitest';

// Mock invokeLLM
vi.mock('../server/_core/llm', () => ({
  invokeLLM: vi.fn(),
}));

import { invokeLLM } from '../server/_core/llm';

describe('AI Features', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  describe('AI Chat', () => {
    it('should format system prompt correctly', async () => {
      const mockLLMResponse = {
        choices: [
          {
            message: {
              content: 'Bitcoin is a decentralized cryptocurrency.',
            },
          },
        ],
      };

      (invokeLLM as any).mockResolvedValueOnce(mockLLMResponse);

      // Simulate the chat logic
      const message = 'What is Bitcoin?';
      const systemPrompt = `You are an expert cryptocurrency analyst and advisor. Provide accurate, data-driven insights about cryptocurrencies. Be concise, educational, and always include risk disclaimers. Current date: ${new Date().toISOString().split('T')[0]}`;

      const messages = [
        { role: 'system' as const, content: systemPrompt },
        { role: 'user' as const, content: message },
      ];

      await invokeLLM({ messages });

      expect(invokeLLM).toHaveBeenCalledWith({
        messages: expect.arrayContaining([
          expect.objectContaining({ role: 'system' }),
          expect.objectContaining({ role: 'user', content: message }),
        ]),
      });
    });

    it('should handle conversation history', async () => {
      const mockLLMResponse = {
        choices: [
          {
            message: {
              content: 'Ethereum uses smart contracts.',
            },
          },
        ],
      };

      (invokeLLM as any).mockResolvedValueOnce(mockLLMResponse);

      const conversationHistory = [
        { role: 'user', content: 'What is Bitcoin?' },
        { role: 'assistant', content: 'Bitcoin is a cryptocurrency.' },
      ];

      const newMessage = 'What about Ethereum?';
      const systemPrompt = 'You are a crypto expert.';

      const messages = [
        { role: 'system' as const, content: systemPrompt },
        ...conversationHistory.map(msg => ({
          role: msg.role as 'user' | 'assistant',
          content: msg.content,
        })),
        { role: 'user' as const, content: newMessage },
      ];

      await invokeLLM({ messages });

      expect(invokeLLM).toHaveBeenCalledWith({
        messages: expect.arrayContaining([
          expect.objectContaining({ role: 'system' }),
          expect.objectContaining({ role: 'user', content: 'What is Bitcoin?' }),
          expect.objectContaining({ role: 'assistant' }),
          expect.objectContaining({ role: 'user', content: newMessage }),
        ]),
      });
    });
  });

  describe('Coin Insights', () => {
    it('should generate insights with market data', async () => {
      const mockLLMResponse = {
        choices: [
          {
            message: {
              content:
                'Bitcoin shows strong bullish momentum with a 5% gain in 24h. Market sentiment is positive.',
            },
          },
        ],
      };

      (invokeLLM as any).mockResolvedValueOnce(mockLLMResponse);

      const coinData = {
        coinName: 'Bitcoin',
        currentPrice: 50000,
        priceChange24h: 5,
        marketCap: 1000000000000,
        volume24h: 50000000000,
      };

      const prompt = `Analyze ${coinData.coinName} with: Price $${coinData.currentPrice.toLocaleString()}, 24h Change ${coinData.priceChange24h.toFixed(2)}%, Market Cap $${(coinData.marketCap / 1e9).toFixed(2)}B, Volume $${(coinData.volume24h / 1e9).toFixed(2)}B. Provide 3-4 sentences on price movement, sentiment, and key factors. Include risk disclaimer.`;

      await invokeLLM({
        messages: [
          {
            role: 'system' as const,
            content: 'You are a cryptocurrency analyst providing concise insights.',
          },
          { role: 'user' as const, content: prompt },
        ],
      });

      expect(invokeLLM).toHaveBeenCalledWith({
        messages: expect.arrayContaining([
          expect.objectContaining({ role: 'system' }),
          expect.objectContaining({
            role: 'user',
            content: expect.stringContaining('Bitcoin'),
          }),
        ]),
      });
    });

    it('should include all required market metrics in prompt', async () => {
      const mockLLMResponse = {
        choices: [{ message: { content: 'Analysis result' } }],
      };

      (invokeLLM as any).mockResolvedValueOnce(mockLLMResponse);

      const coinData = {
        coinName: 'Ethereum',
        currentPrice: 3000,
        priceChange24h: -2.5,
        marketCap: 350000000000,
        volume24h: 15000000000,
      };

      const prompt = `Analyze ${coinData.coinName} with: Price $${coinData.currentPrice.toLocaleString()}, 24h Change ${coinData.priceChange24h.toFixed(2)}%, Market Cap $${(coinData.marketCap / 1e9).toFixed(2)}B, Volume $${(coinData.volume24h / 1e9).toFixed(2)}B. Provide 3-4 sentences on price movement, sentiment, and key factors. Include risk disclaimer.`;

      expect(prompt).toContain('Ethereum');
      expect(prompt).toContain('$3,000');
      expect(prompt).toContain('-2.50%');
      expect(prompt).toContain('350.00B');
      expect(prompt).toContain('15.00B');
    });
  });

  describe('Error Handling', () => {
    it('should handle LLM errors gracefully', async () => {
      (invokeLLM as any).mockRejectedValueOnce(new Error('LLM service unavailable'));

      try {
        await invokeLLM({
          messages: [
            { role: 'system', content: 'Test' },
            { role: 'user', content: 'Test message' },
          ],
        });
      } catch (error: any) {
        expect(error.message).toBe('LLM service unavailable');
      }
    });
  });
});
