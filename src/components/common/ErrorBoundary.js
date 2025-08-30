import React from 'react';
import { View, StyleSheet } from 'react-native';
import { Card, Text, Button, IconButton } from 'react-native-paper';

class ErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, error: null, errorInfo: null };
  }

  static getDerivedStateFromError(error) {
    return { hasError: true };
  }

  componentDidCatch(error, errorInfo) {
    this.setState({
      error: error,
      errorInfo: errorInfo
    });
    
    // Log error to crash reporting service
    console.error('ErrorBoundary caught an error:', error, errorInfo);
  }

  handleRetry = () => {
    this.setState({ hasError: false, error: null, errorInfo: null });
  };

  render() {
    if (this.state.hasError) {
      return (
        <View style={styles.container}>
          <Card style={styles.errorCard}>
            <Card.Content>
              <View style={styles.header}>
                <IconButton 
                  icon="alert-circle" 
                  size={48} 
                  iconColor="#F44336"
                />
                <Text variant="headlineSmall" style={styles.title}>
                  Something went wrong
                </Text>
              </View>
              
              <Text variant="bodyMedium" style={styles.message}>
                {this.props.fallbackMessage || 
                 'An unexpected error occurred. Please try again or contact support if the problem persists.'}
              </Text>
              
              {__DEV__ && this.state.error && (
                <View style={styles.debugInfo}>
                  <Text variant="bodySmall" style={styles.debugTitle}>
                    Debug Information:
                  </Text>
                  <Text variant="bodySmall" style={styles.debugText}>
                    {this.state.error.toString()}
                  </Text>
                  {this.state.errorInfo && (
                    <Text variant="bodySmall" style={styles.debugText}>
                      {this.state.errorInfo.componentStack}
                    </Text>
                  )}
                </View>
              )}
              
              <View style={styles.actions}>
                <Button 
                  mode="contained" 
                  onPress={this.handleRetry}
                  style={styles.retryButton}
                >
                  Try Again
                </Button>
                {this.props.onError && (
                  <Button 
                    mode="outlined" 
                    onPress={() => this.props.onError(this.state.error)}
                    style={styles.reportButton}
                  >
                    Report Issue
                  </Button>
                )}
              </View>
            </Card.Content>
          </Card>
        </View>
      );
    }

    return this.props.children;
  }
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
    backgroundColor: '#f5f5f5',
  },
  errorCard: {
    width: '100%',
    maxWidth: 400,
    elevation: 4,
  },
  header: {
    alignItems: 'center',
    marginBottom: 16,
  },
  title: {
    textAlign: 'center',
    color: '#F44336',
    marginTop: 8,
  },
  message: {
    textAlign: 'center',
    marginBottom: 20,
    color: '#666',
    lineHeight: 20,
  },
  debugInfo: {
    backgroundColor: '#f5f5f5',
    padding: 12,
    borderRadius: 8,
    marginBottom: 16,
  },
  debugTitle: {
    fontWeight: 'bold',
    marginBottom: 8,
    color: '#333',
  },
  debugText: {
    fontFamily: 'monospace',
    color: '#666',
    marginBottom: 4,
  },
  actions: {
    flexDirection: 'row',
    justifyContent: 'center',
    gap: 12,
  },
  retryButton: {
    flex: 1,
  },
  reportButton: {
    flex: 1,
  },
});

export default ErrorBoundary;