import { useState, useEffect, useCallback } from 'react';
import { View, Text, FlatList, TextInput, RefreshControl, ActivityIndicator } from 'react-native';
import { useRouter } from 'expo-router';
import { ScreenContainer } from '@/components/screen-container';
import { CoinListItem } from '@/components/coin-list-item';
import { IconSymbol } from '@/components/ui/icon-symbol';
import { fetchCoinsMarket, CoinMarketData } from '@/lib/coingecko-api';
import { useColors } from '@/hooks/use-colors';

export default function MarketsScreen() {
  const router = useRouter();
  const colors = useColors();
  const [coins, setCoins] = useState<CoinMarketData[]>([]);
  const [filteredCoins, setFilteredCoins] = useState<CoinMarketData[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Fetch coins data
  const loadCoins = useCallback(async () => {
    try {
      setError(null);
      const data = await fetchCoinsMarket('usd', 'market_cap_desc', 100, 1, false, '24h');
      setCoins(data);
      setFilteredCoins(data);
    } catch (err) {
      setError('Failed to load market data. Please try again.');
      console.error('Error loading coins:', err);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  // Initial load
  useEffect(() => {
    loadCoins();
  }, [loadCoins]);

  // Auto-refresh every 30 seconds
  useEffect(() => {
    const interval = setInterval(() => {
      loadCoins();
    }, 30000);

    return () => clearInterval(interval);
  }, [loadCoins]);

  // Handle search
  useEffect(() => {
    if (searchQuery.trim() === '') {
      setFilteredCoins(coins);
    } else {
      const query = searchQuery.toLowerCase();
      const filtered = coins.filter(
        coin =>
          coin.name.toLowerCase().includes(query) ||
          coin.symbol.toLowerCase().includes(query)
      );
      setFilteredCoins(filtered);
    }
  }, [searchQuery, coins]);

  // Handle refresh
  const onRefresh = useCallback(() => {
    setRefreshing(true);
    loadCoins();
  }, [loadCoins]);

  // Handle coin press
  const handleCoinPress = useCallback((coin: CoinMarketData) => {
    router.push({
      pathname: '/coin-detail',
      params: { coinId: coin.id, coinName: coin.name },
    });
  }, [router]);

  if (loading) {
    return (
      <ScreenContainer className="items-center justify-center">
        <ActivityIndicator size="large" color={colors.primary} />
        <Text className="text-muted mt-4">Loading markets...</Text>
      </ScreenContainer>
    );
  }

  return (
    <ScreenContainer>
      {/* Header */}
      <View className="px-4 pt-4 pb-2">
        <Text className="text-3xl font-bold text-foreground mb-4">Markets</Text>
        
        {/* Search Bar */}
        <View className="flex-row items-center bg-surface rounded-xl px-4 py-3 border border-border">
          <IconSymbol name="magnifyingglass" size={20} color={colors.muted} />
          <TextInput
            className="flex-1 ml-3 text-base text-foreground"
            placeholder="Search coins..."
            placeholderTextColor={colors.muted}
            value={searchQuery}
            onChangeText={setSearchQuery}
            autoCapitalize="none"
            autoCorrect={false}
          />
        </View>
      </View>

      {/* Error Message */}
      {error && (
        <View className="px-4 py-3 mx-4 mb-2 bg-error/10 rounded-lg border border-error">
          <Text className="text-error text-sm">{error}</Text>
        </View>
      )}

      {/* Coins List */}
      <FlatList
        data={filteredCoins}
        keyExtractor={item => item.id}
        renderItem={({ item }) => (
          <CoinListItem coin={item} onPress={() => handleCoinPress(item)} />
        )}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={onRefresh}
            tintColor={colors.primary}
            colors={[colors.primary]}
          />
        }
        ListEmptyComponent={
          <View className="items-center justify-center py-12">
            <Text className="text-muted text-base">No coins found</Text>
          </View>
        }
        contentContainerStyle={filteredCoins.length === 0 ? { flex: 1 } : undefined}
      />
    </ScreenContainer>
  );
}
