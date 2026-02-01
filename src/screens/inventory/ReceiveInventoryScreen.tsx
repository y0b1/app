import React, { useState, useEffect } from 'react';
import {
  View,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Alert,
  Modal,
  FlatList,
  ActivityIndicator,
} from 'react-native';
import { Text } from 'react-native-paper';
import { useDispatch, useSelector } from 'react-redux';
import { RootState, AppDispatch } from '../../store/store';
import { receiveInventory, fetchInventory } from '../../store/slices/inventorySlice';
import { TextInput } from '../../components/common/TextInput';
import { Button } from '../../components/common/Button';
import { MaterialCommunityIcons } from '@expo/vector-icons';

const ReceiveInventoryScreen = ({ navigation }: any) => {
  const dispatch = useDispatch<AppDispatch>();
  const { items, loading } = useSelector((state: RootState) => state.inventory);
  const [selectedProduct, setSelectedProduct] = useState<any>(null);
  const [quantity, setQuantity] = useState('');
  const [costPerUnit, setCostPerUnit] = useState('');
  const [supplier, setSupplier] = useState('');
  const [showProductPicker, setShowProductPicker] = useState(false);

  useEffect(() => {
    if (items.length === 0) {
      dispatch(fetchInventory());
    }
  }, []);

  const handleReceiveInventory = async () => {
    if (!selectedProduct || !quantity || !costPerUnit) {
      Alert.alert('Error', 'Please fill all required fields');
      return;
    }

    const qty = parseInt(quantity);
    const cost = parseFloat(costPerUnit);

    if (isNaN(qty) || qty <= 0) {
      Alert.alert('Error', 'Please enter a valid quantity');
      return;
    }

    if (isNaN(cost) || cost < 0) {
      Alert.alert('Error', 'Please enter a valid cost');
      return;
    }

    try {
      await dispatch(
        receiveInventory({
          productId: selectedProduct.productId,
          quantity: qty,
          cost,
          supplier: supplier || undefined,
        })
      ).unwrap();

      Alert.alert(
        'Success',
        `Received ${qty} units of ${selectedProduct.productName}`
      );
      setSelectedProduct(null);
      setQuantity('');
      setCostPerUnit('');
      setSupplier('');
      navigation.goBack();
    } catch (error: any) {
      Alert.alert('Error', error || 'Failed to receive inventory');
    }
  };

  const totalCost = quantity && costPerUnit ? (parseInt(quantity) * parseFloat(costPerUnit)).toFixed(2) : '0.00';

  const renderProductItem = ({ item }: { item: any }) => (
    <TouchableOpacity
      style={styles.pickItem}
      onPress={() => {
        setSelectedProduct(item);
        setShowProductPicker(false);
      }}
    >
      <View style={{ flex: 1 }}>
        <Text style={styles.pickItemName}>{item.productName}</Text>
        <Text style={styles.pickItemDetail}>
          Current: {item.currentStock} | Cost: ₱{item.unitCost.toFixed(2)}
        </Text>
      </View>
      {selectedProduct?.productId === item.productId && (
        <MaterialCommunityIcons name="check" size={24} color="#2196F3" />
      )}
    </TouchableOpacity>
  );

  return (
    <View style={styles.container}>
      <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
        {/* Info Banner */}
        <View style={styles.infoBanner}>
          <MaterialCommunityIcons name="information" size={20} color="#1976D2" />
          <Text style={styles.infoText}>
            Record new inventory received from suppliers
          </Text>
        </View>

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

        {/* Current Stock Info */}
        {selectedProduct && (
          <View style={styles.stockCard}>
            <View style={styles.stockRow}>
              <Text style={styles.stockLabel}>Current Stock</Text>
              <Text style={styles.stockValue}>{selectedProduct.currentStock}</Text>
            </View>
            <View style={styles.stockRow}>
              <Text style={styles.stockLabel}>Unit Cost (DB)</Text>
              <Text style={styles.stockValue}>₱{selectedProduct.unitCost.toFixed(2)}</Text>
            </View>
            <View style={styles.stockRow}>
              <Text style={styles.stockLabel}>Selling Price</Text>
              <Text style={styles.stockValue}>₱{selectedProduct.sellingPrice.toFixed(2)}</Text>
            </View>
          </View>
        )}

        {/* Quantity Input */}
        <View style={styles.section}>
          <TextInput
            label="Quantity to Receive"
            placeholder="Enter quantity"
            value={quantity}
            onChangeText={setQuantity}
            keyboardType="number-pad"
          />
        </View>

        {/* Cost Per Unit Input */}
        <View style={styles.section}>
          <TextInput
            label="Cost Per Unit"
            placeholder="Enter cost per unit"
            value={costPerUnit}
            onChangeText={setCostPerUnit}
            keyboardType="decimal-pad"
          />
        </View>

        {/* Supplier Input */}
        <View style={styles.section}>
          <TextInput
            label="Supplier (Optional)"
            placeholder="Supplier name or reference"
            value={supplier}
            onChangeText={setSupplier}
          />
        </View>

        {/* Cost Summary */}
        {quantity && costPerUnit && (
          <View style={styles.summaryCard}>
            <View style={styles.summaryRow}>
              <Text style={styles.summaryLabel}>Quantity:</Text>
              <Text style={styles.summaryValue}>{quantity} units</Text>
            </View>
            <View style={styles.summaryRow}>
              <Text style={styles.summaryLabel}>Cost per Unit:</Text>
              <Text style={styles.summaryValue}>₱{costPerUnit}</Text>
            </View>
            <View style={styles.summaryDivider} />
            <View style={styles.summaryRow}>
              <Text style={styles.totalLabel}>Total Cost:</Text>
              <Text style={styles.totalValue}>₱{totalCost}</Text>
            </View>
            {selectedProduct && (
              <View style={styles.summaryRow}>
                <Text style={styles.summaryLabel}>New Stock Will Be:</Text>
                <Text style={styles.summaryValue}>
                  {selectedProduct.currentStock + parseInt(quantity)}
                </Text>
              </View>
            )}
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
          title={loading ? "Processing..." : "Confirm Receipt"}
          onPress={handleReceiveInventory}
          disabled={!selectedProduct || !quantity || !costPerUnit || loading}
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
            {loading ? (
              <ActivityIndicator size="large" color="#2196F3" />
            ) : (
              <FlatList
                data={items}
                keyExtractor={(item) => item.id}
                renderItem={renderProductItem}
              />
            )}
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
  infoBanner: {
    backgroundColor: '#E3F2FD',
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 10,
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 16,
  },
  infoText: {
    fontSize: 12,
    color: '#1976D2',
    marginLeft: 8,
    flex: 1,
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
    flex: 1,
  },
  placeholderText: {
    fontSize: 14,
    color: '#999',
    flex: 1,
  },
  stockCard: {
    backgroundColor: 'white',
    borderRadius: 8,
    padding: 12,
    marginBottom: 16,
    borderLeftWidth: 4,
    borderLeftColor: '#4CAF50',
  },
  stockRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 6,
  },
  stockLabel: {
    fontSize: 12,
    color: '#666',
  },
  stockValue: {
    fontSize: 14,
    fontWeight: '600',
    color: '#333',
  },
  summaryCard: {
    backgroundColor: 'white',
    borderRadius: 8,
    padding: 14,
    marginBottom: 16,
  },
  summaryRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginVertical: 6,
  },
  summaryLabel: {
    fontSize: 12,
    color: '#666',
  },
  summaryValue: {
    fontSize: 13,
    fontWeight: '600',
    color: '#333',
  },
  summaryDivider: {
    height: 1,
    backgroundColor: '#eee',
    marginVertical: 8,
  },
  totalLabel: {
    fontSize: 13,
    fontWeight: 'bold',
    color: '#333',
  },
  totalValue: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#4CAF50',
  },
  buttonContainer: {
    flexDirection: 'row',
    padding: 16,
    gap: 8,
    backgroundColor: 'white',
    borderTopWidth: 1,
    borderTopColor: '#eee',
  },
  cancelButton: {
    flex: 1,
    backgroundColor: '#999',
  },
  confirmButton: {
    flex: 1,
    backgroundColor: '#4CAF50',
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

export default ReceiveInventoryScreen;
