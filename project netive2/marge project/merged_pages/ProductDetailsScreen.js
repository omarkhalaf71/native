import React, { useState, useEffect, useContext } from "react"
import {
  View,
  Text,
  Image,
  TouchableOpacity,
  StyleSheet,
  ActivityIndicator,
  ScrollView,
  Alert,
} from "react-native"
import { useRoute } from "@react-navigation/native"
import { API_BASE } from "./config"
import { CartContext } from "./CartContext"
import { THEME } from "./theme"

const PRIMARY_COLOR = "#2f4b4e"
const SECONDARY_COLOR = "#A5B3B4"
const WHITE = "#FFFFFF"

const ErrorMessages = {
  NO_ID: "Product ID not found.",
  FETCH_FAILED: "Error fetching data. Check server connection.",
  NOT_FOUND: "Product details not found.",
}

const ProductDetailsScreen = () => {
  const route = useRoute()
  const { id } = route.params || {}

  const [product, setProduct] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [quantity, setQuantity] = useState(1)

  useEffect(() => {
    const fetchProduct = async () => {
      if (!id) {
        setError(ErrorMessages.NO_ID)
        setLoading(false)
        return
      }

      try {
        const response = await fetch(`${API_BASE}/product/${id}`)

        if (!response.ok) {
          const errorText = await response.text()
          throw new Error(
            `Failed to fetch product: ${response.status}. Details: ${errorText}`
          )
        }

        const data = await response.json()

        setProduct({
          ...data,
          rating: data.rating || 4.6,
          reviewCount: data.reviewCount || 98,
          reviewers: data.reviewers || [
            { id: 1, image: "https://randomuser.me/api/portraits/men/1.jpg" },
            { id: 2, image: "https://randomuser.me/api/portraits/women/2.jpg" },
            { id: 3, image: "https://randomuser.me/api/portraits/men/3.jpg" },
          ],
        })
      } catch (err) {
        console.error("Fetch error:", err)
        Alert.alert("Connection Error", ErrorMessages.FETCH_FAILED)
        setError(ErrorMessages.FETCH_FAILED)
      } finally {
        setLoading(false)
      }
    }
    fetchProduct()
  }, [id])

  const handleQuantityChange = (change) => {
    setQuantity((prev) => Math.max(1, prev + change))
  }

  const { addToCart } = useContext(CartContext)

  const handleAddToCart = () => {
    if (!product) return
    const toAdd = { ...product, id: product._id || product.id }
    // add `quantity` times (CartContext.addToCart increases quantity if exists)
    for (let i = 0; i < Number(quantity || 1); i++) {
      try {
        addToCart(toAdd)
      } catch (e) {
        console.warn("addToCart error", e)
      }
    }
    Alert.alert("Added", `${quantity} x ${product.name} added to cart.`)
  }

  if (loading)
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" color={PRIMARY_COLOR} />
        <Text style={{ marginTop: 10, color: PRIMARY_COLOR }}>
          Loading product details...
        </Text>
      </View>
    )

  if (error)
    return (
      <View style={styles.center}>
        <Text style={{ color: "red", textAlign: "center", padding: 20 }}>
          {error}
        </Text>
      </View>
    )

  if (!product)
    return (
      <View style={styles.center}>
        <Text style={{ color: PRIMARY_COLOR }}>{ErrorMessages.NOT_FOUND}</Text>
      </View>
    )

  const {
    name,
    price,
    rating,
    reviewCount,
    reviewers,
    description = "No description available for this product.",
    image,
  } = product

  const productImage = { uri: image }

  return (
    <View style={styles.fullScreenContainer}>
      <ScrollView style={styles.scrollViewContent}>
        <View style={styles.imageHeaderContainer}>
          <Image source={productImage} style={styles.mainImage} />
        </View>

        <View style={styles.detailsCard}>
          <View style={styles.infoRow}>
            <View style={styles.namePriceColumn}>
              <Text style={styles.name}>{name}</Text>
              <Text style={styles.price}>${price}</Text>
            </View>

            <View style={styles.quantityContainer}>
              <TouchableOpacity
                style={styles.quantityButton}
                onPress={() => handleQuantityChange(-1)}
                activeOpacity={0.6}>
                <Text style={styles.quantityText}>—</Text>
              </TouchableOpacity>

              <Text style={styles.quantityNumber}>{quantity}</Text>

              <TouchableOpacity
                style={styles.quantityButton}
                onPress={() => handleQuantityChange(1)}
                activeOpacity={0.6}>
                <Text style={styles.quantityText}>+</Text>
              </TouchableOpacity>
            </View>
          </View>

          <View style={styles.reviewsRow}>
            <View style={styles.ratingContainer}>
              {[1, 2, 3, 4, 5].map((i) => (
                <Text
                  key={i}
                  style={
                    i <= Math.round(rating)
                      ? styles.filledStar
                      : styles.emptyStar
                  }>
                  ★
                </Text>
              ))}
              <Text style={styles.ratingNumber}>{rating}</Text>
            </View>

            <View style={styles.reviewersContainer}>
              {reviewers.slice(0, 4).map((reviewer, index) => (
                <Image
                  key={index}
                  source={{ uri: reviewer.image }}
                  style={[
                    styles.reviewerImage,
                    { marginLeft: index > 0 ? -10 : 0 },
                  ]}
                />
              ))}
            </View>
          </View>
          <TouchableOpacity>
            <Text style={styles.reviewsLink}>
              {reviewCount} Reviews {">"}
            </Text>
          </TouchableOpacity>

          <View style={[styles.tabsContainer, { borderBottomWidth: 0 }]}>
            <TouchableOpacity
              style={[styles.tabButton, styles.activeTabButton]}>
              <Text style={[styles.tabText, styles.activeTabText]}>
                Description
              </Text>
            </TouchableOpacity>
          </View>

          <View style={styles.tabContent}>
            <Text style={styles.descriptionText}>{description}</Text>
          </View>

          <View style={{ height: 100 }} />
        </View>
      </ScrollView>

      <View style={styles.bottomBar}>
        <TouchableOpacity
          style={styles.addToCartButton}
          onPress={handleAddToCart}>
          <Text style={styles.addToCartButtonText}>Add to Cart</Text>
        </TouchableOpacity>
      </View>
    </View>
  )
}

