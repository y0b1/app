import React, { useEffect, useState } from 'react';
import {
  View,
  StyleSheet,
  ScrollView,
  Dimensions,
  ActivityIndicator,
  TouchableOpacity,
  Alert,
  FlatList,
} from 'react-native';
import { Text } from 'react-native-paper';
import { useDispatch, useSelector } from 'react-redux';
import { RootState, AppDispatch } from '../../store/store';
import { fetchInventory, fetchLowStockItems } from '../../store/slices/inventorySlice';
import { Button } from '../../components/common/Button';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { MaterialCommunityIcons } from '@expo/vector-icons';

type InventoryStackParamList = {
  InventoryHome: undefined;
  StockAdjustment: undefined;
  ReceiveInventory: undefined;
  LowStockAlerts: undefined;
};

type Props = NativeStackScreenProps<InventoryStackParamList, 'InventoryHome'>;

const InventoryScreen = ({ navigation }: Props) => {
  const dispatch = useDispatch<AppDispatch>();
  const [loading, setLoading] = useState(false);

  const { items, lowStockItems, totalInventoryValue } = useSelector(
    (state: RootState) => state.inventory
  );

  useEffect(() => {
    loadInventory();
  }, []);

  const loadInventory = async () => {
    try {
      setLoading(true);
      await dispatch(fetchInventory()).unwrap();
      await dispatch(fetchLowStockItems()).unwrap();
    } catch (error) {
      Alert.alert('Error', 'Failed to load inventory');
    } finally {
      setLoading(false);
    }
  };

  const renderInventoryItem = ({ item }: { item: any }) => (
    <TouchableOpacity style={styles.inventoryCard}>
      <View style={styles.cardHeader}>
        <Text style={styles.productName}>{item.productName}</Text>
        <View
          style={[
            styles.stockBadge,
            item.currentStock < item.minimumStock && styles.lowStockBadge,
          ]}
        >
          <Text style={styles.stockText}>{item.currentStock}</Text>
        </View>
      </View>
      <View style={styles.cardRow}>
        <Text style={styles.label}>Min Stock: {item.minimumStock}</Text>
        <Text style={styles.label}>Cost: ₱{item.unitCost.toFixed(2)}</Text>
      </View>
      <View style={styles.cardRow}>
        <Text style={styles.label}>Last Restock: {new Date(item.lastRestockDate).toLocaleDateString()}</Text>
        <Text style={styles.label}>Location: {item.location}</Text>
      </View>
    </TouchableOpacity>
  );

  if (loading) {
    return (
      <View style={styles.container}>
        <ActivityIndicator size="large" color="#2196F3" />
      </View>
    );
  }

  return (
    <View style={styles.container}>
      {/* Header Stats */}
      <View style={styles.statsContainer}>
        <View style={styles.statCard}>
          <MaterialCommunityIcons name="warehouse" size={24} color="#2196F3" />
          <Text style={styles.statLabel}>Total Items</Text>
          <Text style={styles.statValue}>{items.length}</Text>
        </View>
        <View style={styles.statCard}>
          <MaterialCommunityIcons name="alert-circle" size={24} color="#FF9800" />
          <Text style={styles.statLabel}>Low Stock</Text>
          <Text style={styles.statValue}>{lowStockItems.length}</Text>
        </View>
        <View style={styles.statCard}>
          <MaterialCommunityIcons name="currency-php" size={24} color="#4CAF50" />
          <Text style={styles.statLabel}>Total Value</Text>
          <Text style={styles.statValue}>₱{totalInventoryValue.toFixed(0)}</Text>
        </View>
      </View>

      {/* Action Buttons */}
      <View style={styles.actionContainer}>
        <Button
          title="Adjust Stock"
          onPress={() => navigation.navigate('StockAdjustment')}
          style={styles.actionButton}
        />
        <Button
          title="Receive Inventory"
          onPress={() => navigation.navigate('ReceiveInventory')}
          style={styles.actionButton}
        />
        <Button
          title="Low Stock Alerts"
          onPress={() => navigation.navigate('LowStockAlerts')}
          style={[styles.actionButton, styles.alertButton]}
        />
      </View>

      {/* Inventory List */}
      <ScrollView style={styles.listContainer}>
        <Text style={styles.sectionTitle}>Inventory Items</Text>
        <FlatList
          scrollEnabled={false}
          data={items}
          keyExtractor={(item) => item.id}
          renderItem={renderInventoryItem}
          ListEmptyComponent={
            <Text style={styles.emptyText}>No inventory items found</Text>
          }
        />
      </ScrollView>

      {/* Refresh Button */}
      <TouchableOpacity style={styles.refreshButton} onPress={loadInventory}>
        <MaterialCommunityIcons name="refresh" size={20} color="white" />
        <Text style={styles.refreshText}>Refresh</Text>
      </TouchableOpacity>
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
    paddingTop: 15,
    paddingBottom: 10,
    justifyContent: 'space-around',
  },
  statCard: {
    flex: 1,
    backgroundColor: 'white',
    borderRadius: 8,
    padding: 12,
    marginHorizontal: 5,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 3,
    elevation: 3,
  },
  statLabel: {
    fontSize: 12,
    color: '#666',
    marginTop: 4,
  },
  statValue: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333',
    marginTop: 2,
  },
  actionContainer: {
    flexDirection: 'row',
    paddingHorizontal: 10,
    paddingVertical: 10,
    gap: 8,
  },
  actionButton: {
    flex: 1,
    paddingVertical: 10,
    fontSize: 12,
  },
  alertButton: {
    backgroundColor: '#FF9800',
  },
  listContainer: {
    flex: 1,
    paddingHorizontal: 10,
    paddingVertical: 10,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 10,
  },
  inventoryCard: {
    backgroundColor: 'white',
    borderRadius: 8,
    padding: 12,
    marginBottom: 10,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
    elevation: 2,
  },
  cardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  productName: {
    fontSize: 14,
    fontWeight: '600',
    color: '#333',
    flex: 1,
  },
  stockBadge: {
    backgroundColor: '#4CAF50',
    borderRadius: 16,
    paddingHorizontal: 12,
    paddingVertical: 4,
  },
  lowStockBadge: {
    backgroundColor: '#FF9800',
  },
  stockText: {
    color: 'white',
    fontWeight: 'bold',
    fontSize: 12,
  },
  cardRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginVertical: 4,
  },
  label: {
    fontSize: 11,
    color: '#666',
  },
  emptyText: {
    textAlign: 'center',
    color: '#999',
    marginTop: 20,
    fontSize: 14,
  },
  refreshButton: {
    flexDirection: 'row',
    backgroundColor: '#2196F3',
    marginHorizontal: 10,
    marginBottom: 10,
    paddingVertical: 12,
    borderRadius: 8,
    justifyContent: 'center',
    alignItems: 'center',
  },
  refreshText: {
    color: 'white',
    fontWeight: '600',
    marginLeft: 6,
  },
});

export default InventoryScreen;
