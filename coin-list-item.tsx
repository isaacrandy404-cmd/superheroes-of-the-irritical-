import { View, Text, TouchableOpacity, Image } from 'react-native';
import { CoinMarketData } from '@/lib/coingecko-api';
import { cn } from '@/lib/utils';

interface CoinListItemProps {
  coin: CoinMarketData;
  onPress: () => void;
}

export function CoinListItem({ coin, onPress }: CoinListItemProps) {
  const priceChange = coin.price_change_percentage_24h ?? 0;
  const priceChangeColor = priceChange >= 0 ? 'text-success' : 'text-error';
  const priceChangeSign = priceChange >= 0 ? '+' : '';

  return (
    <TouchableOpacity
      onPress={onPress}
      className="flex-row items-center justify-between py-3 px-4 border-b border-border"
      activeOpacity={0.7}
    >
      {/* Left: Icon and Name */}
      <View className="flex-row items-center flex-1">
        <Image
          source={{ uri: coin.image }}
          className="w-10 h-10 rounded-full mr-3"
          resizeMode="contain"
        />
        <View className="flex-1">
          <Text className="text-base font-semibold text-foreground" numberOfLines={1}>
            {coin.name}
          </Text>
          <Text className="text-sm text-muted uppercase">
            {coin.symbol}
          </Text>
        </View>
      </View>

      {/* Right: Price and Change */}
      <View className="items-end">
        <Text className="text-base font-semibold text-foreground">
          ${coin.current_price.toLocaleString(undefined, {
            minimumFractionDigits: 2,
            maximumFractionDigits: coin.current_price < 1 ? 6 : 2,
          })}
        </Text>
        <Text className={cn('text-sm font-medium', priceChangeColor)}>
          {priceChangeSign}{priceChange.toFixed(2)}%
        </Text>
      </View>
    </TouchableOpacity>
  );
}
