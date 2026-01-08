/**
 * AI Router - tRPC procedures for AI-powered features
 */

import { z } from 'zod';
import { publicProcedure, router } from './server/_core/trpc';
import { invokeLLM } from './server/_core/llm';

// Message schema
const MessageSchema = z.object({
  role: z.enum(['system', 'user', 'assistant']),
  content: z.string(),
});

// Portfolio holding schema
const PortfolioHoldingSchema = z.object({
  coinId: z.string(),
  symbol: z.string(),
  name: z.string(),
  amount: z.number(),
  purchasePrice: z.number(),
  purchaseDate: z.string(),
});

export const aiRouter = router({
  /**
   * AI Chat - Conversational assistant for crypto questions
   */
  chat: publicProcedure
    .input(
      z.object({
        message: z.string(),
        conversationHistory: z.array(MessageSchema).optional(),
        portfolioContext: z.array(PortfolioHoldingSchema).optional(),
      })
    )
    .mutation(async ({ input }) => {
      const { message, conversationHistory = [], portfolioContext } = input;

      // Build system prompt
      let systemPrompt = `You are an expert cryptocurrency analyst and advisor. Your role is to:
- Provide accurate, data-driven insights about cryptocurrencies
- Explain complex crypto concepts in simple terms
- Analyze market trends and price movements
- Offer balanced, educational perspectives on crypto investments
- Always include risk disclaimers when discussing investments

Important guidelines:
- Be concise and clear in your responses
- Use data and facts when available
- Never guarantee returns or promise specific outcomes
- Always remind users to do their own research (DYOR)
- Acknowledge when you don't have current market data
- Be helpful, friendly, and educational

Current date: ${new Date().toISOString().split('T')[0]}`;

      // Add portfolio context if available
      if (portfolioContext && portfolioContext.length > 0) {
        systemPrompt += `\n\nUser's Portfolio:\n`;
        portfolioContext.forEach(holding => {
          systemPrompt += `- ${holding.amount} ${holding.symbol.toUpperCase()} (${holding.name}) bought at $${holding.purchasePrice}\n`;
        });
      }

      // Build messages array
      const messages = [
        { role: 'system' as const, content: systemPrompt },
        ...conversationHistory.map(msg => ({
          role: msg.role as 'system' | 'user' | 'assistant',
          content: msg.content,
        })),
        { role: 'user' as const, content: message },
      ];

      // Call LLM
      const response = await invokeLLM({
        messages,
        temperature: 0.7,
        max_tokens: 1000,
      });

      return {
        message: response.choices[0].message.content,
        usage: response.usage,
      };
    }),

  /**
   * Coin Insights - AI analysis for specific cryptocurrency
   */
  coinInsights: publicProcedure
    .input(
      z.object({
        coinId: z.string(),
        coinName: z.string(),
        currentPrice: z.number(),
        priceChange24h: z.number(),
        marketCap: z.number(),
        volume24h: z.number(),
        high24h: z.number(),
        low24h: z.number(),
      })
    )
    .mutation(async ({ input }) => {
      const {
        coinName,
        currentPrice,
        priceChange24h,
        marketCap,
        volume24h,
        high24h,
        low24h,
      } = input;

      const prompt = `Analyze ${coinName} cryptocurrency with the following data:

Current Price: $${currentPrice.toLocaleString()}
24h Change: ${priceChange24h.toFixed(2)}%
Market Cap: $${(marketCap / 1e9).toFixed(2)}B
24h Volume: $${(volume24h / 1e9).toFixed(2)}B
24h High: $${high24h.toLocaleString()}
24h Low: $${low24h.toLocaleString()}

Provide a concise analysis (3-4 sentences) covering:
1. Recent price movement and what it indicates
2. Market sentiment (bullish/bearish/neutral)
3. Key factors to watch

Keep it brief, factual, and educational. End with a risk disclaimer.`;

      const response = await invokeLLM({
        messages: [
          {
            role: 'system',
            content: 'You are a cryptocurrency market analyst providing concise, data-driven insights.',
          },
          {
            role: 'user',
            content: prompt,
          },
        ],
        temperature: 0.6,
        max_tokens: 300,
      });

      return {
        insights: response.choices[0].message.content,
      };
    }),

  /**
   * Portfolio Analysis - AI analysis of user's portfolio
   */
  portfolioAnalysis: publicProcedure
    .input(
      z.object({
        holdings: z.array(
          z.object({
            coinId: z.string(),
            symbol: z.string(),
            name: z.string(),
            amount: z.number(),
            purchasePrice: z.number(),
            currentPrice: z.number(),
            profitLoss: z.number(),
            profitLossPercent: z.number(),
          })
        ),
        totalValue: z.number(),
        totalCost: z.number(),
        totalProfitLoss: z.number(),
        totalProfitLossPercent: z.number(),
      })
    )
    .mutation(async ({ input }) => {
      const { holdings, totalValue, totalCost, totalProfitLoss, totalProfitLossPercent } = input;

      let portfolioSummary = `Portfolio Overview:
Total Value: $${totalValue.toLocaleString()}
Total Cost: $${totalCost.toLocaleString()}
Total P/L: $${totalProfitLoss.toFixed(2)} (${totalProfitLossPercent.toFixed(2)}%)

Holdings:\n`;

      holdings.forEach(h => {
        portfolioSummary += `- ${h.amount} ${h.symbol.toUpperCase()} (${h.name}): $${h.currentPrice.toLocaleString()} | P/L: ${h.profitLossPercent.toFixed(2)}%\n`;
      });

      const prompt = `${portfolioSummary}

Provide a comprehensive portfolio analysis covering:
1. Overall performance assessment
2. Diversification analysis (is it well-balanced?)
3. Risk assessment
4. Top performers and underperformers
5. Actionable recommendations (if any)

Keep it practical, educational, and include appropriate risk disclaimers.`;

      const response = await invokeLLM({
        messages: [
          {
            role: 'system',
            content:
              'You are a cryptocurrency portfolio analyst providing balanced, educational insights.',
          },
          {
            role: 'user',
            content: prompt,
          },
        ],
        temperature: 0.7,
        max_tokens: 800,
      });

      return {
        analysis: response.choices[0].message.content,
      };
    }),

  /**
   * Market Summary - AI-generated daily market overview
   */
  marketSummary: publicProcedure
    .input(
      z.object({
        topCoins: z.array(
          z.object({
            name: z.string(),
            symbol: z.string(),
            currentPrice: z.number(),
            priceChange24h: z.number(),
            marketCap: z.number(),
          })
        ),
      })
    )
    .mutation(async ({ input }) => {
      const { topCoins } = input;

      let marketData = 'Top Cryptocurrencies (24h performance):\n\n';
      topCoins.slice(0, 10).forEach((coin, index) => {
        marketData += `${index + 1}. ${coin.name} (${coin.symbol.toUpperCase()}): $${coin.currentPrice.toLocaleString()} | ${coin.priceChange24h >= 0 ? '+' : ''}${coin.priceChange24h.toFixed(2)}%\n`;
      });

      const prompt = `${marketData}

Provide a brief market summary (4-5 sentences) covering:
1. Overall market sentiment today
2. Notable movers (biggest gainers/losers)
3. Key trends or patterns
4. What investors should watch

Keep it concise, factual, and educational.`;

      const response = await invokeLLM({
        messages: [
          {
            role: 'system',
            content: 'You are a cryptocurrency market analyst providing daily market summaries.',
          },
          {
            role: 'user',
            content: prompt,
          },
        ],
        temperature: 0.6,
        max_tokens: 400,
      });

      return {
        summary: response.choices[0].message.content,
      };
    }),
});
