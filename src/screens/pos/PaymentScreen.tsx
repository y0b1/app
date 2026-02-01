import React, { useState } from 'react';
import {
  View,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Alert,
  ActivityIndicator,
  TextInput,
} from 'react-native';
import { Text, Card } from 'react-native-paper';
import { useDispatch, useSelector } from 'react-redux';
import { RootState, AppDispatch } from '../../store/store';
import { clearCart } from '../../store/slices/cartSlice';
import { api } from '../../services/api';
import { Button } from '../../components/common/Button';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { NativeStackScreenProps } from '@react-navigation/native-stack';

type RootStackParamList = {
  Payment: undefined;
  Receipt: { transactionId: string };
};

type Props = NativeStackScreenProps<RootStackParamList, 'Payment'>;

const PaymentScreen = ({ navigation }: Props) => {
  const dispatch = useDispatch<AppDispatch>();
  const [paymentMethod, setPaymentMethod] = useState<'CASH' | 'CARD' | 'DIGITAL' | null>(null);
  const [discountAmount, setDiscountAmount] = useState('0');
  const [loading, setLoading] = useState(false);

  const { items: cartItems, totalAmount } = useSelector(
    (state: RootState) => state.cart
  );
  const userId = useSelector((state: RootState) => state.auth.user?.id);

  const subtotal = totalAmount;
  const discount = parseFloat(discountAmount) || 0;
  const tax = (subtotal - discount) * 0.12;
  const total = subtotal - discount + tax;

  const handlePayment = async () => {
    if (!paymentMethod) {
      Alert.alert('Payment Method Required', 'Please select a payment method');
      return;
    }

    if (total <= 0) {
      Alert.alert('Invalid Amount', 'Total amount must be greater than 0');
      return;
    }

    setLoading(true);
    try {
      const transactionData = {
        items: cartItems.map((item) => ({
          productId: item.productId,
          quantity: item.quantity,
          price: item.price,
        })),
        paymentMethod,
        totalAmount: subtotal,
        discount,
      };

      const response = await api.post('/transactions', transactionData);
      const transactionId = response.data.id;

      // Clear cart
      dispatch(clearCart());

      // Navigate to receipt
      navigation.replace('Receipt', { transactionId });
    } catch (error) {
      Alert.alert('Transaction Failed', (error as Error).message);
    } finally {
      setLoading(false);
    }
  };

  const handleCancel = () => {
    Alert.alert('Cancel Transaction', 'Are you sure you want to cancel?', [
      { text: 'Keep Shopping', onPress: () => {} },
      {
        text: 'Cancel Transaction',
        onPress: () => navigation.goBack(),
        style: 'destructive',
      },
    ]);
  };

  const PaymentMethodCard = ({
    method,
    label,
    icon,
  }: {
    method: 'CASH' | 'CARD' | 'DIGITAL';
    label: string;
    icon: string;
  }) => (
    <TouchableOpacity
      style={[
        styles.methodCard,
        paymentMethod === method && styles.methodCardSelected,
      ]}
      onPress={() => setPaymentMethod(method)}
    >
      <View style={styles.methodContent}>
        <MaterialCommunityIcons
          name={icon}
          size={32}
          color={paymentMethod === method ? '#2196F3' : '#ccc'}
        />
        <Text
          style={[
            styles.methodLabel,
            paymentMethod === method && styles.methodLabelSelected,
          ]}
        >
          {label}
        </Text>
      </View>
      {paymentMethod === method && (
        <MaterialCommunityIcons name="check-circle" size={24} color="#2196F3" />
      )}
    </TouchableOpacity>
  );

  return (
    <View style={styles.container}>
      <ScrollView
        style={styles.content}
        showsVerticalScrollIndicator={false}
      >
        {/* Payment Method Section */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Select Payment Method</Text>
          <View style={styles.methodsGrid}>
            <PaymentMethodCard method="CASH" label="Cash" icon="cash" />
            <PaymentMethodCard method="CARD" label="Card" icon="credit-card" />
            <PaymentMethodCard method="DIGITAL" label="Digital" icon="mobile-pay" />
          </View>
        </View>

        {/* Discount Section */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Discount (Optional)</Text>
          <Card style={styles.discountCard}>
            <Card.Content>
              <View style={styles.discountInputRow}>
                <Text style={styles.currencySymbol}>₱</Text>
                <TextInput
                  style={styles.discountInput}
                  placeholder="0.00"
                  placeholderTextColor="#999"
                  keyboardType="decimal-pad"
                  value={discountAmount}
                  onChangeText={setDiscountAmount}
                />
              </View>
            </Card.Content>
          </Card>
        </View>

        {/* Order Summary */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Order Summary</Text>
          <Card style={styles.summaryCard}>
            <Card.Content>
              <View style={styles.summaryRow}>
                <Text style={styles.label}>Items:</Text>
                <Text style={styles.value}>
                  {cartItems.reduce((sum, item) => sum + item.quantity, 0)}
                </Text>
              </View>

              <View style={styles.summaryRow}>
                <Text style={styles.label}>Subtotal:</Text>
                <Text style={styles.value}>₱{subtotal.toFixed(2)}</Text>
              </View>

              {discount > 0 && (
                <View style={styles.summaryRow}>
                  <Text style={styles.label}>Discount:</Text>
                  <Text style={[styles.value, styles.discountValue]}>
                    -₱{discount.toFixed(2)}
                  </Text>
                </View>
              )}

              <View style={styles.summaryRow}>
                <Text style={styles.label}>Tax (12%):</Text>
                <Text style={styles.value}>₱{tax.toFixed(2)}</Text>
              </View>

              <View style={styles.divider} />

              <View style={styles.summaryRow}>
                <Text style={styles.totalLabel}>Total:</Text>
                <Text style={styles.totalValue}>₱{total.toFixed(2)}</Text>
              </View>
            </Card.Content>
          </Card>
        </View>

        {/* Items List */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Items ({cartItems.length})</Text>
          {cartItems.map((item) => (
            <View key={item.id} style={styles.itemRow}>
              <View style={styles.itemInfo}>
                <Text style={styles.itemName} numberOfLines={1}>
                  {item.name}
                </Text>
                <Text style={styles.itemQty}>
                  {item.quantity} x ₱{item.price.toFixed(2)}
                </Text>
              </View>
              <Text style={styles.itemTotal}>
                ₱{(item.quantity * item.price).toFixed(2)}
              </Text>
            </View>
          ))}
        </View>
      </ScrollView>

      {/* Action Buttons */}
      <View style={styles.footer}>
        <Button
          label="Cancel"
          onPress={handleCancel}
          variant="secondary"
        />
        <Button
          label={loading ? 'Processing...' : 'Complete Payment'}
          onPress={handlePayment}
          variant="primary"
          disabled={loading || !paymentMethod}
        />
      </View>

      {loading && (
        <View style={styles.loadingOverlay}>
          <ActivityIndicator size="large" color="#2196F3" />
          <Text style={styles.loadingText}>Processing payment...</Text>
        </View>
      )}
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
    marginBottom: 24,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    marginBottom: 12,
    color: '#333',
  },
  methodsGrid: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: 12,
  },
  methodCard: {
    flex: 1,
    backgroundColor: 'white',
    borderRadius: 8,
    padding: 16,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 2,
    borderColor: 'transparent',
    elevation: 2,
  },
  methodCardSelected: {
    borderColor: '#2196F3',
    backgroundColor: '#F0F7FF',
  },
  methodContent: {
    alignItems: 'center',
    gap: 8,
  },
  methodLabel: {
    fontSize: 14,
    fontWeight: '600',
    color: '#999',
    marginTop: 8,
  },
  methodLabelSelected: {
    color: '#2196F3',
  },
  discountCard: {
    backgroundColor: 'white',
    borderRadius: 8,
  },
  discountInputRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  currencySymbol: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333',
  },
  discountInput: {
    flex: 1,
    borderWidth: 1,
    borderColor: '#ddd',
    borderRadius: 4,
    paddingHorizontal: 12,
    paddingVertical: 10,
    fontSize: 16,
    color: '#333',
  },
  summaryCard: {
    backgroundColor: 'white',
    borderRadius: 8,
  },
  summaryRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 12,
  },
  label: {
    fontSize: 14,
    color: '#666',
  },
  value: {
    fontSize: 14,
    fontWeight: '600',
    color: '#333',
  },
  discountValue: {
    color: '#4CAF50',
  },
  divider: {
    height: 1,
    backgroundColor: '#eee',
    marginVertical: 12,
  },
  totalLabel: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#333',
  },
  totalValue: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#2196F3',
  },
  itemRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 8,
    borderBottomWidth: 1,
    borderBottomColor: '#eee',
  },
  itemInfo: {
    flex: 1,
  },
  itemName: {
    fontSize: 13,
    fontWeight: '600',
    color: '#333',
    marginBottom: 4,
  },
  itemQty: {
    fontSize: 12,
    color: '#666',
  },
  itemTotal: {
    fontSize: 13,
    fontWeight: 'bold',
    color: '#2196F3',
    minWidth: 80,
    textAlign: 'right',
  },
  footer: {
    flexDirection: 'row',
    gap: 12,
    padding: 16,
    backgroundColor: 'white',
    borderTopWidth: 1,
    borderTopColor: '#eee',
  },
  loadingOverlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(0, 0, 0, 0.6)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  loadingText: {
    color: 'white',
    marginTop: 12,
    fontSize: 14,
  },
});

export default PaymentScreen;
