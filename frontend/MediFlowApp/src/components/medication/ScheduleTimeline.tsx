import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
} from 'react-native';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import { theme } from '../../config/theme';
import { formatTime } from '../../utils/formatters';

interface ScheduleItem {
  id: string;
  medicationName: string;
  dosage: string;
  time: string;
  taken: boolean;
  instructions?: string;
}

interface ScheduleTimelineProps {
  schedule: ScheduleItem[];
  onMarkTaken?: (id: string) => void;
  date?: Date;
}

const ScheduleTimeline: React.FC<ScheduleTimelineProps> = ({
  schedule,
  onMarkTaken,
  date = new Date(),
}) => {
  // Group schedule by time
  const groupedSchedule = schedule.reduce((groups, item) => {
    const time = item.time;
    if (!groups[time]) {
      groups[time] = [];
    }
    groups[time].push(item);
    return groups;
  }, {} as Record<string, ScheduleItem[]>);

  // Sort times
  const sortedTimes = Object.keys(groupedSchedule).sort();

  const getTimeLabel = (time: string) => {
    const hour = parseInt(time.split(':')[0]);
    if (hour < 12) return 'Morning';
    if (hour < 17) return 'Afternoon';
    return 'Evening';
  };

  return (
    <ScrollView style={styles.container}>
      {sortedTimes.map((time, timeIndex) => (
        <View key={time} style={styles.timeGroup}>
          <View style={styles.timeHeader}>
            <View style={styles.timeIndicator}>
              <View style={styles.timeDot} />
              {timeIndex < sortedTimes.length - 1 && (
                <View style={styles.timeLine} />
              )}
            </View>
            <View style={styles.timeInfo}>
              <Text style={styles.time}>{formatTime(time)}</Text>
              <Text style={styles.timeLabel}>{getTimeLabel(time)}</Text>
            </View>
          </View>

          <View style={styles.medicationsContainer}>
            {groupedSchedule[time].map((item) => (
              <View key={item.id} style={styles.medicationItem}>
                <View style={styles.medicationInfo}>
                  <Text style={styles.medicationName}>{item.medicationName}</Text>
                  <Text style={styles.medicationDosage}>{item.dosage}</Text>
                  {item.instructions && (
                    <Text style={styles.instructions}>{item.instructions}</Text>
                  )}
                </View>
                
                {onMarkTaken && (
                  <View style={styles.actionContainer}>
                    {item.taken ? (
                      <View style={[styles.statusBadge, styles.takenBadge]}>
                        <Icon name="check" size={16} color="#FFFFFF" />
                        <Text style={styles.statusText}>Taken</Text>
                      </View>
                    ) : (
                      <View style={styles.actionButtons}>
                        <Icon
                          name="check-circle"
                          size={24}
                          color={theme.colors.primary}
                          onPress={() => onMarkTaken(item.id)}
                        />
                        <Text style={styles.actionText}>Mark as taken</Text>
                      </View>
                    )}
                  </View>
                )}
              </View>
            ))}
          </View>
        </View>
      ))}

      {sortedTimes.length === 0 && (
        <View style={styles.emptyContainer}>
          <Icon name="calendar-blank" size={48} color={theme.colors.disabled} />
          <Text style={styles.emptyText}>No medications scheduled for today</Text>
        </View>
      )}
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  timeGroup: {
    marginBottom: 24,
  },
  timeHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
  },
  timeIndicator: {
    width: 40,
    alignItems: 'center',
  },
  timeDot: {
    width: 12,
    height: 12,
    borderRadius: 6,
    backgroundColor: theme.colors.primary,
  },
  timeLine: {
    width: 2,
    flex: 1,
    backgroundColor: theme.colors.primary + '40',
    marginTop: 4,
  },
  timeInfo: {
    flex: 1,
  },
  time: {
    fontSize: 18,
    fontWeight: 'bold',
    color: theme.colors.text,
  },
  timeLabel: {
    fontSize: 14,
    color: theme.colors.textSecondary,
    marginTop: 2,
  },
  medicationsContainer: {
    marginLeft: 40,
  },
  medicationItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: theme.colors.surface,
    padding: 12,
    borderRadius: 8,
    marginBottom: 8,
    ...theme.shadows.small,
  },
  medicationInfo: {
    flex: 1,
  },
  medicationName: {
    fontSize: 16,
    fontWeight: '600',
    color: theme.colors.text,
    marginBottom: 4,
  },
  medicationDosage: {
    fontSize: 14,
    color: theme.colors.textSecondary,
    marginBottom: 4,
  },
  instructions: {
    fontSize: 12,
    color: theme.colors.textSecondary,
    fontStyle: 'italic',
  },
  actionContainer: {
    alignItems: 'center',
  },
  actionButtons: {
    alignItems: 'center',
  },
  actionText: {
    fontSize: 10,
    color: theme.colors.textSecondary,
    marginTop: 4,
  },
  statusBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 4,
    gap: 4,
  },
  takenBadge: {
    backgroundColor: theme.colors.success,
  },
  statusText: {
    fontSize: 12,
    color: '#FFFFFF',
    fontWeight: '600',
  },
  emptyContainer: {
    alignItems: 'center',
    padding: 40,
  },
  emptyText: {
    marginTop: 16,
    fontSize: 16,
    color: theme.colors.textSecondary,
    textAlign: 'center',
  },
});

export default ScheduleTimeline;