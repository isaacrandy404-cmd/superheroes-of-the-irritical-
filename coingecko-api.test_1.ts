import { describe, it, expect, vi, beforeEach } from 'vitest';
import {
  fetchCoinsMarket,
  fetchCoinDetail,
  fetchCoinChart,
  fetchSimplePrice,
} from '../coingecko-api';

// Mock fetch globally
global.fetch = vi.fn();

describe('CoinGecko API', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  describe('fetchCoinsMarket', () => {
    it('should fetch market data for coins', async () => {
      const mockData = [
        {
          id: 'bitcoin',
          symbol: 'btc',
          name: 'Bitcoin',
          current_price: 50000,
          price_change_percentage_24h: 2.5,
        },
      ];

      (global.fetch as any).mockResolvedValueOnce({
        ok: true,
        json: async () => mockData,
      });

      const result = await fetchCoinsMarket();
      expect(result).toEqual(mockData);
      expect(global.fetch).toHaveBeenCalledWith(
        expect.stringContaining('/coins/markets')
      );
    });

    it('should throw error on failed request', async () => {
      (global.fetch as any).mockResolvedValueOnce({
        ok: false,
        statusText: 'Not Found',
      });

      await expect(fetchCoinsMarket()).rejects.toThrow('Failed to fetch coins market data');
    });
  });

  describe('fetchCoinDetail', () => {
    it('should fetch detailed coin data', async () => {
      const mockData = {
        id: 'bitcoin',
        symbol: 'btc',
        name: 'Bitcoin',
        market_data: {
          current_price: { usd: 50000 },
          market_cap: { usd: 1000000000 },
        },
      };

      (global.fetch as any).mockResolvedValueOnce({
        ok: true,
        json: async () => mockData,
      });

      const result = await fetchCoinDetail('bitcoin');
      expect(result).toEqual(mockData);
      expect(global.fetch).toHaveBeenCalledWith(
        expect.stringContaining('/coins/bitcoin')
      );
    });
  });

  describe('fetchCoinChart', () => {
    it('should fetch chart data for a coin', async () => {
      const mockData = {
        prices: [[1609459200000, 29000], [1609545600000, 30000]],
        market_caps: [[1609459200000, 500000000], [1609545600000, 550000000]],
        total_volumes: [[1609459200000, 10000000], [1609545600000, 12000000]],
      };

      (global.fetch as any).mockResolvedValueOnce({
        ok: true,
        json: async () => mockData,
      });

      const result = await fetchCoinChart('bitcoin', 'usd', '7');
      expect(result).toEqual(mockData);
      expect(result.prices).toHaveLength(2);
      expect(global.fetch).toHaveBeenCalledWith(
        expect.stringContaining('/coins/bitcoin/market_chart')
      );
    });
  });

  describe('fetchSimplePrice', () => {
    it('should fetch simple price data for multiple coins', async () => {
      const mockData = {
        bitcoin: { usd: 50000, usd_24h_change: 2.5 },
        ethereum: { usd: 3000, usd_24h_change: -1.2 },
      };

      (global.fetch as any).mockResolvedValueOnce({
        ok: true,
        json: async () => mockData,
      });

      const result = await fetchSimplePrice(['bitcoin', 'ethereum']);
      expect(result).toEqual(mockData);
      expect(result.bitcoin.usd).toBe(50000);
      expect(result.ethereum.usd).toBe(3000);
    });
  });
});
