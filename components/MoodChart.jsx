import React from 'react';
import { Dimensions, StyleSheet, Text, View } from 'react-native';
import { LineChart } from 'react-native-chart-kit';

export default function MoodChart({ data, days = 7 }) {
  if (!data || !data.labels || !data.intensities || data.intensities.length === 0) {
    return (
      <View style={styles.chartContainer}>
        <Text style={styles.emptyText}>
          No mood data yet. Start journaling to see your trends!
        </Text>
      </View>
    );
  }

  const chartConfig = {
    backgroundColor: '#f8fafc',
    backgroundGradientFrom: '#f8fafc',
    backgroundGradientTo: '#f8fafc',
    decimalPlaces: 0,
    color: (opacity = 1) => `rgba(19, 127, 236, ${opacity})`,
    labelColor: (opacity = 1) => `rgba(15, 23, 42, ${opacity})`,
    style: {
      borderRadius: 8,
    },
    propsForDots: {
      r: '3',
      strokeWidth: '2',
      stroke: '#137fec',
    },
  };

  const screenWidth = Dimensions.get('window').width - 80;
  
  // Use actual data
  const labels = data.labels || [];
  const intensities = data.intensities || [];
  
  // Ensure we have data points
  if (intensities.length === 0) {
    return (
      <View style={styles.chartContainer}>
        <Text style={styles.emptyText}>
          No mood data yet. Start journaling to see your trends!
        </Text>
      </View>
    );
  }

  // Convert intensities to 0-100 scale if they're in 0-1 range
  const normalizedIntensities = intensities.map(i => {
    if (i <= 1) return i * 100;
    return i;
  });

  // Get labels for display (show every other if more than 4)
  const displayLabels = labels.length > 4 
    ? [labels[0], labels[Math.floor(labels.length / 2)], labels[labels.length - 1]]
    : labels;
  
  const displayData = labels.length > 4
    ? [normalizedIntensities[0], normalizedIntensities[Math.floor(normalizedIntensities.length / 2)], normalizedIntensities[normalizedIntensities.length - 1]]
    : normalizedIntensities;

  return (
    <View style={styles.chartContainer}>
      <View style={styles.chartWrapper}>
        <LineChart
          data={{
            labels: displayLabels,
            datasets: [
              {
                data: displayData,
              },
            ],
          }}
          width={screenWidth}
          height={200}
          chartConfig={chartConfig}
          bezier
          withInnerLines={true}
          withVerticalLines={false}
          withHorizontalLines={true}
          withDots={true}
          style={{
            marginVertical: 8,
            borderRadius: 8,
          }}
        />
      </View>
      
      {/* X-axis labels */}
      <View style={styles.xAxisLabels}>
        {displayLabels.map((label, index) => (
          <Text key={index} style={styles.xAxisText}>{label}</Text>
        ))}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  chartContainer: {
    marginBottom: 0,
  },
  chartWrapper: {
    backgroundColor: '#f8fafc',
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#e5e7eb',
    overflow: 'hidden',
    marginBottom: 8,
  },
  xAxisLabels: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingHorizontal: 4,
  },
  xAxisText: {
    fontSize: 12,
    color: '#94a3b8',
  },
  emptyText: {
    textAlign: 'center',
    color: '#64748b',
    fontSize: 14,
    paddingVertical: 20,
  },
});