const styles = StyleSheet.create({
  fullScreenContainer: {
    flex: 1,
    backgroundColor: THEME.colors.lightGray,
  },
  scrollViewContent: {
    flex: 1,
  },
  imageHeaderContainer: {
    width: "100%",
    height: 400,
    backgroundColor: "#f5f5f5",
  },
  mainImage: {
    width: "100%",
    height: 300,
    position: "absolute",
    bottom: 0,
    resizeMode: "cover",
  },
  detailsCard: {
    backgroundColor: WHITE,
    borderTopLeftRadius: 30,
    borderTopRightRadius: 30,
    padding: 20,
    marginTop: -100,
    zIndex: 5,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: -2 },
    shadowOpacity: 0.1,
    shadowRadius: 5,
    elevation: 5,
  },
  infoRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 15,
  },
  namePriceColumn: {
    flex: 1,
  },
  name: {
    fontSize: 22,
    fontWeight: "600",
    marginBottom: 5,
    color: PRIMARY_COLOR,
  },
  price: {
    fontSize: 24,
    fontWeight: "bold",
    color: PRIMARY_COLOR,
  },
  quantityContainer: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: SECONDARY_COLOR,
    borderRadius: 10,
    padding: 3,
  },
  quantityButton: {
    paddingVertical: 4,
    paddingHorizontal: 12,
    borderRadius: 7,
    backgroundColor: WHITE,
    height: 36,
    justifyContent: "center",
    alignItems: "center",
    borderWidth: 1,
    borderColor: "#ddd",
    marginHorizontal: 2,
  },
  quantityText: {
    fontSize: 20,
    fontWeight: "bold",
    color: PRIMARY_COLOR,
  },
  quantityNumber: {
    fontSize: 18,
    marginHorizontal: 8,
    fontWeight: "600",
    minWidth: 20,
    textAlign: "center",
    color: PRIMARY_COLOR,
  },
  reviewsRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "flex-start",
    marginBottom: 5,
  },
  ratingContainer: {
    flexDirection: "row",
    alignItems: "center",
  },
  filledStar: {
    color: PRIMARY_COLOR,
    fontSize: 20,
  },
  emptyStar: {
    color: SECONDARY_COLOR,
    fontSize: 20,
  },
  ratingNumber: {
    fontSize: 16,
    marginLeft: 8,
    fontWeight: "600",
    color: PRIMARY_COLOR,
  },
  reviewsLink: {
    fontSize: 14,
    color: SECONDARY_COLOR,
    marginBottom: 20,
    marginLeft: 8,
  },
  reviewersContainer: {
    flexDirection: "row",
    marginLeft: 20,
  },
  reviewerImage: {
    width: 30,
    height: 30,
    borderRadius: 15,
    borderWidth: 2,
    borderColor: WHITE,
  },
  tabsContainer: {
    flexDirection: "row",
    marginBottom: 20,
  },
  tabButton: {
    paddingVertical: 10,
    paddingHorizontal: 15,
    marginRight: 10,
  },
  activeTabButton: {
    backgroundColor: SECONDARY_COLOR,
    borderRadius: 20,
  },
  tabText: {
    fontSize: 16,
    color: PRIMARY_COLOR,
  },
  activeTabText: {
    fontWeight: "bold",
    color: PRIMARY_COLOR,
  },
  tabContent: {
    paddingBottom: 20,
  },
  descriptionText: {
    fontSize: 16,
    color: PRIMARY_COLOR,
    lineHeight: 24,
  },
  bottomBar: {
    position: "absolute",
    bottom: 0,
    left: 0,
    right: 0,
    backgroundColor: WHITE,
    paddingHorizontal: 20,
    paddingVertical: 15,
    borderTopWidth: 1,
    borderTopColor: "#ddd",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: -2 },
    shadowOpacity: 0.1,
    shadowRadius: 5,
    elevation: 10,
  },
  addToCartButton: {
    backgroundColor: PRIMARY_COLOR,
    borderRadius: 10,
    paddingVertical: 15,
    alignItems: "center",
    justifyContent: "center",
  },
  addToCartButtonText: {
    color: WHITE,
    fontSize: 18,
    fontWeight: "bold",
  },
  center: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },
})

export default ProductDetailsScreen
