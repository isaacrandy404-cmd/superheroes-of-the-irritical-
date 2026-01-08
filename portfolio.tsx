import { useState, useEffect, useCallback } from 'react';
import {
  View,
  Text,
  FlatList,
  TouchableOpacity,
  RefreshControl,
  Image,
  Alert,
} from 'react-native';
import { ScreenContainer } from '@/components/screen-container';
import { IconSymbol } from '@/components/ui/icon-symbol';
import {
  getPortfolioHoldings,
  deleteHolding,
  calculatePortfolioStats,
  calculateHoldingProfitLoss,
  PortfolioHolding,
} from '@/lib/portfolio-storage';
import { fetchSimplePrice } from '@/lib/coingecko-api';
import { useColors } from '@/hooks/use-colors';
import { cn } from '@/lib/utils';

export default function PortfolioScreen() {
  const colors = useColors();
  const [holdings, setHoldings] = useState<PortfolioHolding[]>([]);
  const [currentPrices, setCurrentPrices] = useState<{ [coinId: string]: number }>({});
  const [refreshing, setRefreshing] = useState(false);
  const [loading, setLoading] = useState(true);

  // Load portfolio and prices
  const loadPortfolio = useCallback(async () => {
    try {
      const portfolioHoldings = await getPortfolioHoldings();
      setHoldings(portfolioHoldings);

      if (portfolioHoldings.length > 0) {
        const coinIds = portfolioHoldings.map(h => h.coinId);
        const prices = await fetchSimplePrice(coinIds, ['usd'], false, false, true, false);
        
        const priceMap: { [coinId: string]: number } = {};
        Object.keys(prices).forEach(coinId => {
          priceMap[coinId] = prices[coinId].usd;
        });
        setCurrentPrices(priceMap);
      }
    } catch (error) {
      console.error('Error loading portfolio:', error);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    loadPortfolio();
  }, [loadPortfolio]);

  // Auto-refresh every 30 seconds
  useEffect(() => {
    const interval = setInterval(() => {
      loadPortfolio();
    }, 30000);

    return () => clearInterval(interval);
  }, [loadPortfolio]);

  const onRefresh = useCallback(() => {
    setRefreshing(true);
    loadPortfolio();
  }, [loadPortfolio]);

  const handleDeleteHolding = useCallback((holding: PortfolioHolding) => {
    Alert.alert(
      'Delete Holding',
      `Remove ${holding.amount} ${holding.symbol.toUpperCase()} from portfolio?`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: async () => {
            await deleteHolding(holding.id);
            loadPortfolio();
          },
        },
      ]
    );
  }, [loadPortfolio]);

  // Calculate portfolio stats
  const stats = calculatePortfolioStats(holdings, currentPrices);
  const statsColor = stats.totalProfitLoss >= 0 ? 'text-success' : 'text-error';
  const statsSign = stats.totalProfitLoss >= 0 ? '+' : '';

  // Render holding item
  const renderHolding = ({ item }: { item: PortfolioHolding }) => {
    const currentPrice = currentPrices[item.coinId] || 0;
    const { currentValue, profitLoss, profitLossPercent } = calculateHoldingProfitLoss(item, currentPrice);
    const plColor = profitLoss >= 0 ? 'text-success' : 'text-error';
    const plSign = profitLoss >= 0 ? '+' : '';

    return (
      <TouchableOpacity
        onLongPress={() => handleDeleteHolding(item)}
        className="flex-row items-center justify-between py-3 px-4 border-b border-border"
        activeOpacity={0.7}
      >
        {/* Left: Icon and Name */}
        <View className="flex-row items-center flex-1">
          {item.imageUrl && (
            <Image
              source={{ uri: item.imageUrl }}
              className="w-10 h-10 rounded-full mr-3"
              resizeMode="contain"
            />
          )}
          <View className="flex-1">
            <Text className="text-base font-semibold text-foreground" numberOfLines={1}>
              {item.name}
            </Text>
            <Text className="text-sm text-muted">
              {item.amount} {item.symbol.toUpperCase()}
            </Text>
          </View>
        </View>

        {/* Right: Value and P/L */}
        <View className="items-end">
          <Text className="text-base font-semibold text-foreground">
            ${currentValue.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
          </Text>
          <Text className={cn('text-sm font-medium', plColor)}>
            {plSign}${Math.abs(profitLoss).toFixed(2)} ({plSign}{profitLossPercent.toFixed(2)}%)
          </Text>
        </View>
      </TouchableOpacity>
    );
  };

  if (loading) {
    return (
      <ScreenContainer className="items-center justify-center">
        <Text className="text-muted">Loading portfolio...</Text>
      </ScreenContainer>
    );
  }

  return (
    <ScreenContainer>
      {/* Header */}
      <View className="px-4 pt-4 pb-2">
        <Text className="text-3xl font-bold text-foreground mb-4">Portfolio</Text>
      </View>

      {/* Total Value Card */}
      {holdings.length > 0 && (
        <View className="mx-4 mb-4 bg-surface rounded-2xl p-6 border border-border">
          <Text className="text-muted text-sm mb-2">Total Portfolio Value</Text>
          <Text className="text-4xl font-bold text-foreground mb-3">
            ${stats.totalValue.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
          </Text>
          <View className="flex-row items-center">
            <Text className={cn('text-xl font-semibold mr-3', statsColor)}>
              {statsSign}${Math.abs(stats.totalProfitLoss).toFixed(2)}
            </Text>
            <Text className={cn('text-lg font-medium', statsColor)}>
              ({statsSign}{stats.totalProfitLossPercent.toFixed(2)}%)
            </Text>
          </View>
        </View>
      )}

      {/* Holdings List */}
      <FlatList
        data={holdings}
        keyExtractor={item => item.id}
        renderItem={renderHolding}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={onRefresh}
            tintColor={colors.primary}
            colors={[colors.primary]}
          />
        }
        ListEmptyComponent={
          <View className="items-center justify-center py-12 px-6">
            <IconSymbol name="briefcase.fill" size={64} color={colors.muted} />
            <Text className="text-muted text-lg mt-4 text-center">No holdings yet</Text>
            <Text className="text-muted text-sm mt-2 text-center">
              Add coins from the Markets tab to track your portfolio
            </Text>
          </View>
        }
        contentContainerStyle={holdings.length === 0 ? { flex: 1 } : undefined}
      />

      {/* Add Holding Button */}
      {holdings.length > 0 && (
        <View className="px-4 pb-4">
          <TouchableOpacity
            className="bg-primary py-4 rounded-full items-center flex-row justify-center"
            activeOpacity={0.8}
          >
            <IconSymbol name="plus.circle.fill" size={20} color={colors.background} />
            <Text className="text-background font-semibold text-base ml-2">Add Holding</Text>
          </TouchableOpacity>
        </View>
      )}
    </ScreenContainer>
  );
}
