import React from 'react';
import {
  View,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  Alert,
  TextInput,
} from 'react-native';
import { Text, Card, Divider } from 'react-native-paper';
import { useDispatch, useSelector } from 'react-redux';
import { RootState, AppDispatch } from '../../store/store';
import {
  removeFromCart,
  updateItemQuantity,
  clearCart,
} from '../../store/slices/cartSlice';
import { Button } from '../../components/common/Button';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { NativeStackScreenProps } from '@react-navigation/native-stack';

type RootStackParamList = {
  Cart: undefined;
  Payment: undefined;
};

type Props = NativeStackScreenProps<RootStackParamList, 'Cart'>;

const CartScreen = ({ navigation }: Props) => {
  const dispatch = useDispatch<AppDispatch>();
  const { items: cartItems, totalAmount } = useSelector(
    (state: RootState) => state.cart
  );

  const handleRemoveItem = (itemId: string) => {
    dispatch(removeFromCart(itemId));
  };

  const handleUpdateQuantity = (itemId: string, newQuantity: string) => {
    const quantity = parseInt(newQuantity) || 0;
    if (quantity > 0) {
      dispatch(updateItemQuantity({ itemId, quantity }));
    }
  };

  const handleClearCart = () => {
    Alert.alert('Clear Cart', 'Are you sure you want to clear the cart?', [
      { text: 'Cancel', onPress: () => {} },
      {
        text: 'Clear',
        onPress: () => {
          dispatch(clearCart());
        },
      },
    ]);
  };

  const handleProceedToPayment = () => {
    navigation.navigate('Payment');
  };

  const renderCartItem = ({ item }: { item: any }) => {
    const itemTotal = item.price * item.quantity;

    return (
      <Card style={styles.cartItemCard}>
        <Card.Content>
          <View style={styles.itemHeader}>
            <Text style={styles.itemName} numberOfLines={1}>
              {item.name}
            </Text>
            <TouchableOpacity onPress={() => handleRemoveItem(item.id)}>
              <MaterialCommunityIcons
                name="delete-outline"
                size={20}
                color="#FF5252"
              />
            </TouchableOpacity>
          </View>

          <Text style={styles.itemSku}>₱{item.price.toFixed(2)} per unit</Text>

          <View style={styles.quantityRow}>
            <TouchableOpacity
              style={styles.quantityButton}
              onPress={() =>
                handleUpdateQuantity(item.id, String(Math.max(1, item.quantity - 1)))
              }
            >
              <MaterialCommunityIcons name="minus" size={18} color="#2196F3" />
            </TouchableOpacity>

            <TextInput
              style={styles.quantityInputField}
              value={String(item.quantity)}
              onChangeText={(text) => handleUpdateQuantity(item.id, text)}
              keyboardType="number-pad"
              maxLength={3}
            />

            <TouchableOpacity
              style={styles.quantityButton}
              onPress={() =>
                handleUpdateQuantity(item.id, String(item.quantity + 1))
              }
            >
              <MaterialCommunityIcons name="plus" size={18} color="#2196F3" />
            </TouchableOpacity>
          </View>

          <View style={styles.itemFooter}>
            <Text style={styles.itemTotal}>
              ₱{itemTotal.toFixed(2)}
            </Text>
          </View>
        </Card.Content>
      </Card>
    );
  };

  const subtotal = totalAmount;
  const tax = subtotal * 0.12; // 12% VAT
  const total = subtotal + tax;

  return (
    <View style={styles.container}>
      {cartItems.length === 0 ? (
        <View style={styles.emptyContainer}>
          <MaterialCommunityIcons name="cart-off" size={64} color="#ccc" />
          <Text style={styles.emptyText}>Your cart is empty</Text>
          <Text style={styles.emptySubtext}>Add items to get started</Text>
        </View>
      ) : (
        <>
          {/* Cart Items */}
          <FlatList
            data={cartItems}
            renderItem={renderCartItem}
            keyExtractor={(item) => item.id}
            contentContainerStyle={styles.listContent}
            showsVerticalScrollIndicator={false}
          />

          {/* Summary */}
          <View style={styles.summary}>
            <View style={styles.summaryRow}>
              <Text style={styles.summaryLabel}>Subtotal</Text>
              <Text style={styles.summaryValue}>₱{subtotal.toFixed(2)}</Text>
            </View>

            <View style={styles.summaryRow}>
              <Text style={styles.summaryLabel}>VAT (12%)</Text>
              <Text style={styles.summaryValue}>₱{tax.toFixed(2)}</Text>
            </View>

            <Divider style={styles.divider} />

            <View style={styles.totalRow}>
              <Text style={styles.totalLabel}>Total</Text>
              <Text style={styles.totalValue}>₱{total.toFixed(2)}</Text>
            </View>

            {/* Action Buttons */}
            <View style={styles.actionButtons}>
              <Button
                label="Continue Shopping"
                onPress={() => navigation.goBack()}
                variant="secondary"
              />
              <Button
                label="Checkout"
                onPress={handleProceedToPayment}
                variant="primary"
              />
            </View>

            <TouchableOpacity
              style={styles.clearButton}
              onPress={handleClearCart}
            >
              <MaterialCommunityIcons name="trash-can-outline" size={18} color="#FF5252" />
              <Text style={styles.clearButtonText}>Clear Cart</Text>
            </TouchableOpacity>
          </View>
        </>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  emptyText: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333',
    marginTop: 16,
  },
  emptySubtext: {
    fontSize: 14,
    color: '#999',
    marginTop: 8,
  },
  listContent: {
    paddingHorizontal: 12,
    paddingVertical: 12,
  },
  cartItemCard: {
    marginBottom: 12,
    backgroundColor: 'white',
    borderRadius: 8,
  },
  itemHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  itemName: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#333',
    flex: 1,
  },
  itemSku: {
    fontSize: 12,
    color: '#2196F3',
    marginBottom: 12,
  },
  quantityRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
    gap: 8,
  },
  quantityButton: {
    width: 36,
    height: 36,
    borderRadius: 18,
    borderWidth: 1,
    borderColor: '#2196F3',
    justifyContent: 'center',
    alignItems: 'center',
  },
  quantityInputField: {
    flex: 1,
    borderWidth: 1,
    borderColor: '#ddd',
    borderRadius: 4,
    paddingHorizontal: 8,
    paddingVertical: 6,
    fontSize: 14,
    textAlign: 'center',
    color: '#333',
  },
  itemFooter: {
    alignItems: 'flex-end',
  },
  itemTotal: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#2196F3',
  },
  summary: {
    backgroundColor: 'white',
    paddingHorizontal: 16,
    paddingVertical: 16,
    borderTopLeftRadius: 16,
    borderTopRightRadius: 16,
    elevation: 4,
  },
  summaryRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 12,
  },
  summaryLabel: {
    fontSize: 14,
    color: '#666',
  },
  summaryValue: {
    fontSize: 14,
    fontWeight: '600',
    color: '#333',
  },
  divider: {
    marginVertical: 12,
  },
  totalRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 16,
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
  actionButtons: {
    gap: 12,
    marginBottom: 12,
  },
  clearButton: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: 10,
    borderTopWidth: 1,
    borderTopColor: '#eee',
    gap: 8,
  },
  clearButtonText: {
    color: '#FF5252',
    fontSize: 14,
    fontWeight: '600',
  },
});

export default CartScreen;
