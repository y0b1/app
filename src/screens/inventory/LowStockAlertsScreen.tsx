import React, { useEffect } from 'react';
import {
  View,
  StyleSheet,
  ScrollView,
  FlatList,
  TouchableOpacity,
  Alert,
} from 'react-native';
import { Text } from 'react-native-paper';
import { useDispatch, useSelector } from 'react-redux';
import { RootState, AppDispatch } from '../../store/store';
import { fetchLowStockItems, fetchInventory } from '../../store/slices/inventorySlice';
import { Button } from '../../components/common/Button';
import { MaterialCommunityIcons } from '@expo/vector-icons';

const LowStockAlertsScreen = ({ navigation }: any) => {
  const dispatch = useDispatch<AppDispatch>();
  const { lowStockItems, items, loading } = useSelector(
    (state: RootState) => state.inventory
  );

  useEffect(() => {
    loadLowStockData();
  }, []);

  const loadLowStockData = async () => {
    try {
      await dispatch(fetchInventory()).unwrap();
      await dispatch(fetchLowStockItems()).unwrap();
    } catch (error) {
      Alert.alert('Error', 'Failed to load low stock items');
    }
  };

  const getStockStatus = (item: any) => {
    const percentage = (item.currentStock / item.minimumStock) * 100;

    if (item.currentStock === 0) {
      return { status: 'OUT_OF_STOCK', color: '#D32F2F', label: 'Out of Stock' };
    } else if (percentage < 50) {
      return { status: 'CRITICAL', color: '#F57C00', label: 'Critical' };
    } else {
      return { status: 'LOW', color: '#FBC02D', label: 'Low' };
    }
  };

  const renderLowStockItem = ({ item }: { item: any }) => {
    const status = getStockStatus(item);
    const daysUntilStockout = item.currentStock > 0
      ? Math.ceil((item.currentStock / item.minimumStock) * 30)
      : 0;

    return (
      <TouchableOpacity
        style={styles.alertCard}
        onPress={() => navigation.navigate('ReceiveInventory')}
      >
        <View style={styles.cardHeader}>
          <View style={styles.titleContainer}>
            <View
              style={[
                styles.statusBadge,
                { backgroundColor: status.color },
              ]}
            >
              <Text style={styles.statusText}>{status.label}</Text>
            </View>
            <Text style={styles.productName}>{item.productName}</Text>
          </View>
          <MaterialCommunityIcons name="alert-circle" size={28} color={status.color} />
        </View>

        <View style={styles.stockContainer}>
          <View style={styles.stockInfo}>
            <Text style={styles.stockLabel}>Current</Text>
            <Text style={[styles.stockValue, { color: status.color }]}>
              {item.currentStock}
            </Text>
          </View>
          <View style={styles.divider} />
          <View style={styles.stockInfo}>
            <Text style={styles.stockLabel}>Minimum</Text>
            <Text style={styles.stockValue}>{item.minimumStock}</Text>
          </View>
          <View style={styles.divider} />
          <View style={styles.stockInfo}>
            <Text style={styles.stockLabel}>Reorder Point</Text>
            <Text style={styles.stockValue}>{item.reorderPoint}</Text>
          </View>
        </View>

        <View style={styles.progressContainer}>
          <View style={styles.progressLabel}>
            <Text style={styles.progressText}>Stock Level</Text>
            <Text style={styles.progressPercent}>
              {((item.currentStock / item.minimumStock) * 100).toFixed(0)}%
            </Text>
          </View>
          <View style={styles.progressBar}>
            <View
              style={[
                styles.progressFill,
                {
                  width: `${Math.min(
                    (item.currentStock / item.minimumStock) * 100,
                    100
                  )}%`,
                  backgroundColor: status.color,
                },
              ]}
            />
          </View>
        </View>

        <View style={styles.infoRow}>
          <View style={styles.infoItem}>
            <MaterialCommunityIcons name="currency-php" size={16} color="#666" />
            <Text style={styles.infoText}>
              Cost: ₱{item.unitCost.toFixed(2)}
            </Text>
          </View>
          <View style={styles.infoItem}>
            <MaterialCommunityIcons name="history" size={16} color="#666" />
            <Text style={styles.infoText}>
              Last Restock: {new Date(item.lastRestockDate).toLocaleDateString()}
            </Text>
          </View>
        </View>

        {item.currentStock <= item.reorderPoint && (
          <View style={styles.actionPrompt}>
            <MaterialCommunityIcons name="cart-plus" size={16} color="#2196F3" />
            <Text style={styles.promptText}>Tap to receive inventory</Text>
          </View>
        )}
      </TouchableOpacity>
    );
  };

  return (
    <View style={styles.container}>
      {/* Header Stats */}
      <View style={styles.statsContainer}>
        <View style={styles.statCard}>
          <MaterialCommunityIcons name="alert" size={20} color="#D32F2F" />
          <Text style={styles.statValue}>{lowStockItems.length}</Text>
          <Text style={styles.statLabel}>Low Stock</Text>
        </View>
        <View style={styles.statCard}>
          <MaterialCommunityIcons name="warehouse" size={20} color="#2196F3" />
          <Text style={styles.statValue}>{items.length}</Text>
          <Text style={styles.statLabel}>Total Items</Text>
        </View>
        <View style={styles.statCard}>
          <MaterialCommunityIcons name="percent" size={20} color="#4CAF50" />
          <Text style={styles.statValue}>
            {items.length > 0
              ? ((lowStockItems.length / items.length) * 100).toFixed(0)
              : 0}
            %
          </Text>
          <Text style={styles.statLabel}>Low Stock %</Text>
        </View>
      </View>

      {/* Alert List */}
      {lowStockItems.length > 0 ? (
        <FlatList
          data={lowStockItems}
          keyExtractor={(item) => item.id}
          renderItem={renderLowStockItem}
          contentContainerStyle={styles.listContainer}
          showsVerticalScrollIndicator={false}
        />
      ) : (
        <View style={styles.emptyContainer}>
          <MaterialCommunityIcons name="check-circle" size={64} color="#4CAF50" />
          <Text style={styles.emptyTitle}>All Stock Levels Good!</Text>
          <Text style={styles.emptyText}>
            No items are currently below minimum stock levels.
          </Text>
        </View>
      )}

      {/* Action Buttons */}
      <View style={styles.actionContainer}>
        <Button
          title="Receive Inventory"
          onPress={() => navigation.navigate('ReceiveInventory')}
          style={styles.primaryButton}
        />
        <Button
          title="Refresh"
          onPress={loadLowStockData}
          style={styles.secondaryButton}
        />
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  statsContainer: {
    flexDirection: 'row',
    paddingHorizontal: 10,
    paddingVertical: 12,
    justifyContent: 'space-around',
  },
  statCard: {
    flex: 1,
    backgroundColor: 'white',
    borderRadius: 8,
    paddingVertical: 10,
    marginHorizontal: 5,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
    elevation: 2,
  },
  statValue: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333',
    marginTop: 4,
  },
  statLabel: {
    fontSize: 11,
    color: '#666',
    marginTop: 2,
  },
  listContainer: {
    paddingHorizontal: 10,
    paddingVertical: 8,
  },
  alertCard: {
    backgroundColor: 'white',
    borderRadius: 10,
    padding: 14,
    marginBottom: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 3,
    elevation: 3,
  },
  cardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  titleContainer: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  statusBadge: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 4,
  },
  statusText: {
    color: 'white',
    fontSize: 10,
    fontWeight: 'bold',
  },
  productName: {
    fontSize: 14,
    fontWeight: '600',
    color: '#333',
    flex: 1,
  },
  stockContainer: {
    flexDirection: 'row',
    backgroundColor: '#f9f9f9',
    borderRadius: 8,
    padding: 8,
    marginBottom: 12,
  },
  stockInfo: {
    flex: 1,
    alignItems: 'center',
  },
  stockLabel: {
    fontSize: 11,
    color: '#999',
  },
  stockValue: {
    fontSize: 16,
    fontWeight: 'bold',
    marginTop: 2,
  },
  divider: {
    width: 1,
    backgroundColor: '#ddd',
    marginHorizontal: 8,
  },
  progressContainer: {
    marginBottom: 12,
  },
  progressLabel: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 6,
  },
  progressText: {
    fontSize: 12,
    color: '#666',
    fontWeight: '500',
  },
  progressPercent: {
    fontSize: 12,
    color: '#333',
    fontWeight: 'bold',
  },
  progressBar: {
    height: 8,
    backgroundColor: '#e0e0e0',
    borderRadius: 4,
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
    borderRadius: 4,
  },
  infoRow: {
    flexDirection: 'row',
    gap: 12,
    marginBottom: 10,
  },
  infoItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    flex: 1,
  },
  infoText: {
    fontSize: 11,
    color: '#666',
  },
  actionPrompt: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#E3F2FD',
    padding: 8,
    borderRadius: 6,
    gap: 6,
  },
  promptText: {
    fontSize: 12,
    color: '#2196F3',
    fontWeight: '500',
  },
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 20,
  },
  emptyTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333',
    marginTop: 12,
  },
  emptyText: {
    fontSize: 14,
    color: '#999',
    marginTop: 8,
    textAlign: 'center',
  },
  actionContainer: {
    flexDirection: 'row',
    padding: 12,
    gap: 8,
    backgroundColor: 'white',
    borderTopWidth: 1,
    borderTopColor: '#eee',
  },
  primaryButton: {
    flex: 2,
  },
  secondaryButton: {
    flex: 1,
    backgroundColor: '#999',
  },
});

export default LowStockAlertsScreen;
