/**
 * CoinGecko API Service
 * 
 * Provides functions to fetch cryptocurrency data from CoinGecko API.
 * Base URL: https://api.coingecko.com/api/v3/
 */

const BASE_URL = 'https://api.coingecko.com/api/v3';

export interface CoinMarketData {
  id: string;
  symbol: string;
  name: string;
  image: string;
  current_price: number;
  market_cap: number;
  market_cap_rank: number;
  fully_diluted_valuation: number | null;
  total_volume: number;
  high_24h: number;
  low_24h: number;
  price_change_24h: number;
  price_change_percentage_24h: number;
  market_cap_change_24h: number;
  market_cap_change_percentage_24h: number;
  circulating_supply: number;
  total_supply: number | null;
  max_supply: number | null;
  ath: number;
  ath_change_percentage: number;
  ath_date: string;
  atl: number;
  atl_change_percentage: number;
  atl_date: string;
  last_updated: string;
  sparkline_in_7d?: {
    price: number[];
  };
}

export interface CoinDetail {
  id: string;
  symbol: string;
  name: string;
  description: {
    en: string;
  };
  image: {
    thumb: string;
    small: string;
    large: string;
  };
  market_data: {
    current_price: {
      usd: number;
    };
    market_cap: {
      usd: number;
    };
    total_volume: {
      usd: number;
    };
    high_24h: {
      usd: number;
    };
    low_24h: {
      usd: number;
    };
    price_change_24h: number;
    price_change_percentage_24h: number;
    price_change_percentage_7d: number;
    price_change_percentage_30d: number;
    price_change_percentage_1y: number;
    market_cap_rank: number;
    circulating_supply: number;
    total_supply: number | null;
    max_supply: number | null;
    ath: {
      usd: number;
    };
    ath_date: {
      usd: string;
    };
    atl: {
      usd: number;
    };
    atl_date: {
      usd: string;
    };
  };
}

export interface ChartData {
  prices: [number, number][];
  market_caps: [number, number][];
  total_volumes: [number, number][];
}

export interface SimplePrice {
  [coinId: string]: {
    usd: number;
    usd_24h_change?: number;
    usd_market_cap?: number;
    usd_24h_vol?: number;
    last_updated_at?: number;
  };
}

/**
 * Fetch list of cryptocurrencies with market data
 */
export async function fetchCoinsMarket(
  vsCurrency: string = 'usd',
  order: string = 'market_cap_desc',
  perPage: number = 100,
  page: number = 1,
  sparkline: boolean = false,
  priceChangePercentage: string = '24h'
): Promise<CoinMarketData[]> {
  const params = new URLSearchParams({
    vs_currency: vsCurrency,
    order,
    per_page: perPage.toString(),
    page: page.toString(),
    sparkline: sparkline.toString(),
    price_change_percentage: priceChangePercentage,
  });

  const response = await fetch(`${BASE_URL}/coins/markets?${params}`);
  
  if (!response.ok) {
    throw new Error(`Failed to fetch coins market data: ${response.statusText}`);
  }

  return response.json();
}

/**
 * Fetch detailed data for a specific coin
 */
export async function fetchCoinDetail(
  coinId: string,
  localization: boolean = false,
  tickers: boolean = false,
  marketData: boolean = true,
  communityData: boolean = false,
  developerData: boolean = false,
  sparkline: boolean = false
): Promise<CoinDetail> {
  const params = new URLSearchParams({
    localization: localization.toString(),
    tickers: tickers.toString(),
    market_data: marketData.toString(),
    community_data: communityData.toString(),
    developer_data: developerData.toString(),
    sparkline: sparkline.toString(),
  });

  const response = await fetch(`${BASE_URL}/coins/${coinId}?${params}`);
  
  if (!response.ok) {
    throw new Error(`Failed to fetch coin detail: ${response.statusText}`);
  }

  return response.json();
}

/**
 * Fetch historical chart data for a coin
 */
export async function fetchCoinChart(
  coinId: string,
  vsCurrency: string = 'usd',
  days: string | number = '7'
): Promise<ChartData> {
  const params = new URLSearchParams({
    vs_currency: vsCurrency,
    days: days.toString(),
  });

  const response = await fetch(`${BASE_URL}/coins/${coinId}/market_chart?${params}`);
  
  if (!response.ok) {
    throw new Error(`Failed to fetch coin chart data: ${response.statusText}`);
  }

  return response.json();
}

/**
 * Fetch simple price data for multiple coins (lightweight)
 */
export async function fetchSimplePrice(
  coinIds: string[],
  vsCurrencies: string[] = ['usd'],
  includeMarketCap: boolean = false,
  include24hrVol: boolean = false,
  include24hrChange: boolean = true,
  includeLastUpdatedAt: boolean = false
): Promise<SimplePrice> {
  const params = new URLSearchParams({
    ids: coinIds.join(','),
    vs_currencies: vsCurrencies.join(','),
    include_market_cap: includeMarketCap.toString(),
    include_24hr_vol: include24hrVol.toString(),
    include_24hr_change: include24hrChange.toString(),
    include_last_updated_at: includeLastUpdatedAt.toString(),
  });

  const response = await fetch(`${BASE_URL}/simple/price?${params}`);
  
  if (!response.ok) {
    throw new Error(`Failed to fetch simple price: ${response.statusText}`);
  }

  return response.json();
}

/**
 * Search for coins by query
 */
export async function searchCoins(query: string): Promise<{
  coins: Array<{
    id: string;
    name: string;
    symbol: string;
    market_cap_rank: number;
    thumb: string;
    large: string;
  }>;
}> {
  const response = await fetch(`${BASE_URL}/search?query=${encodeURIComponent(query)}`);
  
  if (!response.ok) {
    throw new Error(`Failed to search coins: ${response.statusText}`);
  }

  return response.json();
}
