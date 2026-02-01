import React, { useEffect, useState } from 'react';
import {
  View,
  StyleSheet,
  ScrollView,
  ActivityIndicator,
  Alert,
  Share,
} from 'react-native';
import { Text, Card, Divider } from 'react-native-paper';
import { api } from '../../services/api';
import { Button } from '../../components/common/Button';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { NativeStackScreenProps } from '@react-navigation/native-stack';

type RootStackParamList = {
  Receipt: { transactionId: string };
  POS: undefined;
};

type Props = NativeStackScreenProps<RootStackParamList, 'Receipt'>;

interface TransactionData {
  id: string;
  totalAmount: number;
  discount: number;
  paymentMethod: string;
  status: string;
  createdAt: string;
  items: Array<{
    id: string;
    productId: string;
    quantity: number;
    price: number;
    product: {
      name: string;
      sku: string;
    };
  }>;
}

const ReceiptScreen = ({ route, navigation }: Props) => {
  const { transactionId } = route.params;
  const [transaction, setTransaction] = useState<TransactionData | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadTransaction();
  }, []);

  const loadTransaction = async () => {
    try {
      setLoading(true);
      const response = await api.get(`/transactions/${transactionId}`);
      setTransaction(response.data);
    } catch (error) {
      Alert.alert('Error', 'Failed to load receipt');
      navigation.goBack();
    } finally {
      setLoading(false);
    }
  };

  const handlePrintReceipt = async () => {
    try {
      // In a real app, this would trigger the native print dialog
      Alert.alert('Print', 'Receipt sent to printer');
    } catch (error) {
      Alert.alert('Error', 'Failed to print receipt');
    }
  };

  const handleShareReceipt = async () => {
    if (!transaction) return;

    const receiptText = formatReceiptText();

    try {
      await Share.share({
        message: receiptText,
        title: 'Receipt',
      });
    } catch (error) {
      Alert.alert('Error', 'Failed to share receipt');
    }
  };

  const formatReceiptText = () => {
    if (!transaction) return '';

    let text = '═══════════════════════════════\n';
    text += '           RECEIPT\n';
    text += '═══════════════════════════════\n\n';
    text += `Transaction ID: ${transaction.id}\n`;
    text += `Date: ${new Date(transaction.createdAt).toLocaleString()}\n`;
    text += `Status: ${transaction.status}\n\n`;

    text += '───────────────────────────────\n';
    text += 'ITEMS\n';
    text += '───────────────────────────────\n';

    transaction.items.forEach((item) => {
      text += `${item.product.name}\n`;
      text += `  ${item.quantity} x ₱${item.price.toFixed(2)} = ₱${(item.quantity * item.price).toFixed(2)}\n`;
    });

    text += '\n───────────────────────────────\n';
    text += `Subtotal: ₱${transaction.totalAmount.toFixed(2)}\n`;

    if (transaction.discount > 0) {
      text += `Discount: -₱${transaction.discount.toFixed(2)}\n`;
    }

    const taxable = transaction.totalAmount - transaction.discount;
    const tax = taxable * 0.12;
    const total = taxable + tax;

    text += `Tax (12%): ₱${tax.toFixed(2)}\n`;
    text += `═══════════════════════════════\n`;
    text += `TOTAL: ₱${total.toFixed(2)}\n`;
    text += `═══════════════════════════════\n`;
    text += `Payment Method: ${transaction.paymentMethod}\n\n`;
    text += 'Thank you for your purchase!\n';

    return text;
  };

  const handleNewTransaction = () => {
    navigation.replace('POS');
  };

  if (loading) {
    return (
      <View style={styles.container}>
        <View style={styles.centered}>
          <ActivityIndicator size="large" color="#2196F3" />
        </View>
      </View>
    );
  }

  if (!transaction) {
    return (
      <View style={styles.container}>
        <View style={styles.centered}>
          <Text style={styles.errorText}>Receipt not found</Text>
        </View>
      </View>
    );
  }

  const subtotal = transaction.totalAmount;
  const discount = transaction.discount;
  const taxable = subtotal - discount;
  const tax = taxable * 0.12;
  const total = taxable + tax;

  return (
    <View style={styles.container}>
      {/* Success Banner */}
      <View style={styles.successBanner}>
        <MaterialCommunityIcons name="check-circle" size={48} color="#4CAF50" />
        <Text style={styles.successText}>Payment Successful</Text>
        <Text style={styles.successSubtext}>Transaction completed</Text>
      </View>

      {/* Receipt Content */}
      <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
        {/* Receipt Card */}
        <Card style={styles.receiptCard}>
          {/* Header */}
          <View style={styles.receiptHeader}>
            <Text style={styles.receiptTitle}>RECEIPT</Text>
            <View style={styles.transactionMeta}>
              <View style={styles.metaItem}>
                <Text style={styles.metaLabel}>ID</Text>
                <Text style={styles.metaValue} selectable>
                  {transaction.id.substring(0, 8)}...
                </Text>
              </View>
              <View style={styles.metaItem}>
                <Text style={styles.metaLabel}>Date</Text>
                <Text style={styles.metaValue}>
                  {new Date(transaction.createdAt).toLocaleDateString()}
                </Text>
              </View>
              <View style={styles.metaItem}>
                <Text style={styles.metaLabel}>Time</Text>
                <Text style={styles.metaValue}>
                  {new Date(transaction.createdAt).toLocaleTimeString()}
                </Text>
              </View>
            </View>
          </View>

          <Divider style={styles.divider} />

          {/* Items */}
          <View style={styles.itemsSection}>
            <Text style={styles.itemsTitle}>Items</Text>
            {transaction.items.map((item) => (
              <View key={item.id} style={styles.itemRow}>
                <View style={styles.itemDetails}>
                  <Text style={styles.itemName}>{item.product.name}</Text>
                  <Text style={styles.itemSku}>SKU: {item.product.sku}</Text>
                </View>
                <View style={styles.itemPricing}>
                  <Text style={styles.itemQty}>
                    {item.quantity} x ₱{item.price.toFixed(2)}
                  </Text>
                  <Text style={styles.itemTotal}>
                    ₱{(item.quantity * item.price).toFixed(2)}
                  </Text>
                </View>
              </View>
            ))}
          </View>

          <Divider style={styles.divider} />

          {/* Summary */}
          <View style={styles.summarySection}>
            <View style={styles.summaryRow}>
              <Text style={styles.summaryLabel}>Subtotal</Text>
              <Text style={styles.summaryValue}>₱{subtotal.toFixed(2)}</Text>
            </View>

            {discount > 0 && (
              <View style={styles.summaryRow}>
                <Text style={styles.summaryLabel}>Discount</Text>
                <Text style={[styles.summaryValue, styles.discountText]}>
                  -₱{discount.toFixed(2)}
                </Text>
              </View>
            )}

            <View style={styles.summaryRow}>
              <Text style={styles.summaryLabel}>Tax (12%)</Text>
              <Text style={styles.summaryValue}>₱{tax.toFixed(2)}</Text>
            </View>

            <View style={styles.totalRow}>
              <Text style={styles.totalLabel}>TOTAL</Text>
              <Text style={styles.totalValue}>₱{total.toFixed(2)}</Text>
            </View>
          </View>

          <Divider style={styles.divider} />

          {/* Payment Info */}
          <View style={styles.paymentInfo}>
            <View style={styles.paymentRow}>
              <MaterialCommunityIcons name="payment" size={20} color="#2196F3" />
              <Text style={styles.paymentLabel}>Payment Method</Text>
              <Text style={styles.paymentValue}>{transaction.paymentMethod}</Text>
            </View>
            <View style={styles.paymentRow}>
              <MaterialCommunityIcons name="check-circle" size={20} color="#4CAF50" />
              <Text style={styles.paymentLabel}>Status</Text>
              <Text style={[styles.paymentValue, styles.statusSuccess]}>
                {transaction.status}
              </Text>
            </View>
          </View>

          {/* Footer */}
          <View style={styles.footer}>
            <Text style={styles.thankYouText}>Thank you for your purchase!</Text>
            <Text style={styles.footerNote}>
              Please keep this receipt for your records
            </Text>
          </View>
        </Card>
      </ScrollView>

      {/* Action Buttons */}
      <View style={styles.actionButtons}>
        <Button
          label="Print"
          onPress={handlePrintReceipt}
          variant="secondary"
        />
        <Button
          label="Share"
          onPress={handleShareReceipt}
          variant="secondary"
        />
        <Button
          label="New Sale"
          onPress={handleNewTransaction}
          variant="primary"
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
  centered: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  errorText: {
    fontSize: 16,
    color: '#FF5252',
  },
  successBanner: {
    backgroundColor: '#4CAF50',
    paddingVertical: 20,
    alignItems: 'center',
    gap: 8,
  },
  successText: {
    fontSize: 18,
    fontWeight: 'bold',
    color: 'white',
  },
  successSubtext: {
    fontSize: 14,
    color: 'rgba(255, 255, 255, 0.8)',
  },
  content: {
    flex: 1,
    padding: 16,
  },
  receiptCard: {
    backgroundColor: 'white',
    borderRadius: 8,
    overflow: 'hidden',
  },
  receiptHeader: {
    padding: 16,
    alignItems: 'center',
  },
  receiptTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 12,
    letterSpacing: 2,
  },
  transactionMeta: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    width: '100%',
    gap: 8,
  },
  metaItem: {
    flex: 1,
    alignItems: 'center',
  },
  metaLabel: {
    fontSize: 11,
    color: '#999',
    marginBottom: 4,
    textTransform: 'uppercase',
  },
  metaValue: {
    fontSize: 12,
    fontWeight: 'bold',
    color: '#333',
  },
  divider: {
    marginHorizontal: 16,
  },
  itemsSection: {
    padding: 16,
  },
  itemsTitle: {
    fontSize: 14,
    fontWeight: 'bold',
    marginBottom: 12,
    color: '#333',
  },
  itemRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 12,
    paddingBottom: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#f0f0f0',
  },
  itemDetails: {
    flex: 1,
  },
  itemName: {
    fontSize: 13,
    fontWeight: '600',
    color: '#333',
    marginBottom: 4,
  },
  itemSku: {
    fontSize: 11,
    color: '#999',
  },
  itemPricing: {
    alignItems: 'flex-end',
  },
  itemQty: {
    fontSize: 12,
    color: '#666',
    marginBottom: 4,
  },
  itemTotal: {
    fontSize: 13,
    fontWeight: 'bold',
    color: '#2196F3',
  },
  summarySection: {
    padding: 16,
  },
  summaryRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 8,
  },
  summaryLabel: {
    fontSize: 13,
    color: '#666',
  },
  summaryValue: {
    fontSize: 13,
    fontWeight: '600',
    color: '#333',
  },
  discountText: {
    color: '#4CAF50',
  },
  totalRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 8,
  },
  totalLabel: {
    fontSize: 14,
    fontWeight: 'bold',
    color: '#333',
  },
  totalValue: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#2196F3',
  },
  paymentInfo: {
    padding: 16,
    backgroundColor: '#f9f9f9',
  },
  paymentRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
    gap: 12,
  },
  paymentLabel: {
    fontSize: 13,
    color: '#666',
    flex: 1,
  },
  paymentValue: {
    fontSize: 13,
    fontWeight: '600',
    color: '#333',
  },
  statusSuccess: {
    color: '#4CAF50',
  },
  footer: {
    padding: 16,
    alignItems: 'center',
    gap: 4,
  },
  thankYouText: {
    fontSize: 14,
    fontWeight: 'bold',
    color: '#2196F3',
  },
  footerNote: {
    fontSize: 12,
    color: '#999',
  },
  actionButtons: {
    flexDirection: 'row',
    gap: 12,
    padding: 16,
    backgroundColor: 'white',
    borderTopWidth: 1,
    borderTopColor: '#eee',
  },
});

export default ReceiptScreen;
