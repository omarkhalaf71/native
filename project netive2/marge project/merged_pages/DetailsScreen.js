import React, { useContext, useEffect } from "react"
import {
  View,
  Text,
  Image,
  Pressable,
  FlatList,
  ScrollView,
  StyleSheet,
  useWindowDimensions,
} from "react-native"
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withDelay,
  withSpring,
} from "react-native-reanimated"
import axios from "axios"
import { API_BASE } from "./config"
import AsyncStorage from "@react-native-async-storage/async-storage"
import { THEME } from "./theme"
import Icon from "react-native-vector-icons/Feather"
import { CartContext } from "./CartContext"

const COLORS = {
  background: "#F9F9F9",
  card: "#FFFFFF",
  primary: "#2F4B4E",
  secondary: "#6B7280",
  accent: "#DCDEDE",
}

const CartItem = ({ item, updateQuantity, removeItem, index }) => {
  const { width } = useWindowDimensions()
  const imageSize = width * 0.18

  const translateY = useSharedValue(20)
  const opacity = useSharedValue(0)

  useEffect(() => {
    translateY.value = withDelay(
      index * 100,
      withSpring(0, { damping: 12, stiffness: 120 })
    )
    opacity.value = withDelay(index * 100, withSpring(1))
  }, [])

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ translateY: translateY.value }],
    opacity: opacity.value,
  }))

  return (
    <Animated.View
      style={[
        styles.cartItem,
        { backgroundColor: COLORS.card },
        animatedStyle,
      ]}>
      <View style={styles.itemDetails}>
        <Image
          source={{ uri: item.imagePlaceholder }}
          style={{
            width: imageSize,
            height: imageSize,
            borderRadius: 12,
            marginRight: 12,
          }}
        />
        <View style={{ flex: 1 }}>
          <Text
            style={[
              styles.itemName,
              { fontSize: width * 0.04, color: COLORS.primary },
            ]}>
            {item.name}
          </Text>
          <Text
            style={[
              styles.itemPrice,
              { fontSize: width * 0.035, color: COLORS.secondary },
            ]}>
            ${item.price.toFixed(2)}
          </Text>
        </View>
      </View>

      <View style={styles.itemActions}>
        <View
          style={[styles.quantityContainer, { backgroundColor: "#E5E7EB" }]}>
          <Pressable
            onPress={() => updateQuantity(item.id, item.quantity - 1)}
            disabled={item.quantity <= 1}
            style={[
              styles.quantityButton,
              item.quantity <= 1 && { opacity: 0.5 },
            ]}>
            <Icon name="minus" size={16} color={COLORS.primary} />
          </Pressable>
          <Text
            style={[
              styles.quantityText,
              { fontSize: width * 0.035, color: COLORS.primary },
            ]}>
            {item.quantity}
          </Text>
          <Pressable
            onPress={() => updateQuantity(item.id, item.quantity + 1)}
            style={styles.quantityButton}>
            <Icon name="plus" size={16} color={COLORS.primary} />
          </Pressable>
        </View>

        <View style={styles.subtotalContainer}>
          <Text
            style={[
              styles.subtotalText,
              { fontSize: width * 0.035, color: COLORS.primary },
            ]}>
            ${(item.price * item.quantity).toFixed(2)}
          </Text>
          <Pressable
            onPress={() => removeItem(item.id)}
            style={styles.removeButton}>
            <Icon name="trash-2" size={20} color={COLORS.secondary} />
          </Pressable>
        </View>
      </View>
    </Animated.View>
  )
}

