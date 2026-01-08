import { z } from 'zod';
import { COOKIE_NAME } from "../shared/const.js";
import { getSessionCookieOptions } from "./_core/cookies";
import { systemRouter } from "./_core/systemRouter";
import { publicProcedure, router } from "./_core/trpc";
import { invokeLLM } from "./_core/llm";

export const appRouter = router({
  // if you need to use socket.io, read and register route in server/_core/index.ts, all api should start with '/api/' so that the gateway can route correctly
  system: systemRouter,
  auth: router({
    me: publicProcedure.query((opts) => opts.ctx.user),
    logout: publicProcedure.mutation(({ ctx }) => {
      const cookieOptions = getSessionCookieOptions(ctx.req);
      ctx.res.clearCookie(COOKIE_NAME, { ...cookieOptions, maxAge: -1 });
      return {
        success: true,
      } as const;
    }),
  }),

  // AI-powered features
  ai: router({
    chat: publicProcedure
      .input(
        z.object({
          message: z.string(),
          conversationHistory: z
            .array(
              z.object({
                role: z.enum(['system', 'user', 'assistant']),
                content: z.string(),
              })
            )
            .optional(),
        })
      )
      .mutation(async ({ input }) => {
        const { message, conversationHistory = [] } = input;

        const systemPrompt = `You are an expert cryptocurrency analyst and advisor. Provide accurate, data-driven insights about cryptocurrencies. Be concise, educational, and always include risk disclaimers. Current date: ${new Date().toISOString().split('T')[0]}`;

        const messages: Array<{
          role: 'system' | 'user' | 'assistant';
          content: string;
        }> = [
          { role: 'system', content: systemPrompt },
          ...conversationHistory,
          { role: 'user', content: message },
        ];

        const response = await invokeLLM({
          messages,
        });

        return {
          message: response.choices[0].message.content || '',
        };
      }),

    coinInsights: publicProcedure
      .input(
        z.object({
          coinName: z.string(),
          currentPrice: z.number(),
          priceChange24h: z.number(),
          marketCap: z.number(),
          volume24h: z.number(),
        })
      )
      .mutation(async ({ input }) => {
        const { coinName, currentPrice, priceChange24h, marketCap, volume24h } = input;

        const prompt = `Analyze ${coinName} with: Price $${currentPrice.toLocaleString()}, 24h Change ${priceChange24h.toFixed(2)}%, Market Cap $${(marketCap / 1e9).toFixed(2)}B, Volume $${(volume24h / 1e9).toFixed(2)}B. Provide 3-4 sentences on price movement, sentiment, and key factors. Include risk disclaimer.`;

        const response = await invokeLLM({
          messages: [
            {
              role: 'system',
              content: 'You are a cryptocurrency analyst providing concise insights.',
            },
            { role: 'user', content: prompt },
          ],
        });

        return {
          insights: response.choices[0].message.content || '',
        };
      }),
  }),
});

export type AppRouter = typeof appRouter;
