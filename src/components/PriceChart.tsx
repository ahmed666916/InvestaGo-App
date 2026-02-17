import React from 'react';
import { View, Dimensions, Text, StyleSheet } from 'react-native';
import { LineChart } from 'react-native-chart-kit';
import { useAppTheme } from '../theme';
import { PricePoint } from '../store/stockStore';

interface PriceChartProps {
    data: PricePoint[] | { time: string; value: number }[];
    height?: number;
    showLabels?: boolean;
    color?: string;
}

export default function PriceChart({
    data,
    height = 220,
    showLabels = true,
    color,
}: PriceChartProps) {
    const { colors, isDark } = useAppTheme();
    const screenWidth = Dimensions.get('window').width - 32;

    if (!data || data.length === 0) {
        return (
            <View style={[styles.empty, { height }]}>
                <Text style={{ color: colors.textTertiary }}>No chart data</Text>
            </View>
        );
    }

    // Extract values
    const values = data.map((p: any) => p.close ?? p.value ?? 0);
    const isGain = values.length >= 2 && values[values.length - 1] >= values[0];
    const chartColor = color || (isGain ? colors.gain : colors.loss);

    // Sample labels (show ~5 labels max)
    const step = Math.max(1, Math.floor(data.length / 5));
    const labels = showLabels
        ? data
            .filter((_: any, i: number) => i % step === 0 || i === data.length - 1)
            .map((p: any) => {
                const d = new Date(p.time);
                return `${d.getMonth() + 1}/${d.getDate()}`;
            })
        : [];

    // Sample data to avoid chart overcrowding (max 60 points)
    const maxPoints = 60;
    let sampledValues = values;
    if (values.length > maxPoints) {
        const sampleStep = Math.ceil(values.length / maxPoints);
        sampledValues = values.filter((_: number, i: number) => i % sampleStep === 0);
        // Always include the last value
        if (sampledValues[sampledValues.length - 1] !== values[values.length - 1]) {
            sampledValues.push(values[values.length - 1]);
        }
    }

    return (
        <View>
            <LineChart
                data={{
                    labels: labels,
                    datasets: [{ data: sampledValues }],
                }}
                width={screenWidth}
                height={height}
                withDots={false}
                withInnerLines={false}
                withOuterLines={false}
                withVerticalLabels={showLabels}
                withHorizontalLabels={showLabels}
                chartConfig={{
                    backgroundColor: 'transparent',
                    backgroundGradientFrom: isDark ? colors.surface : colors.card,
                    backgroundGradientTo: isDark ? colors.surface : colors.card,
                    decimalPlaces: 0,
                    color: (opacity = 1) => {
                        const r = parseInt(chartColor.slice(1, 3), 16);
                        const g = parseInt(chartColor.slice(3, 5), 16);
                        const b = parseInt(chartColor.slice(5, 7), 16);
                        return `rgba(${r}, ${g}, ${b}, ${opacity})`;
                    },
                    labelColor: () => colors.chartLabel,
                    propsForBackgroundLines: {
                        stroke: colors.chartGrid,
                        strokeWidth: 0.5,
                    },
                    fillShadowGradientFrom: chartColor,
                    fillShadowGradientTo: isDark ? colors.surface : colors.card,
                    fillShadowGradientFromOpacity: 0.3,
                    fillShadowGradientToOpacity: 0,
                }}
                bezier
                style={{
                    borderRadius: 12,
                    paddingRight: 0,
                }}
            />
        </View>
    );
}

const styles = StyleSheet.create({
    empty: {
        justifyContent: 'center',
        alignItems: 'center',
    },
});