const ShoppingCartScreen = () => {
  const { cartItems, updateQuantity, removeItem, cartSummary } =
    useContext(CartContext)

  const SHIPPING_COST = 50.0
  const { width } = useWindowDimensions()
  const summary = cartSummary
  const isEmpty = cartItems.length === 0

  // ⭐⭐⭐ الكود الجديد الكامل تبع الـ Checkout ⭐⭐⭐
  const handleCheckout = async () => {
    if (!cartItems || cartItems.length === 0) return

    try {
      const payload = {
        // orderItems and order details
        orderItems: cartItems.map((i) => ({
          name: i.name,
          qty: i.quantity,
          image: i.imagePlaceholder,
          price: i.price,
          product: i.id,
        })),

        shippingAddress: {
          address: "123 Street",
          city: "YourCity",
          country: "YourCountry",
        },

        shippingPrice: SHIPPING_COST,
        totalPrice: summary.total,
        status: "Pending",
      }

      console.log("Sending Order:", payload)

      // attach auth token if available
      const token = await AsyncStorage.getItem("auth_token")
      const headers = { "Content-Type": "application/json" }
      if (token) headers.Authorization = `Bearer ${token}`

      const res = await axios.post(`${API_BASE}/order`, payload, { headers })

      console.log("Order Response:", res.data)

      // تفريغ السلة بعد الطلب
      cartItems.forEach((it) => removeItem(it.id))
    } catch (err) {
      console.warn("Checkout Error:", err.response?.data || err.message)
    }
  }

  return (
    <ScrollView
      style={[styles.container, { backgroundColor: THEME.colors.lightGray }]}>
      <View style={styles.header}>
        <Icon name="shopping-cart" size={32} color={COLORS.accent} />
        <Text
          style={[
            styles.headerTitle,
            { fontSize: width * 0.06, color: COLORS.primary },
          ]}>
          Your Shopping Cart
        </Text>
        <Text
          style={[
            styles.headerCount,
            { fontSize: width * 0.04, color: COLORS.secondary },
          ]}>
          ({cartItems.length} items)
        </Text>
      </View>

      {isEmpty ? (
        <View style={[styles.emptyCart, { backgroundColor: COLORS.card }]}>
          <Icon name="shopping-cart" size={64} color={COLORS.secondary} />
          <Text
            style={[
              styles.emptyText,
              { fontSize: width * 0.05, color: COLORS.primary },
            ]}>
            Your Cart is Empty
          </Text>
          <Text
            style={[
              styles.emptySubtext,
              { fontSize: width * 0.035, color: COLORS.accent },
            ]}>
            Add some amazing decor products!
          </Text>
        </View>
      ) : (
        <>
          <FlatList
            data={cartItems}
            keyExtractor={(item) => item.id.toString()}
            renderItem={({ item, index }) => (
              <CartItem
                item={item}
                index={index}
                updateQuantity={updateQuantity}
                removeItem={removeItem}
              />
            )}
            style={{ marginBottom: 20 }}
          />

          <View style={[styles.summary, { backgroundColor: COLORS.card }]}>
            <Text
              style={[
                styles.summaryTitle,
                { fontSize: width * 0.05, color: COLORS.primary },
              ]}>
              Order Summary
            </Text>

            <View style={styles.summaryRow}>
              <Text
                style={[
                  styles.summaryLabel,
                  { fontSize: width * 0.04, color: COLORS.secondary },
                ]}>
                Subtotal:
              </Text>
              <Text
                style={[
                  styles.summaryValue,
                  { fontSize: width * 0.04, color: COLORS.primary },
                ]}>
                {summary.subtotal.toFixed(2)}
              </Text>
            </View>

            <View style={styles.summaryRow}>
              <Text
                style={[
                  styles.summaryLabel,
                  { fontSize: width * 0.04, color: COLORS.secondary },
                ]}>
                Shipping:
              </Text>
              <Text
                style={[
                  styles.summaryValue,
                  { fontSize: width * 0.04, color: COLORS.primary },
                ]}>
                {SHIPPING_COST.toFixed(2)}
              </Text>
            </View>

            <View style={styles.summaryRow}>
              <Text
                style={[
                  styles.summaryLabel,
                  { fontSize: width * 0.04, color: COLORS.secondary },
                ]}>
                Tax (15%):
              </Text>
              <Text
                style={[
                  styles.summaryValue,
                  { fontSize: width * 0.04, color: COLORS.primary },
                ]}>
                {summary.tax.toFixed(2)}
              </Text>
            </View>

            <View style={styles.summaryTotal}>
              <Text
                style={[
                  styles.totalText,
                  { fontSize: width * 0.045, color: COLORS.primary },
                ]}>
                Order Total:
              </Text>
              <Text
                style={[
                  styles.totalValue,
                  { fontSize: width * 0.045, color: COLORS.accent },
                ]}>
                {summary.total.toFixed(2)}
              </Text>
            </View>

            <Pressable
              onPress={handleCheckout}
              style={[
                styles.checkoutButton,
                { backgroundColor: COLORS.primary },
              ]}>
              <Text
                style={[
                  styles.checkoutText,
                  { fontSize: width * 0.045, color: COLORS.background },
                ]}>
                Proceed to Checkout
              </Text>
              <Icon name="chevron-right" size={24} color={COLORS.background} />
            </Pressable>
          </View>
        </>
      )}
    </ScrollView>
  )
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 12 },
  header: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 12,
    flexWrap: "wrap",
  },
  headerTitle: { fontWeight: "bold", marginLeft: 6 },
  headerCount: { marginLeft: 6 },
  emptyCart: {
    alignItems: "center",
    justifyContent: "center",
    padding: 24,
    borderRadius: 12,
  },
  emptyText: { fontWeight: "bold", marginTop: 6 },
  emptySubtext: { marginTop: 2, textAlign: "center" },
  cartItem: {
    flexDirection: "column",
    padding: 10,
    borderRadius: 12,
    marginBottom: 10,
    elevation: 2,
  },
  itemDetails: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 6,
  },
  itemName: { fontWeight: "600" },
  itemPrice: { marginTop: 2 },
  itemActions: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  quantityContainer: {
    flexDirection: "row",
    alignItems: "center",
    borderRadius: 999,
    paddingHorizontal: 6,
    paddingVertical: 2,
  },
  quantityButton: { padding: 3 },
  quantityText: { width: 28, textAlign: "center", fontWeight: "600" },
  subtotalContainer: {
    flexDirection: "row",
    alignItems: "center",
    marginLeft: 8,
  },
  subtotalText: { fontWeight: "bold", marginRight: 6 },
  removeButton: { padding: 3 },
  summary: { padding: 12, borderRadius: 12, marginTop: 8 },
  summaryTitle: { fontWeight: "bold", marginBottom: 8 },
  summaryRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: 6,
  },
  summaryLabel: {},
  summaryValue: { fontWeight: "600" },
  summaryTotal: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginTop: 8,
    borderTopWidth: 1,
    borderTopColor: "#D1D5DB",
    paddingTop: 6,
  },
  totalText: { fontWeight: "bold" },
  totalValue: { fontWeight: "bold" },
  checkoutButton: {
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
    marginTop: 12,
    paddingVertical: 12,
    borderRadius: 40,
  },
  checkoutText: { fontWeight: "bold", marginRight: 6 },
})

export default ShoppingCartScreen
