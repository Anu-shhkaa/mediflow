import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  RefreshControl,
  SafeAreaView,
} from 'react-native';
import { 
  Searchbar, 
  FAB, 
  Card, 
  Title, 
  Paragraph, 
  Chip,
  Divider,
  Menu,
  IconButton,
} from 'react-native-paper';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import { useNavigation } from '@react-navigation/native';

import { useMedications } from '../hooks/useMedications';
import { NavigationHelper } from '../config/navigation';
import { theme } from '../config/theme';
import { formatDate, formatDosage, formatFrequency } from '../utils/formatters';
import EmptyState from '../components/common/EmptyState';
import Loader from '../components/common/Loader';

const MedicationsScreen = () => {
  const navigation = useNavigation();
  const { medications, isLoading, fetchMedications } = useMedications();
  
  const [searchQuery, setSearchQuery] = useState('');
  const [filter, setFilter] = useState('all'); // 'all', 'active', 'completed'
  const [sortBy, setSortBy] = useState('name'); // 'name', 'time', 'date'
  const [refreshing, setRefreshing] = useState(false);
  const [menuVisible, setMenuVisible] = useState(false);

  const onRefresh = async () => {
    setRefreshing(true);
    await fetchMedications();
    setRefreshing(false);
  };

  const filteredMedications = medications.filter(med => {
    // Search filter
    const matchesSearch = med.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         med.instructions?.toLowerCase().includes(searchQuery.toLowerCase());
    
    // Status filter
    let matchesFilter = true;
    if (filter === 'active') {
      matchesFilter = new Date(med.endDate || '') > new Date() || !med.endDate;
    } else if (filter === 'completed') {
      matchesFilter = new Date(med.endDate || '') <= new Date();
    }
    
    return matchesSearch && matchesFilter;
  }).sort((a, b) => {
    // Sorting
    switch (sortBy) {
      case 'name':
        return a.name.localeCompare(b.name);
      case 'time':
        const aTime = a.timing[0]?.time || '';
        const bTime = b.timing[0]?.time || '';
        return aTime.localeCompare(bTime);
      case 'date':
        return new Date(b.startDate).getTime() - new Date(a.startDate).getTime();
      default:
        return 0;
    }
  });

  const renderMedicationCard = ({ item }: { item: any }) => {
    const nextDose = item.timing?.find((t: any) => !t.taken);
    const isActive = new Date(item.endDate || '') > new Date() || !item.endDate;
    const lowStock = item.stock && item.stock.current < 5;

    return (
      <TouchableOpacity onPress={() => NavigationHelper.toMedicationDetails(item.id)}>
        <Card style={styles.medicationCard}>
          <Card.Content>
            <View style={styles.cardHeader}>
              <View style={styles.medicationInfo}>
                <Title style={styles.medicationName}>{item.name}</Title>
                <Paragraph style={styles.medicationDetails}>
                  {formatDosage(item.dosage.value, item.dosage.unit)} • {formatFrequency(item.frequency)}
                </Paragraph>
              </View>
              <View style={styles.statusBadges}>
                {!isActive && (
                  <Chip style={styles.completedChip} textStyle={styles.chipText}>
                    Completed
                  </Chip>
                )}
                {lowStock && (
                  <Chip style={styles.stockChip} textStyle={styles.chipText}>
                    Low Stock: {item.stock.current}
                  </Chip>
                )}
              </View>
            </View>
            
            {nextDose && isActive && (
              <View style={styles.nextDoseContainer}>
                <Icon name="clock-outline" size={16} color={theme.colors.primary} />
                <Text style={styles.nextDoseText}>
                  Next dose: {nextDose.time} {nextDose.label ? `(${nextDose.label})` : ''}
                </Text>
              </View>
            )}
            
            {item.instructions && (
              <Paragraph style={styles.instructions} numberOfLines={2}>
                <Icon name="information" size={14} color={theme.colors.textSecondary} />{' '}
                {item.instructions}
              </Paragraph>
            )}
            
            <View style={styles.cardFooter}>
              <Text style={styles.durationText}>
                {formatDate(item.startDate)} - {item.endDate ? formatDate(item.endDate) : 'Ongoing'}
              </Text>
              {item.interactions && item.interactions.length > 0 && (
                <Icon name="alert-circle" size={18} color={theme.colors.error} />
              )}
            </View>
          </Card.Content>
        </Card>
      </TouchableOpacity>
    );
  };

  if (isLoading) {
    return <Loader />;
  }

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <Searchbar
          placeholder="Search medications..."
          onChangeText={setSearchQuery}
          value={searchQuery}
          style={styles.searchBar}
          iconColor={theme.colors.primary}
        />
        <Menu
          visible={menuVisible}
          onDismiss={() => setMenuVisible(false)}
          anchor={
            <IconButton
              icon="filter-variant"
              size={24}
              onPress={() => setMenuVisible(true)}
              iconColor={theme.colors.primary}
            />
          }
        >
          <Menu.Item
            title="All Medications"
            onPress={() => { setFilter('all'); setMenuVisible(false); }}
            leadingIcon={filter === 'all' ? 'check' : undefined}
          />
          <Menu.Item
            title="Active Only"
            onPress={() => { setFilter('active'); setMenuVisible(false); }}
            leadingIcon={filter === 'active' ? 'check' : undefined}
          />
          <Menu.Item
            title="Completed"
            onPress={() => { setFilter('completed'); setMenuVisible(false); }}
            leadingIcon={filter === 'completed' ? 'check' : undefined}
          />
          <Divider />
          <Menu.Item
            title="Sort by Name"
            onPress={() => { setSortBy('name'); setMenuVisible(false); }}
            leadingIcon={sortBy === 'name' ? 'check' : undefined}
          />
          <Menu.Item
            title="Sort by Time"
            onPress={() => { setSortBy('time'); setMenuVisible(false); }}
            leadingIcon={sortBy === 'time' ? 'check' : undefined}
          />
          <Menu.Item
            title="Sort by Date"
            onPress={() => { setSortBy('date'); setMenuVisible(false); }}
            leadingIcon={sortBy === 'date' ? 'check' : undefined}
          />
        </Menu>
      </View>

      <FlatList
        data={filteredMedications}
        renderItem={renderMedicationCard}
        keyExtractor={item => item.id}
        contentContainerStyle={styles.listContainer}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
        }
        ListEmptyComponent={
          <EmptyState
            icon="pill"
            title={searchQuery ? "No medications found" : "No medications yet"}
            description={
              searchQuery 
                ? "Try a different search term"
                : "Add your first medication to get started"
            }
            actionText="Add Medication"
            onAction={() => NavigationHelper.toAddMedication()}
          />
        }
        ItemSeparatorComponent={() => <View style={styles.separator} />}
      />

      <FAB
        style={styles.fab}
        icon="plus"
        onPress={() => NavigationHelper.toAddMedication()}
        label="Add Medication"
      />
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: theme.colors.background,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 8,
    backgroundColor: theme.colors.surface,
  },
  searchBar: {
    flex: 1,
    marginRight: 8,
    elevation: 0,
    backgroundColor: theme.colors.background,
  },
  listContainer: {
    padding: 16,
  },
  medicationCard: {
    marginBottom: 12,
    elevation: 2,
  },
  cardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 8,
  },
  medicationInfo: {
    flex: 1,
  },
  medicationName: {
    fontSize: 18,
    marginBottom: 4,
  },
  medicationDetails: {
    fontSize: 14,
    color: theme.colors.textSecondary,
  },
  statusBadges: {
    flexDirection: 'row',
    gap: 4,
  },
  completedChip: {
    backgroundColor: theme.colors.disabled + '20',
    height: 24,
  },
  stockChip: {
    backgroundColor: theme.colors.warning + '20',
    height: 24,
  },
  chipText: {
    fontSize: 10,
  },
  nextDoseContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 8,
    marginBottom: 8,
  },
  nextDoseText: {
    marginLeft: 8,
    fontSize: 14,
    color: theme.colors.text,
  },
  instructions: {
    fontSize: 13,
    color: theme.colors.textSecondary,
    marginBottom: 8,
    fontStyle: 'italic',
  },
  cardFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 4,
  },
  durationText: {
    fontSize: 12,
    color: theme.colors.textSecondary,
  },
  separator: {
    height: 8,
  },
  fab: {
    position: 'absolute',
    margin: 16,
    right: 0,
    bottom: 0,
    backgroundColor: theme.colors.primary,
  },
});

export default MedicationsScreen;