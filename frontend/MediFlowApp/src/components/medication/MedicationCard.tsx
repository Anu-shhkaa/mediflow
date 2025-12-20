import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
} from 'react-native';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import { theme } from '../../config/theme';
import { Medication } from '../../types/medication.types';
import { formatTime, formatDosage } from '../../utils/formatters';

interface MedicationCardProps {
  medication: Medication;
  onPress: () => void;
  onTakeDose?: (time: string) => void;
  compact?: boolean;
}

const MedicationCard: React.FC<MedicationCardProps> = ({
  medication,
  onPress,
  onTakeDose,
  compact = false,
}) => {
  const nextDose = medication.timing?.find(t => !t.taken);
  const isActive = !medication.endDate || new Date(medication.endDate) > new Date();
  const lowStock = medication.stock && medication.stock.current < 5;

  const handleTakeDose = (time: string) => {
    if (onTakeDose) {
      onTakeDose(time);
    }
  };

  if (compact) {
    return (
      <TouchableOpacity onPress={onPress} style={styles.compactContainer}>
        <View style={styles.compactHeader}>
          <Text style={styles.compactName}>{medication.name}</Text>
          {nextDose && (
            <View style={styles.timeBadge}>
              <Icon name="clock" size={12} color="#FFFFFF" />
              <Text style={styles.timeText}>{formatTime(nextDose.time)}</Text>
            </View>
          )}
        </View>
        <Text style={styles.compactDosage}>
          {formatDosage(medication.dosage.value, medication.dosage.unit)}
        </Text>
      </TouchableOpacity>
    );
  }

  return (
    <TouchableOpacity onPress={onPress} style={styles.container}>
      <View style={styles.header}>
        <View style={styles.medicationInfo}>
          <Text style={styles.name}>{medication.name}</Text>
          <Text style={styles.details}>
            {formatDosage(medication.dosage.value, medication.dosage.unit)} • {medication.frequency}
          </Text>
        </View>
        
        <View style={styles.statusContainer}>
          {!isActive && (
            <View style={[styles.statusBadge, styles.completedBadge]}>
              <Text style={styles.statusText}>Completed</Text>
            </View>
          )}
          {lowStock && (
            <View style={[styles.statusBadge, styles.stockBadge]}>
              <Icon name="alert" size={12} color="#FFFFFF" />
              <Text style={styles.statusText}>Low Stock</Text>
            </View>
          )}
        </View>
      </View>

      {nextDose && isActive && (
        <View style={styles.nextDoseContainer}>
          <Icon name="clock-outline" size={16} color={theme.colors.primary} />
          <Text style={styles.nextDoseText}>
            Next: {formatTime(nextDose.time)} {nextDose.label ? `(${nextDose.label})` : ''}
          </Text>
          {onTakeDose && (
            <TouchableOpacity
              style={styles.takeButton}
              onPress={() => handleTakeDose(nextDose.time)}
            >
              <Text style={styles.takeButtonText}>Take</Text>
            </TouchableOpacity>
          )}
        </View>
      )}

      {medication.instructions && (
        <Text style={styles.instructions} numberOfLines={2}>
          <Icon name="information" size={14} color={theme.colors.textSecondary} />{' '}
          {medication.instructions}
        </Text>
      )}

      {medication.interactions && medication.interactions.length > 0 && (
        <View style={styles.interactionContainer}>
          <Icon name="alert-circle" size={14} color={theme.colors.error} />
          <Text style={styles.interactionText}>
            {medication.interactions.length} interaction warning(s)
          </Text>
        </View>
      )}
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  container: {
    backgroundColor: theme.colors.surface,
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
    ...theme.shadows.small,
  },
  compactContainer: {
    backgroundColor: theme.colors.surface,
    borderRadius: 8,
    padding: 12,
    marginBottom: 8,
    ...theme.shadows.small,
  },
  compactHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 4,
  },
  compactName: {
    fontSize: 16,
    fontWeight: '600',
    color: theme.colors.text,
  },
  compactDosage: {
    fontSize: 14,
    color: theme.colors.textSecondary,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 12,
  },
  medicationInfo: {
    flex: 1,
  },
  name: {
    fontSize: 18,
    fontWeight: 'bold',
    color: theme.colors.text,
    marginBottom: 4,
  },
  details: {
    fontSize: 14,
    color: theme.colors.textSecondary,
  },
  statusContainer: {
    flexDirection: 'row',
    gap: 4,
  },
  statusBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 4,
    gap: 4,
  },
  completedBadge: {
    backgroundColor: theme.colors.disabled + '40',
  },
  stockBadge: {
    backgroundColor: theme.colors.warning,
  },
  statusText: {
    fontSize: 10,
    color: '#FFFFFF',
    fontWeight: '600',
  },
  nextDoseContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: theme.colors.primary + '10',
    padding: 12,
    borderRadius: 8,
    marginBottom: 12,
  },
  nextDoseText: {
    flex: 1,
    marginLeft: 8,
    fontSize: 14,
    color: theme.colors.text,
  },
  takeButton: {
    backgroundColor: theme.colors.primary,
    paddingHorizontal: 16,
    paddingVertical: 6,
    borderRadius: 6,
  },
  takeButtonText: {
    color: '#FFFFFF',
    fontSize: 12,
    fontWeight: '600',
  },
  timeBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: theme.colors.primary,
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 4,
    gap: 4,
  },
  timeText: {
    fontSize: 10,
    color: '#FFFFFF',
    fontWeight: '600',
  },
  instructions: {
    fontSize: 13,
    color: theme.colors.textSecondary,
    fontStyle: 'italic',
    marginBottom: 8,
  },
  interactionContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: theme.colors.error + '10',
    padding: 8,
    borderRadius: 6,
  },
  interactionText: {
    marginLeft: 8,
    fontSize: 12,
    color: theme.colors.error,
    fontWeight: '500',
  },
});

export default MedicationCard;