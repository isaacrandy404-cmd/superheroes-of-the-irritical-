import { useState, useEffect, useCallback } from 'react';
import * as Haptics from 'expo-haptics';
import { View, Text, ScrollView, TouchableOpacity, ActivityIndicator, TextInput, Alert, Platform } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { ScreenContainer } from '@/components/screen-container';
import { IconSymbol } from '@/components/ui/icon-symbol';
import { fetchCoinDetail, fetchCoinChart, CoinDetail, ChartData } from '@/lib/coingecko-api';
import { PriceChart } from '@/components/price-chart';
import { BottomSheet } from '@/components/bottom-sheet';
import { addHolding } from '@/lib/portfolio-storage';
import { trpc } from '@/lib/trpc';
import { useColors } from '@/hooks/use-colors';
import { cn } from '@/lib/utils';

export default function CoinDetailScreen() {
  const router = useRouter();
  const colors = useColors();
  const { coinId, coinName } = useLocalSearchParams<{ coinId: string; coinName: string }>();
  
  const [coin, setCoin] = useState<CoinDetail | null>(null);
  const [chartData, setChartData] = useState<ChartData | null>(null);
  const [selectedRange, setSelectedRange] = useState<string>('7');
  const [loading, setLoading] = useState(true);
  const [chartLoading, setChartLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [showAddModal, setShowAddModal] = useState(false);
  const [amount, setAmount] = useState('');
  const [purchasePrice, setPurchasePrice] = useState('');
  const [aiInsights, setAiInsights] = useState<string | null>(null);
  const [insightsLoading, setInsightsLoading] = useState(false);

  const insightsMutation = trpc.ai.coinInsights.useMutation();

  const timeRanges = [
    { label: '1D', value: '1' },
    { label: '7D', value: '7' },
    { label: '1M', value: '30' },
    { label: '1Y', value: '365' },
    { label: 'ALL', value: 'max' },
  ];

  useEffect(() => {
    if (coinId) {
      loadCoinDetail();
      loadChartData(selectedRange);
    }
  }, [coinId]);

  const loadAIInsights = async () => {
    if (!coin) return;
    
    setInsightsLoading(true);
    try {
      const response = await insightsMutation.mutateAsync({
        coinName: coin.name,
        currentPrice: coin.market_data.current_price.usd,
        priceChange24h: coin.market_data.price_change_percentage_24h,
        marketCap: coin.market_data.market_cap.usd,
        volume24h: coin.market_data.total_volume.usd,
      });
      setAiInsights(String(response.insights));
    } catch (error) {
      console.error('Error loading AI insights:', error);
      setAiInsights('Unable to load AI insights at this time.');
    } finally {
      setInsightsLoading(false);
    }
  };

  const loadCoinDetail = async () => {
    try {
      setError(null);
      setLoading(true);
      const data = await fetchCoinDetail(coinId as string);
      setCoin(data);
    } catch (err) {
      setError('Failed to load coin details. Please try again.');
      console.error('Error loading coin detail:', err);
    } finally {
      setLoading(false);
    }
  };

  const loadChartData = async (days: string) => {
    try {
      setChartLoading(true);
      const data = await fetchCoinChart(coinId as string, 'usd', days);
      setChartData(data);
    } catch (err) {
      console.error('Error loading chart data:', err);
    } finally {
      setChartLoading(false);
    }
  };

  const handleRangeChange = useCallback((range: string) => {
    setSelectedRange(range);
    loadChartData(range);
  }, [coinId]);

  const handleAddToPortfolio = useCallback(() => {
    if (!coin) return;
    setPurchasePrice(coin.market_data.current_price.usd.toString());
    setShowAddModal(true);
  }, [coin]);

  const handleSaveHolding = useCallback(async () => {
    if (!coin || !amount || parseFloat(amount) <= 0) {
      Alert.alert('Invalid Input', 'Please enter a valid amount');
      return;
    }

    try {
      await addHolding({
        coinId: coin.id,
        symbol: coin.symbol,
        name: coin.name,
        amount: parseFloat(amount),
        purchasePrice: purchasePrice ? parseFloat(purchasePrice) : coin.market_data.current_price.usd,
        purchaseDate: new Date().toISOString(),
        imageUrl: coin.image.large,
      });

      if (Platform.OS !== 'web') {
        Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      }

      Alert.alert('Success', `Added ${amount} ${coin.symbol.toUpperCase()} to portfolio`);
      setShowAddModal(false);
      setAmount('');
      setPurchasePrice('');
    } catch (err) {
      Alert.alert('Error', 'Failed to add holding to portfolio');
      console.error('Error adding holding:', err);
    }
  }, [coin, amount, purchasePrice]);

  if (loading) {
    return (
      <ScreenContainer className="items-center justify-center">
        <ActivityIndicator size="large" color={colors.primary} />
        <Text className="text-muted mt-4">Loading details...</Text>
      </ScreenContainer>
    );
  }

  if (error || !coin) {
    return (
      <ScreenContainer className="items-center justify-center p-4">
        <Text className="text-error text-base mb-4">{error || 'Coin not found'}</Text>
        <TouchableOpacity
          onPress={() => router.back()}
          className="bg-primary px-6 py-3 rounded-full"
        >
          <Text className="text-background font-semibold">Go Back</Text>
        </TouchableOpacity>
      </ScreenContainer>
    );
  }

  const currentPrice = coin.market_data.current_price.usd;
  const priceChange24h = coin.market_data.price_change_percentage_24h;
  const priceChangeColor = priceChange24h >= 0 ? 'text-success' : 'text-error';
  const priceChangeSign = priceChange24h >= 0 ? '+' : '';

  return (
    <ScreenContainer>
      <ScrollView>
        {/* Header */}
        <View className="flex-row items-center px-4 pt-4 pb-2">
          <TouchableOpacity onPress={() => router.back()} className="mr-3">
            <IconSymbol name="arrow.left" size={24} color={colors.foreground} />
          </TouchableOpacity>
          <Text className="text-2xl font-bold text-foreground flex-1" numberOfLines={1}>
            {coin.name}
          </Text>
        </View>

        {/* Price Section */}
        <View className="px-4 py-6">
          <Text className="text-4xl font-bold text-foreground mb-2">
            ${currentPrice.toLocaleString(undefined, {
              minimumFractionDigits: 2,
              maximumFractionDigits: currentPrice < 1 ? 6 : 2,
            })}
          </Text>
          <Text className={cn('text-xl font-semibold', priceChangeColor)}>
            {priceChangeSign}{priceChange24h.toFixed(2)}% (24h)
          </Text>
        </View>

        {/* Stats Grid */}
        <View className="px-4 pb-4">
          <View className="bg-surface rounded-2xl p-4 border border-border">
            {/* Row 1 */}
            <View className="flex-row mb-4">
              <View className="flex-1">
                <Text className="text-muted text-sm mb-1">Market Cap</Text>
                <Text className="text-foreground font-semibold">
                  ${(coin.market_data.market_cap.usd / 1e9).toFixed(2)}B
                </Text>
              </View>
              <View className="flex-1">
                <Text className="text-muted text-sm mb-1">24h Volume</Text>
                <Text className="text-foreground font-semibold">
                  ${(coin.market_data.total_volume.usd / 1e9).toFixed(2)}B
                </Text>
              </View>
            </View>

            {/* Row 2 */}
            <View className="flex-row mb-4">
              <View className="flex-1">
                <Text className="text-muted text-sm mb-1">24h High</Text>
                <Text className="text-foreground font-semibold">
                  ${coin.market_data.high_24h.usd.toLocaleString()}
                </Text>
              </View>
              <View className="flex-1">
                <Text className="text-muted text-sm mb-1">24h Low</Text>
                <Text className="text-foreground font-semibold">
                  ${coin.market_data.low_24h.usd.toLocaleString()}
                </Text>
              </View>
            </View>

            {/* Row 3 */}
            <View className="flex-row mb-4">
              <View className="flex-1">
                <Text className="text-muted text-sm mb-1">Circulating Supply</Text>
                <Text className="text-foreground font-semibold">
                  {(coin.market_data.circulating_supply / 1e6).toFixed(2)}M
                </Text>
              </View>
              <View className="flex-1">
                <Text className="text-muted text-sm mb-1">Max Supply</Text>
                <Text className="text-foreground font-semibold">
                  {coin.market_data.max_supply
                    ? `${(coin.market_data.max_supply / 1e6).toFixed(2)}M`
                    : 'Unlimited'}
                </Text>
              </View>
            </View>

            {/* Row 4 */}
            <View className="flex-row">
              <View className="flex-1">
                <Text className="text-muted text-sm mb-1">All-Time High</Text>
                <Text className="text-foreground font-semibold">
                  ${coin.market_data.ath.usd.toLocaleString()}
                </Text>
              </View>
              <View className="flex-1">
                <Text className="text-muted text-sm mb-1">All-Time Low</Text>
                <Text className="text-foreground font-semibold">
                  ${coin.market_data.atl.usd.toLocaleString()}
                </Text>
              </View>
            </View>
          </View>
        </View>

        {/* AI Insights Section */}
        <View className="px-4 pb-4">
          <View className="bg-surface rounded-2xl p-4 border border-border">
            <View className="flex-row items-center justify-between mb-3">
              <Text className="text-lg font-bold text-foreground">AI Insights</Text>
              {!aiInsights && (
                <TouchableOpacity
                  onPress={loadAIInsights}
                  disabled={insightsLoading}
                  className="bg-primary px-4 py-2 rounded-full"
                  activeOpacity={0.8}
                >
                  <Text className="text-background font-semibold text-sm">
                    {insightsLoading ? 'Loading...' : 'Generate'}
                  </Text>
                </TouchableOpacity>
              )}
            </View>
            
            {insightsLoading ? (
              <View className="py-8 items-center">
                <ActivityIndicator size="small" color={colors.primary} />
                <Text className="text-muted mt-2">Analyzing market data...</Text>
              </View>
            ) : aiInsights ? (
              <View>
                <Text className="text-foreground leading-relaxed">{aiInsights}</Text>
                <TouchableOpacity
                  onPress={loadAIInsights}
                  className="mt-3 self-start"
                  activeOpacity={0.7}
                >
                  <Text className="text-primary font-medium">Refresh Analysis</Text>
                </TouchableOpacity>
              </View>
            ) : (
              <View className="py-6 items-center">
                <IconSymbol name="paperplane.fill" size={32} color={colors.muted} />
                <Text className="text-muted mt-2 text-center">
                  Get AI-powered insights about {coin?.name}
                </Text>
              </View>
            )}
          </View>
        </View>

        {/* Chart Section */}
        <View className="px-4 pb-4">
          <View className="bg-surface rounded-2xl p-4 border border-border">
            {/* Time Range Selector */}
            <View className="flex-row justify-around mb-4">
              {timeRanges.map(range => (
                <TouchableOpacity
                  key={range.value}
                  onPress={() => handleRangeChange(range.value)}
                  className={cn(
                    'px-4 py-2 rounded-full',
                    selectedRange === range.value ? 'bg-primary' : 'bg-background'
                  )}
                  activeOpacity={0.7}
                >
                  <Text
                    className={cn(
                      'font-semibold text-sm',
                      selectedRange === range.value ? 'text-background' : 'text-muted'
                    )}
                  >
                    {range.label}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>

            {/* Chart */}
            {chartLoading ? (
              <View className="items-center justify-center" style={{ height: 200 }}>
                <ActivityIndicator size="small" color={colors.primary} />
              </View>
            ) : chartData && chartData.prices.length > 0 ? (
              <PriceChart data={chartData.prices} height={200} />
            ) : (
              <View className="items-center justify-center" style={{ height: 200 }}>
                <IconSymbol name="chart.line.uptrend.xyaxis" size={48} color={colors.muted} />
                <Text className="text-muted mt-2">No chart data available</Text>
              </View>
            )}
          </View>
        </View>

        {/* Add to Portfolio Button */}
        <View className="px-4 pb-6">
          <TouchableOpacity
            onPress={handleAddToPortfolio}
            className="bg-primary py-4 rounded-full items-center"
            activeOpacity={0.8}
          >
            <Text className="text-background font-semibold text-base">Add to Portfolio</Text>
          </TouchableOpacity>
        </View>
      </ScrollView>

      {/* Add Holding Modal */}
      <BottomSheet visible={showAddModal} onClose={() => setShowAddModal(false)}>
        <Text className="text-2xl font-bold text-foreground mb-6">Add to Portfolio</Text>
        
        <View className="mb-4">
          <Text className="text-sm font-semibold text-muted mb-2">Amount</Text>
          <TextInput
            className="bg-surface border border-border rounded-xl px-4 py-3 text-foreground text-base"
            placeholder="0.00"
            placeholderTextColor={colors.muted}
            keyboardType="decimal-pad"
            value={amount}
            onChangeText={setAmount}
          />
        </View>

        <View className="mb-6">
          <Text className="text-sm font-semibold text-muted mb-2">Purchase Price (USD)</Text>
          <TextInput
            className="bg-surface border border-border rounded-xl px-4 py-3 text-foreground text-base"
            placeholder="Current price"
            placeholderTextColor={colors.muted}
            keyboardType="decimal-pad"
            value={purchasePrice}
            onChangeText={setPurchasePrice}
          />
          <Text className="text-xs text-muted mt-1">Leave empty to use current price</Text>
        </View>

        <View className="flex-row gap-3">
          <TouchableOpacity
            onPress={() => setShowAddModal(false)}
            className="flex-1 bg-surface border border-border py-4 rounded-full items-center"
            activeOpacity={0.8}
          >
            <Text className="text-foreground font-semibold">Cancel</Text>
          </TouchableOpacity>
          
          <TouchableOpacity
            onPress={handleSaveHolding}
            className="flex-1 bg-primary py-4 rounded-full items-center"
            activeOpacity={0.8}
          >
            <Text className="text-background font-semibold">Add</Text>
          </TouchableOpacity>
        </View>
      </BottomSheet>
    </ScreenContainer>
  );
}
