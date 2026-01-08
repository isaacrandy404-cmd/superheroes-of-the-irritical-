import { View, Text, Dimensions } from 'react-native';
import Svg, { Path, Circle, Line, Text as SvgText } from 'react-native-svg';
import { useColors } from '@/hooks/use-colors';

interface PriceChartProps {
  data: [number, number][]; // [timestamp, price]
  width?: number;
  height?: number;
}

export function PriceChart({ data, width, height = 200 }: PriceChartProps) {
  const colors = useColors();
  const chartWidth = width || Dimensions.get('window').width - 32;
  const chartHeight = height;
  const padding = { top: 20, right: 10, bottom: 30, left: 50 };
  
  if (!data || data.length === 0) {
    return (
      <View style={{ width: chartWidth, height: chartHeight }} className="items-center justify-center bg-surface rounded-2xl">
        <Text className="text-muted">No chart data available</Text>
      </View>
    );
  }

  // Extract prices and timestamps
  const prices = data.map(d => d[1]);
  const timestamps = data.map(d => d[0]);

  // Calculate min and max
  const minPrice = Math.min(...prices);
  const maxPrice = Math.max(...prices);
  const priceRange = maxPrice - minPrice;

  // Calculate dimensions
  const innerWidth = chartWidth - padding.left - padding.right;
  const innerHeight = chartHeight - padding.top - padding.bottom;

  // Scale functions
  const xScale = (index: number) => {
    return padding.left + (index / (data.length - 1)) * innerWidth;
  };

  const yScale = (price: number) => {
    return padding.top + innerHeight - ((price - minPrice) / priceRange) * innerHeight;
  };

  // Generate path
  let pathData = '';
  data.forEach((point, index) => {
    const x = xScale(index);
    const y = yScale(point[1]);
    if (index === 0) {
      pathData += `M ${x} ${y}`;
    } else {
      pathData += ` L ${x} ${y}`;
    }
  });

  // Determine color based on first and last price
  const firstPrice = prices[0];
  const lastPrice = prices[prices.length - 1];
  const isPositive = lastPrice >= firstPrice;
  const lineColor = isPositive ? colors.success : colors.error;

  // Format price for display
  const formatPrice = (price: number) => {
    if (price >= 1000) {
      return `$${(price / 1000).toFixed(1)}k`;
    }
    return `$${price.toFixed(2)}`;
  };

  // Format date
  const formatDate = (timestamp: number) => {
    const date = new Date(timestamp);
    return `${date.getMonth() + 1}/${date.getDate()}`;
  };

  return (
    <View style={{ width: chartWidth, height: chartHeight }}>
      <Svg width={chartWidth} height={chartHeight}>
        {/* Grid lines */}
        <Line
          x1={padding.left}
          y1={padding.top}
          x2={padding.left}
          y2={chartHeight - padding.bottom}
          stroke={colors.border}
          strokeWidth="1"
        />
        <Line
          x1={padding.left}
          y1={chartHeight - padding.bottom}
          x2={chartWidth - padding.right}
          y2={chartHeight - padding.bottom}
          stroke={colors.border}
          strokeWidth="1"
        />

        {/* Y-axis labels */}
        <SvgText
          x={padding.left - 5}
          y={padding.top + 5}
          fontSize="10"
          fill={colors.muted}
          textAnchor="end"
        >
          {formatPrice(maxPrice)}
        </SvgText>
        <SvgText
          x={padding.left - 5}
          y={chartHeight - padding.bottom + 5}
          fontSize="10"
          fill={colors.muted}
          textAnchor="end"
        >
          {formatPrice(minPrice)}
        </SvgText>

        {/* X-axis labels */}
        <SvgText
          x={padding.left}
          y={chartHeight - padding.bottom + 20}
          fontSize="10"
          fill={colors.muted}
          textAnchor="start"
        >
          {formatDate(timestamps[0])}
        </SvgText>
        <SvgText
          x={chartWidth - padding.right}
          y={chartHeight - padding.bottom + 20}
          fontSize="10"
          fill={colors.muted}
          textAnchor="end"
        >
          {formatDate(timestamps[timestamps.length - 1])}
        </SvgText>

        {/* Price line */}
        <Path
          d={pathData}
          stroke={lineColor}
          strokeWidth="2"
          fill="none"
          strokeLinecap="round"
          strokeLinejoin="round"
        />

        {/* Last point indicator */}
        <Circle
          cx={xScale(data.length - 1)}
          cy={yScale(lastPrice)}
          r="4"
          fill={lineColor}
        />
      </Svg>
    </View>
  );
}
