import React, { useState, useEffect } from 'react';
import { View, StyleSheet, ScrollView, Dimensions } from 'react-native';
import { useSelector, useDispatch } from 'react-redux';
import {
  Card,
  Text,
  Button,
  Chip,
  SegmentedButtons,
  IconButton,
} from 'react-native-paper';
import { LineChart, BarChart, PieChart } from 'react-native-chart-kit';
import { setAnalytics, setInsights, setRecommendations } from '../store/slices/insightsSlice';

const screenWidth = Dimensions.get('window').width;

export default function InsightsScreen() {
  const dispatch = useDispatch();
  const { analytics, insights, recommendations, dateRange } = useSelector(state => state.insights);
  
  const [selectedMetric, setSelectedMetric] = useState('productivity');
  const [selectedPeriod, setSelectedPeriod] = useState('week');

  useEffect(() => {
    generateAnalytics();
    generateInsights();
    generateRecommendations();
  }, [selectedPeriod]);

  const generateAnalytics = () => {
    const mockAnalytics = {
      productivity: {
        labels: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'],
        datasets: [{
          data: [85, 92, 78, 88, 95, 70, 65],
          color: (opacity = 1) => `rgba(76, 175, 80, ${opacity})`,
        }],
      },
      taskCompletion: {
        labels: ['Completed', 'In Progress', 'Pending'],
        data: [
          { name: 'Completed', population: 65, color: '#4CAF50', legendFontColor: '#7F7F7F' },
          { name: 'In Progress', population: 25, color: '#FF9800', legendFontColor: '#7F7F7F' },
          { name: 'Pending', population: 10, color: '#F44336', legendFontColor: '#7F7F7F' },
        ],
      },
      locationHeatmap: {
        labels: ['Zone A', 'Zone B', 'Zone C', 'Zone D', 'Zone E'],
        datasets: [{
          data: [120, 85, 95, 110, 75],
        }],
      },
    };
    dispatch(setAnalytics(mockAnalytics));
  };

  const generateInsights = () => {
    const mockInsights = [
      {
        id: '1',
        title: 'Peak Productivity Hours',
        description: 'Team productivity is highest between 10 AM - 12 PM',
        value: '92%',
        trend: 'up',
        impact: 'high',
      },
      {
        id: '2',
        title: 'Zone Utilization',
        description: 'Zone A has 40% higher activity than average',
        value: '+40%',
        trend: 'up',
        impact: 'medium',
      },
      {
        id: '3',
        title: 'Task Completion Rate',
        description: 'Weekly completion rate improved by 15%',
        value: '85%',
        trend: 'up',
        impact: 'high',
      },
      {
        id: '4',
        title: 'Response Time',
        description: 'Average emergency response time decreased',
        value: '2.3 min',
        trend: 'down',
        impact: 'high',
      },
    ];
    dispatch(setInsights(mockInsights));
  };

  const generateRecommendations = () => {
    const mockRecommendations = [
      {
        id: '1',
        title: 'Optimize Morning Schedules',
        description: 'Schedule critical tasks between 10-12 AM when productivity peaks',
        priority: 'high',
        confidence: 0.92,
        estimatedImpact: '+15% productivity',
      },
      {
        id: '2',
        title: 'Redistribute Zone Coverage',
        description: 'Balance workload by assigning more resources to Zone A',
        priority: 'medium',
        confidence: 0.78,
        estimatedImpact: '+10% efficiency',
      },
      {
        id: '3',
        title: 'Implement Break Reminders',
        description: 'Add automated break reminders to maintain consistent performance',
        priority: 'low',
        confidence: 0.65,
        estimatedImpact: '+5% well-being',
      },
    ];
    dispatch(setRecommendations(mockRecommendations));
  };

  const chartConfig = {
    backgroundColor: '#ffffff',
    backgroundGradientFrom: '#ffffff',
    backgroundGradientTo: '#ffffff',
    decimalPlaces: 0,
    color: (opacity = 1) => `rgba(33, 150, 243, ${opacity})`,
    labelColor: (opacity = 1) => `rgba(0, 0, 0, ${opacity})`,
    style: {
      borderRadius: 16,
    },
    propsForDots: {
      r: '6',
      strokeWidth: '2',
      stroke: '#2196F3',
    },
  };

  const renderChart = () => {
    if (!analytics[selectedMetric]) return null;

    switch (selectedMetric) {
      case 'productivity':
        return (
          <LineChart
            data={analytics.productivity}
            width={screenWidth - 32}
            height={220}
            chartConfig={chartConfig}
            bezier
            style={styles.chart}
          />
        );
      case 'taskCompletion':
        return (
          <PieChart
            data={analytics.taskCompletion.data}
            width={screenWidth - 32}
            height={220}
            chartConfig={chartConfig}
            accessor="population"
            backgroundColor="transparent"
            paddingLeft="15"
            style={styles.chart}
          />
        );
      case 'locationHeatmap':
        return (
          <BarChart
            data={analytics.locationHeatmap}
            width={screenWidth - 32}
            height={220}
            chartConfig={chartConfig}
            style={styles.chart}
          />
        );
      default:
        return null;
    }
  };

  const renderInsightCard = (insight) => (
    <Card key={insight.id} style={styles.insightCard}>
      <Card.Content>
        <View style={styles.insightHeader}>
          <View style={styles.insightInfo}>
            <Text variant="titleMedium">{insight.title}</Text>
            <Text variant="headlineSmall" style={styles.insightValue}>
              {insight.value}
            </Text>
          </View>
          <View style={styles.insightMeta}>
            <IconButton
              icon={insight.trend === 'up' ? 'trending-up' : 'trending-down'}
              iconColor={insight.trend === 'up' ? '#4CAF50' : '#F44336'}
              size={20}
            />
            <Chip
              mode="outlined"
              style={[
                styles.impactChip,
                { borderColor: insight.impact === 'high' ? '#F44336' : insight.impact === 'medium' ? '#FF9800' : '#4CAF50' }
              ]}
            >
              {insight.impact}
            </Chip>
          </View>
        </View>
        <Text variant="bodyMedium" style={styles.insightDescription}>
          {insight.description}
        </Text>
      </Card.Content>
    </Card>
  );

  const renderRecommendationCard = (recommendation) => (
    <Card key={recommendation.id} style={styles.recommendationCard}>
      <Card.Content>
        <View style={styles.recommendationHeader}>
          <View style={styles.recommendationInfo}>
            <Text variant="titleMedium">{recommendation.title}</Text>
            <View style={styles.recommendationMeta}>
              <Chip
                mode="outlined"
                style={[
                  styles.priorityChip,
                  { borderColor: recommendation.priority === 'high' ? '#F44336' : recommendation.priority === 'medium' ? '#FF9800' : '#4CAF50' }
                ]}
              >
                {recommendation.priority}
              </Chip>
              <Text variant="bodySmall" style={styles.confidence}>
                {Math.round(recommendation.confidence * 100)}% confidence
              </Text>
            </View>
          </View>
          <IconButton icon="lightbulb" iconColor="#FF9800" size={24} />
        </View>
        
        <Text variant="bodyMedium" style={styles.recommendationDescription}>
          {recommendation.description}
        </Text>
        
        <Text variant="bodySmall" style={styles.estimatedImpact}>
          Estimated impact: {recommendation.estimatedImpact}
        </Text>
        
        <View style={styles.recommendationActions}>
          <Button mode="outlined" style={styles.actionButton}>
            Dismiss
          </Button>
          <Button mode="contained" style={styles.actionButton}>
            Apply
          </Button>
        </View>
      </Card.Content>
    </Card>
  );

  return (
    <ScrollView style={styles.container}>
      <Card style={styles.headerCard}>
        <Card.Content>
          <Text variant="titleLarge" style={styles.headerTitle}>Analytics Dashboard</Text>
          
          <SegmentedButtons
            value={selectedPeriod}
            onValueChange={setSelectedPeriod}
            buttons={[
              { value: 'day', label: 'Day' },
              { value: 'week', label: 'Week' },
              { value: 'month', label: 'Month' },
            ]}
            style={styles.periodSelector}
          />
        </Card.Content>
      </Card>

      <Card style={styles.chartCard}>
        <Card.Content>
          <SegmentedButtons
            value={selectedMetric}
            onValueChange={setSelectedMetric}
            buttons={[
              { value: 'productivity', label: 'Productivity' },
              { value: 'taskCompletion', label: 'Tasks' },
              { value: 'locationHeatmap', label: 'Locations' },
            ]}
            style={styles.metricSelector}
          />
          
          <View style={styles.chartContainer}>
            {renderChart()}
          </View>
        </Card.Content>
      </Card>

      <View style={styles.section}>
        <Text variant="titleMedium" style={styles.sectionTitle}>Key Insights</Text>
        {insights.map(renderInsightCard)}
      </View>

      <View style={styles.section}>
        <Text variant="titleMedium" style={styles.sectionTitle}>AI Recommendations</Text>
        {recommendations.map(renderRecommendationCard)}
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  headerCard: {
    margin: 16,
    elevation: 2,
  },
  headerTitle: {
    textAlign: 'center',
    marginBottom: 16,
  },
  periodSelector: {
    marginBottom: 8,
  },
  chartCard: {
    margin: 16,
    marginTop: 0,
    elevation: 2,
  },
  metricSelector: {
    marginBottom: 16,
  },
  chartContainer: {
    alignItems: 'center',
  },
  chart: {
    marginVertical: 8,
    borderRadius: 16,
  },
  section: {
    margin: 16,
    marginTop: 0,
  },
  sectionTitle: {
    marginBottom: 12,
  },
  insightCard: {
    marginBottom: 8,
    elevation: 1,
  },
  insightHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 8,
  },
  insightInfo: {
    flex: 1,
  },
  insightValue: {
    color: '#2196F3',
    fontWeight: 'bold',
    marginTop: 4,
  },
  insightMeta: {
    alignItems: 'center',
  },
  impactChip: {
    marginTop: 4,
  },
  insightDescription: {
    color: '#666',
  },
  recommendationCard: {
    marginBottom: 8,
    elevation: 1,
    borderLeftWidth: 3,
    borderLeftColor: '#FF9800',
  },
  recommendationHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 8,
  },
  recommendationInfo: {
    flex: 1,
  },
  recommendationMeta: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginTop: 4,
  },
  priorityChip: {
    alignSelf: 'flex-start',
  },
  confidence: {
    color: '#666',
  },
  recommendationDescription: {
    marginBottom: 8,
    color: '#666',
  },
  estimatedImpact: {
    color: '#4CAF50',
    fontWeight: 'bold',
    marginBottom: 12,
  },
  recommendationActions: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    gap: 8,
  },
  actionButton: {
    minWidth: 80,
  },
});
