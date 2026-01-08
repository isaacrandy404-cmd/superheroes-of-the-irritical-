import { describe, it, expect, beforeEach, vi } from 'vitest';
import {
  calculatePortfolioStats,
  calculateHoldingProfitLoss,
  PortfolioHolding,
} from '../portfolio-storage';

describe('Portfolio Storage', () => {
  describe('calculateHoldingProfitLoss', () => {
    it('should calculate profit correctly', () => {
      const holding: PortfolioHolding = {
        id: '1',
        coinId: 'bitcoin',
        symbol: 'btc',
        name: 'Bitcoin',
        amount: 1,
        purchasePrice: 40000,
        purchaseDate: '2024-01-01',
      };

      const result = calculateHoldingProfitLoss(holding, 50000);
      
      expect(result.currentValue).toBe(50000);
      expect(result.costBasis).toBe(40000);
      expect(result.profitLoss).toBe(10000);
      expect(result.profitLossPercent).toBe(25);
    });

    it('should calculate loss correctly', () => {
      const holding: PortfolioHolding = {
        id: '1',
        coinId: 'bitcoin',
        symbol: 'btc',
        name: 'Bitcoin',
        amount: 1,
        purchasePrice: 50000,
        purchaseDate: '2024-01-01',
      };

      const result = calculateHoldingProfitLoss(holding, 40000);
      
      expect(result.currentValue).toBe(40000);
      expect(result.costBasis).toBe(50000);
      expect(result.profitLoss).toBe(-10000);
      expect(result.profitLossPercent).toBe(-20);
    });

    it('should handle fractional amounts', () => {
      const holding: PortfolioHolding = {
        id: '1',
        coinId: 'ethereum',
        symbol: 'eth',
        name: 'Ethereum',
        amount: 2.5,
        purchasePrice: 2000,
        purchaseDate: '2024-01-01',
      };

      const result = calculateHoldingProfitLoss(holding, 3000);
      
      expect(result.currentValue).toBe(7500);
      expect(result.costBasis).toBe(5000);
      expect(result.profitLoss).toBe(2500);
      expect(result.profitLossPercent).toBe(50);
    });
  });

  describe('calculatePortfolioStats', () => {
    it('should calculate total portfolio stats correctly', () => {
      const holdings: PortfolioHolding[] = [
        {
          id: '1',
          coinId: 'bitcoin',
          symbol: 'btc',
          name: 'Bitcoin',
          amount: 1,
          purchasePrice: 40000,
          purchaseDate: '2024-01-01',
        },
        {
          id: '2',
          coinId: 'ethereum',
          symbol: 'eth',
          name: 'Ethereum',
          amount: 10,
          purchasePrice: 2000,
          purchaseDate: '2024-01-01',
        },
      ];

      const currentPrices = {
        bitcoin: 50000,
        ethereum: 3000,
      };

      const result = calculatePortfolioStats(holdings, currentPrices);
      
      expect(result.totalValue).toBe(80000); // 50000 + 30000
      expect(result.totalCost).toBe(60000); // 40000 + 20000
      expect(result.totalProfitLoss).toBe(20000);
      expect(result.totalProfitLossPercent).toBeCloseTo(33.33, 1);
    });

    it('should handle empty portfolio', () => {
      const result = calculatePortfolioStats([], {});
      
      expect(result.totalValue).toBe(0);
      expect(result.totalCost).toBe(0);
      expect(result.totalProfitLoss).toBe(0);
      expect(result.totalProfitLossPercent).toBe(0);
    });

    it('should handle missing price data', () => {
      const holdings: PortfolioHolding[] = [
        {
          id: '1',
          coinId: 'bitcoin',
          symbol: 'btc',
          name: 'Bitcoin',
          amount: 1,
          purchasePrice: 40000,
          purchaseDate: '2024-01-01',
        },
      ];

      const result = calculatePortfolioStats(holdings, {});
      
      expect(result.totalValue).toBe(0);
      expect(result.totalCost).toBe(40000);
      expect(result.totalProfitLoss).toBe(-40000);
    });
  });
});
