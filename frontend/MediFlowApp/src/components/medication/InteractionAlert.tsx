
import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
} from 'react-native';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import { theme } from '../../config/theme';
import { Interaction } from '../../types/medication.types';

interface InteractionAlertProps {
  interaction: Interaction;
  onDismiss?: () => void;
  expanded?: boolean;
  onToggleExpand?: () => void;
}

const InteractionAlert: React.FC<InteractionAlertProps> = ({
  interaction,
  onDismiss,
  expanded = false,
  onToggleExpand,
}) => {
  const getSeverityColor = () => {
    switch (interaction.severity) {
      case 'high':
        return theme.colors.error;
      case 'medium':
        return theme.colors.warning;
      case 'low':
        return theme.colors.success;
      default:
        return theme.colors.textSecondary;
    }
  };

  const getSeverityIcon = () => {
    switch (interaction.severity) {
      case 'high':
        return 'alert-circle';
      case 'medium':
        return 'alert';
      case 'low':
        return 'information';
      default:
        return 'information';
    }
  };

  const getInteractionTypeLabel = () => {
    switch (interaction.type) {
      case 'food-drug':
        return 'Food Interaction';
      case 'drug-drug':
        return 'Drug Interaction';
      case 'drug-alcohol':
        return 'Alcohol Interaction';
      default:
        return 'Interaction';
    }
  };

  return (
    <View style={[styles.container, { borderLeftColor: getSeverityColor() }]}>
      <View style={styles.header}>
        <View style={styles.severityIndicator}>
          <Icon name={getSeverityIcon()} size={20} color={getSeverityColor()} />
          <Text style={[styles.severityText, { color: getSeverityColor() }]}>
            {interaction.severity.toUpperCase()}
          </Text>
        </View>
        
        <View style={styles.headerActions}>
          {onToggleExpand && (
            <TouchableOpacity onPress={onToggleExpand}>
              <Icon
                name={expanded ? 'chevron-up' : 'chevron-down'}
                size={20}
                color={theme.colors.textSecondary}
              />
            </TouchableOpacity>
          )}
          {onDismiss && (
            <TouchableOpacity onPress={onDismiss} style={styles.dismissButton}>
              <Icon name="close" size={16} color={theme.colors.textSecondary} />
            </TouchableOpacity>
          )}
        </View>
      </View>

      <Text style={styles.typeText}>{getInteractionTypeLabel()}</Text>
      <Text style={styles.substanceText}>With: {interaction.substance}</Text>

      {expanded && (
        <View style={styles.expandedContent}>
          <Text style={styles.description}>{interaction.description}</Text>
          
          <View style={styles.recommendationContainer}>
            <Icon name="lightbulb" size={16} color={theme.colors.primary} />
            <Text style={styles.recommendation}>{interaction.recommendation}</Text>
          </View>
          
          {interaction.source && (
            <Text style={styles.sourceText}>Source: {interaction.source}</Text>
          )}
        </View>
      )}

      {!expanded && onToggleExpand && (
        <TouchableOpacity onPress={onToggleExpand} style={styles.showMoreButton}>
          <Text style={styles.showMoreText}>Show details</Text>
          <Icon name="chevron-down" size={16} color={theme.colors.primary} />
        </TouchableOpacity>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    backgroundColor: theme.colors.surface,
    borderRadius: 8,
    padding: 16,
    marginBottom: 12,
    borderLeftWidth: 4,
    ...theme.shadows.small,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  severityIndicator: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  severityText: {
    fontSize: 12,
    fontWeight: 'bold',
    textTransform: 'uppercase',
  },
  headerActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  dismissButton: {
    padding: 4,
  },
  typeText: {
    fontSize: 14,
    fontWeight: '600',
    color: theme.colors.text,
    marginBottom: 4,
  },
  substanceText: {
    fontSize: 14,
    color: theme.colors.textSecondary,
    marginBottom: 8,
  },
  expandedContent: {
    marginTop: 12,
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: theme.colors.border,
  },
  description: {
    fontSize: 14,
    color: theme.colors.text,
    lineHeight: 20,
    marginBottom: 12,
  },
  recommendationContainer: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    backgroundColor: theme.colors.primary + '10',
    padding: 12,
    borderRadius: 6,
    gap: 8,
    marginBottom: 8,
  },
  recommendation: {
    flex: 1,
    fontSize: 14,
    color: theme.colors.text,
    lineHeight: 20,
  },
  sourceText: {
    fontSize: 12,
    color: theme.colors.textSecondary,
    fontStyle: 'italic',
  },
  showMoreButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingTop: 8,
    gap: 4,
  },
  showMoreText: {
    fontSize: 14,
    color: theme.colors.primary,
    fontWeight: '500',
  },
});

export default InteractionAlert;