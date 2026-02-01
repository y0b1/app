import React, { useState, useEffect } from 'react';
import {
  View,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Alert,
  Modal,
  FlatList,
} from 'react-native';
import { Text } from 'react-native-paper';
import { useDispatch, useSelector } from 'react-redux';
import { RootState, AppDispatch } from '../../store/store';
import { adjustStock, fetchInventory } from '../../store/slices/inventorySlice';
import { TextInput } from '../../components/common/TextInput';
import { Button } from '../../components/common/Button';
import { MaterialCommunityIcons } from '@expo/vector-icons';

const ADJUSTMENT_REASONS = [
  'Damaged',
  'Loss/Theft',
  'Correction',
  'Expired',
  'Sample',
  'Other',
];

const StockAdjustmentScreen = ({ navigation }: any) => {
  const dispatch = useDispatch<AppDispatch>();
  const { items, loading } = useSelector((state: RootState) => state.inventory);
  const [selectedProduct, setSelectedProduct] = useState<any>(null);
  const [quantity, setQuantity] = useState('');
  const [reason, setReason] = useState('');
  const [showProductPicker, setShowProductPicker] = useState(false);
  const [showReasonPicker, setShowReasonPicker] = useState(false);

  useEffect(() => {
    if (items.length === 0) {
      dispatch(fetchInventory());
    }
  }, []);

  const handleAdjustStock = async () => {
    if (!selectedProduct || !quantity || !reason) {
      Alert.alert('Error', 'Please fill all fields');
      return;
    }

    const qty = parseInt(quantity);
    if (isNaN(qty) || qty === 0) {
      Alert.alert('Error', 'Please enter a valid quantity');
      return;
    }

    try {
      await dispatch(
        adjustStock({
          productId: selectedProduct.productId,
          quantity: qty,
          reason,
        })
      ).unwrap();

      Alert.alert('Success', `Stock adjusted for ${selectedProduct.productName}`);
      setSelectedProduct(null);
      setQuantity('');
      setReason('');
      navigation.goBack();
    } catch (error: any) {
      Alert.alert('Error', error || 'Failed to adjust stock');
    }
  };

  const renderProductItem = ({ item }: { item: any }) => (
    <TouchableOpacity
      style={styles.pickItem}
      onPress={() => {
        setSelectedProduct(item);
        setShowProductPicker(false);
      }}
    >
      <View>
        <Text style={styles.pickItemName}>{item.productName}</Text>
        <Text style={styles.pickItemDetail}>
          Current Stock: {item.currentStock}
        </Text>
      </View>
      {selectedProduct?.productId === item.productId && (
        <MaterialCommunityIcons name="check" size={24} color="#2196F3" />
      )}
    </TouchableOpacity>
  );

  const renderReasonItem = ({ item }: { item: string }) => (
    <TouchableOpacity
      style={styles.pickItem}
      onPress={() => {
        setReason(item);
        setShowReasonPicker(false);
      }}
    >
      <Text style={styles.pickItemName}>{item}</Text>
      {reason === item && (
        <MaterialCommunityIcons name="check" size={24} color="#2196F3" />
      )}
    </TouchableOpacity>
  );

  return (
    <View style={styles.container}>
      <ScrollView style={styles.content}>
        {/* Product Selection */}
        <View style={styles.section}>
          <Text style={styles.label}>Select Product</Text>
          <TouchableOpacity
            style={styles.selector}
            onPress={() => setShowProductPicker(true)}
          >
            <Text style={selectedProduct ? styles.selectedText : styles.placeholderText}>
              {selectedProduct ? selectedProduct.productName : 'Choose product...'}
            </Text>
            <MaterialCommunityIcons name="chevron-down" size={24} color="#999" />
          </TouchableOpacity>
        </View>

        {/* Current Stock Display */}
        {selectedProduct && (
          <View style={styles.stockInfo}>
            <View style={styles.infoRow}>
              <Text style={styles.infoLabel}>Current Stock:</Text>
              <Text style={styles.infoValue}>{selectedProduct.currentStock}</Text>
            </View>
            <View style={styles.infoRow}>
              <Text style={styles.infoLabel}>Minimum Stock:</Text>
              <Text style={styles.infoValue}>{selectedProduct.minimumStock}</Text>
            </View>
          </View>
        )}

        {/* Quantity Input */}
        <View style={styles.section}>
          <TextInput
            label="Adjustment Quantity"
            placeholder="Enter quantity (use negative for removal)"
            value={quantity}
            onChangeText={setQuantity}
            keyboardType="number-pad"
          />
        </View>

        {/* Reason Selection */}
        <View style={styles.section}>
          <Text style={styles.label}>Reason</Text>
          <TouchableOpacity
            style={styles.selector}
            onPress={() => setShowReasonPicker(true)}
          >
            <Text style={reason ? styles.selectedText : styles.placeholderText}>
              {reason || 'Choose reason...'}
            </Text>
            <MaterialCommunityIcons name="chevron-down" size={24} color="#999" />
          </TouchableOpacity>
        </View>

        {/* Summary */}
        {selectedProduct && quantity && (
          <View style={styles.summaryCard}>
            <Text style={styles.summaryTitle}>Adjustment Summary</Text>
            <View style={styles.summaryRow}>
              <Text style={styles.summaryLabel}>Product:</Text>
              <Text style={styles.summaryValue}>{selectedProduct.productName}</Text>
            </View>
            <View style={styles.summaryRow}>
              <Text style={styles.summaryLabel}>Quantity Change:</Text>
              <Text
                style={[
                  styles.summaryValue,
                  parseInt(quantity) > 0 ? styles.positive : styles.negative,
                ]}
              >
                {parseInt(quantity) > 0 ? '+' : ''}{quantity}
              </Text>
            </View>
            <View style={styles.summaryRow}>
              <Text style={styles.summaryLabel}>New Stock:</Text>
              <Text style={styles.summaryValue}>
                {selectedProduct.currentStock + parseInt(quantity)}
              </Text>
            </View>
          </View>
        )}
      </ScrollView>

      {/* Action Buttons */}
      <View style={styles.buttonContainer}>
        <Button
          title="Cancel"
          onPress={() => navigation.goBack()}
          style={styles.cancelButton}
        />
        <Button
          title="Confirm Adjustment"
          onPress={handleAdjustStock}
          disabled={!selectedProduct || !quantity || !reason || loading}
          style={styles.confirmButton}
        />
      </View>

      {/* Product Picker Modal */}
      <Modal
        visible={showProductPicker}
        transparent
        animationType="slide"
        onRequestClose={() => setShowProductPicker(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Select Product</Text>
              <TouchableOpacity onPress={() => setShowProductPicker(false)}>
                <MaterialCommunityIcons name="close" size={24} color="#333" />
              </TouchableOpacity>
            </View>
            <FlatList
              data={items}
              keyExtractor={(item) => item.id}
              renderItem={renderProductItem}
            />
          </View>
        </View>
      </Modal>

      {/* Reason Picker Modal */}
      <Modal
        visible={showReasonPicker}
        transparent
        animationType="slide"
        onRequestClose={() => setShowReasonPicker(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Select Reason</Text>
              <TouchableOpacity onPress={() => setShowReasonPicker(false)}>
                <MaterialCommunityIcons name="close" size={24} color="#333" />
              </TouchableOpacity>
            </View>
            <FlatList
              data={ADJUSTMENT_REASONS}
              keyExtractor={(item) => item}
              renderItem={renderReasonItem}
            />
          </View>
        </View>
      </Modal>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  content: {
    flex: 1,
    padding: 16,
  },
  section: {
    marginBottom: 16,
  },
  label: {
    fontSize: 14,
    fontWeight: '600',
    color: '#333',
    marginBottom: 8,
  },
  selector: {
    backgroundColor: 'white',
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 12,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#ddd',
  },
  selectedText: {
    fontSize: 14,
    color: '#333',
    fontWeight: '500',
  },
  placeholderText: {
    fontSize: 14,
    color: '#999',
  },
  stockInfo: {
    backgroundColor: '#E3F2FD',
    borderRadius: 8,
    padding: 12,
    marginBottom: 16,
  },
  infoRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginVertical: 4,
  },
  infoLabel: {
    fontSize: 12,
    color: '#1976D2',
    fontWeight: '600',
  },
  infoValue: {
    fontSize: 14,
    color: '#1976D2',
    fontWeight: 'bold',
  },
  summaryCard: {
    backgroundColor: 'white',
    borderRadius: 8,
    padding: 16,
    borderLeftWidth: 4,
    borderLeftColor: '#2196F3',
  },
  summaryTitle: {
    fontSize: 14,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 12,
  },
  summaryRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginVertical: 4,
  },
  summaryLabel: {
    fontSize: 12,
    color: '#666',
  },
  summaryValue: {
    fontSize: 14,
    fontWeight: '600',
    color: '#333',
  },
  positive: {
    color: '#4CAF50',
  },
  negative: {
    color: '#F44336',
  },
  buttonContainer: {
    flexDirection: 'row',
    padding: 16,
    gap: 8,
  },
  cancelButton: {
    flex: 1,
    backgroundColor: '#999',
  },
  confirmButton: {
    flex: 1,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'flex-end',
  },
  modalContent: {
    backgroundColor: 'white',
    borderTopLeftRadius: 16,
    borderTopRightRadius: 16,
    paddingBottom: 20,
    maxHeight: '80%',
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#eee',
  },
  modalTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#333',
  },
  pickItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#f0f0f0',
  },
  pickItemName: {
    fontSize: 14,
    fontWeight: '500',
    color: '#333',
  },
  pickItemDetail: {
    fontSize: 12,
    color: '#999',
    marginTop: 4,
  },
});

export default StockAdjustmentScreen;
