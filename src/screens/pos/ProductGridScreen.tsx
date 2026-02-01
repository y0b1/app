import React, { useEffect, useState } from 'react';
import {
  View,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  Alert,
  TextInput,
  ActivityIndicator,
} from 'react-native';
import { Text, Card } from 'react-native-paper';
import { useDispatch, useSelector } from 'react-redux';
import { RootState, AppDispatch } from '../../store/store';
import { fetchProducts, searchProducts } from '../../store/slices/productsSlice';
import { addToCart } from '../../store/slices/cartSlice';
import { Button } from '../../components/common/Button';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { NativeStackScreenProps } from '@react-navigation/native-stack';

type RootStackParamList = {
  ProductGrid: undefined;
};

type Props = NativeStackScreenProps<RootStackParamList, 'ProductGrid'>;

const ProductGridScreen = ({ navigation }: Props) => {
  const dispatch = useDispatch<AppDispatch>();
  const [searchQuery, setSearchQuery] = useState('');
  const [quantityInput, setQuantityInput] = useState<Record<string, string>>({});

  const { items: products, loading } = useSelector((state: RootState) => state.products);

  useEffect(() => {
    loadProducts();
  }, []);

  useEffect(() => {
    if (searchQuery.trim()) {
      dispatch(searchProducts(searchQuery));
    } else {
      dispatch(fetchProducts());
    }
  }, [searchQuery]);

  const loadProducts = async () => {
    try {
      await dispatch(fetchProducts()).unwrap();
    } catch (error) {
      Alert.alert('Error', 'Failed to load products');
    }
  };

  const handleAddToCart = (product: any) => {
    const quantity = parseInt(quantityInput[product.id] || '1');

    if (quantity <= 0) {
      Alert.alert('Invalid Quantity', 'Please enter a valid quantity');
      return;
    }

    if (product.inventory.quantity < quantity) {
      Alert.alert(
        'Out of Stock',
        `Only ${product.inventory.quantity} available`
      );
      return;
    }

    dispatch(
      addToCart({
        productId: product.id,
        name: product.name,
        price: product.price,
        quantity,
        image: product.image,
      })
    );

    setQuantityInput({ ...quantityInput, [product.id]: '' });
    Alert.alert('Added to Cart', `${quantity}x ${product.name} added`);
  };

  const renderProductCard = ({ item }: { item: any }) => {
    const inStock = item.inventory.quantity > 0;
    const currentQty = quantityInput[item.id] || '';

    return (
      <Card style={styles.productCard}>
        {item.image && (
          <Card.Cover
            source={{ uri: item.image }}
            style={styles.productImage}
          />
        )}

        <Card.Content>
          <Text style={styles.productName} numberOfLines={1}>
            {item.name}
          </Text>

          {item.description && (
            <Text style={styles.productDescription} numberOfLines={2}>
              {item.description}
            </Text>
          )}

          <View style={styles.priceRow}>
            <Text style={styles.price}>₱{item.price.toFixed(2)}</Text>
            <View
              style={[
                styles.stockBadge,
                { backgroundColor: inStock ? '#4CAF50' : '#FF5252' },
              ]}
            >
              <Text style={styles.stockText}>
                {inStock ? `${item.inventory.quantity} in` : 'Out of'}
              </Text>
            </View>
          </View>

          <View style={styles.inputRow}>
            <TextInput
              style={styles.quantityInput}
              placeholder="Qty"
              placeholderTextColor="#999"
              keyboardType="number-pad"
              value={currentQty}
              onChangeText={(text) =>
                setQuantityInput({ ...quantityInput, [item.id]: text })
              }
              maxLength={3}
            />
            <Button
              label="Add"
              onPress={() => handleAddToCart(item)}
              variant="primary"
              style={styles.addButton}
            />
          </View>
        </Card.Content>
      </Card>
    );
  };

  return (
    <View style={styles.container}>
      {/* Search Bar */}
      <View style={styles.searchContainer}>
        <MaterialCommunityIcons name="magnify" size={24} color="#666" />
        <TextInput
          style={styles.searchInput}
          placeholder="Search products..."
          placeholderTextColor="#999"
          value={searchQuery}
          onChangeText={setSearchQuery}
        />
        {searchQuery !== '' && (
          <TouchableOpacity onPress={() => setSearchQuery('')}>
            <MaterialCommunityIcons name="close" size={20} color="#666" />
          </TouchableOpacity>
        )}
      </View>

      {/* Product List */}
      {loading ? (
        <View style={styles.centered}>
          <ActivityIndicator size="large" color="#2196F3" />
        </View>
      ) : products.length === 0 ? (
        <View style={styles.centered}>
          <MaterialCommunityIcons name="package-off" size={48} color="#ccc" />
          <Text style={styles.emptyText}>No products found</Text>
        </View>
      ) : (
        <FlatList
          data={products}
          renderItem={renderProductCard}
          keyExtractor={(item) => item.id}
          numColumns={2}
          columnWrapperStyle={styles.row}
          contentContainerStyle={styles.listContent}
          showsVerticalScrollIndicator={false}
        />
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  searchContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'white',
    margin: 12,
    paddingHorizontal: 12,
    borderRadius: 8,
    elevation: 2,
  },
  searchInput: {
    flex: 1,
    paddingVertical: 12,
    paddingHorizontal: 12,
    fontSize: 16,
    color: '#333',
  },
  listContent: {
    paddingHorizontal: 8,
    paddingBottom: 20,
  },
  row: {
    justifyContent: 'space-between',
    marginBottom: 12,
    paddingHorizontal: 4,
  },
  productCard: {
    flex: 1,
    marginHorizontal: 4,
    backgroundColor: 'white',
    borderRadius: 8,
  },
  productImage: {
    height: 120,
    backgroundColor: '#e0e0e0',
  },
  productName: {
    fontSize: 14,
    fontWeight: 'bold',
    marginTop: 8,
    color: '#333',
  },
  productDescription: {
    fontSize: 12,
    color: '#666',
    marginVertical: 4,
  },
  priceRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginVertical: 8,
  },
  price: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#2196F3',
  },
  stockBadge: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 4,
  },
  stockText: {
    color: 'white',
    fontSize: 10,
    fontWeight: 'bold',
  },
  inputRow: {
    flexDirection: 'row',
    gap: 8,
    marginTop: 8,
  },
  quantityInput: {
    flex: 0.4,
    borderWidth: 1,
    borderColor: '#ddd',
    borderRadius: 4,
    paddingHorizontal: 8,
    paddingVertical: 6,
    fontSize: 14,
    color: '#333',
  },
  addButton: {
    flex: 0.6,
  },
  centered: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  emptyText: {
    fontSize: 16,
    color: '#999',
    marginTop: 12,
  },
});

export default ProductGridScreen;
