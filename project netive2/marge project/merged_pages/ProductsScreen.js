import React, { useState, useEffect, useRef } from "react"
import { API_BASE } from "./config"
import {
  View,
  Text,
  FlatList,
  Image,
  TouchableOpacity,
  StyleSheet,
  ActivityIndicator,
  TextInput,
  Dimensions,
  SafeAreaView,
  StatusBar,
  Animated,
  Platform,
} from "react-native"
import { useNavigation } from "@react-navigation/native"
import { THEME } from "./theme"

// حساب أبعاد الشاشة لتقسيم الأعمدة
const { width } = Dimensions.get("window")
const SPACING = 15
const COLUMNS = 2
const ITEM_WIDTH = (width - SPACING * (COLUMNS + 1)) / COLUMNS

// ألوان احتياطية (مع استخدام THEME عند وجوده)
const COLORS = {
  background: THEME?.colors?.lightGray ?? "#F4F4F4",
  card: THEME?.colors?.white ?? "#FFFFFF",
  primary: THEME?.colors?.primary ?? "#2F4B4E",
  text: THEME?.colors?.text ?? "#222222",
  subText: THEME?.colors?.subtle ?? "#6b7280",
  border: "#E8E8E8",
  shadow: "rgba(0,0,0,0.08)",
  red: "#FF4D4F",
}

/* ---------------- Card component (منفصل) ---------------- */
const Card = ({ item, onPress, isFavorite, onToggleFavorite }) => {
  const scale = useRef(new Animated.Value(1)).current
  const favScale = useRef(new Animated.Value(1)).current
  const fade = useRef(new Animated.Value(0)).current

  // Fade-in عند الظهور
  useEffect(() => {
    Animated.timing(fade, {
      toValue: 1,
      duration: 300,
      useNativeDriver: true,
    }).start()
  }, [])

  const onPressIn = () => {
    Animated.spring(scale, {
      toValue: 0.97,
      useNativeDriver: true,
      friction: 8,
      tension: 80,
    }).start()
  }

  const onPressOut = () => {
    Animated.spring(scale, {
      toValue: 1,
      useNativeDriver: true,
      friction: 8,
      tension: 80,
    }).start()
    // تنفيذ التنقل بعد انيميشن الخروج
    if (onPress) onPress()
  }

  const animateFav = () => {
    Animated.sequence([
      Animated.timing(favScale, {
        toValue: 0.8,
        duration: 100,
        useNativeDriver: true,
      }),
      Animated.timing(favScale, {
        toValue: 1.2,
        duration: 140,
        useNativeDriver: true,
      }),
      Animated.timing(favScale, {
        toValue: 1,
        duration: 100,
        useNativeDriver: true,
      }),
    ]).start(() => {
      if (onToggleFavorite) onToggleFavorite(item._id || item.id)
    })
  }

  return (
    <Animated.View
      style={[styles.cardWrapper, { transform: [{ scale }], opacity: fade }]}>
      <TouchableOpacity
        activeOpacity={0.95}
        onPressIn={onPressIn}
        onPressOut={onPressOut}
        style={styles.cardContainer}>
        <View style={styles.imageBox}>
          <Image
            source={{ uri: item.image }}
            style={styles.image}
            resizeMode="cover"
          />

          <TouchableOpacity
            style={styles.favBtn}
            onPress={animateFav}
            activeOpacity={0.8}>
            <Animated.Text
              style={[
                styles.favIcon,
                isFavorite && {
                  color: COLORS.red,
                  transform: [{ scale: favScale }],
                },
              ]}>
              {isFavorite ? "❤️" : "♡"}
            </Animated.Text>
          </TouchableOpacity>
        </View>

        <View style={styles.infoBox}>
          <Text style={styles.name} numberOfLines={2}>
            {item.name}
          </Text>

          <View style={styles.priceRow}>
            <Text style={styles.currency}>$</Text>
            <Text style={styles.price}>{item.price}</Text>
          </View>
        </View>
      </TouchableOpacity>
    </Animated.View>
  )
}

/* ---------------- Main Screen ---------------- */
const ProductsScreen = () => {
  const navigation = useNavigation()

  const [products, setProducts] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [search, setSearch] = useState("")
  const [favorites, setFavorites] = useState({})

  useEffect(() => {
    let mounted = true
    const fetchProducts = async () => {
      try {
        const res = await fetch(`${API_BASE}/product`)
        const data = await res.json()
        if (!mounted) return
        setProducts(data.products || [])
      } catch (err) {
        if (!mounted) return
        setError("Network error. Please try again.")
      } finally {
        if (!mounted) return
        setLoading(false)
      }
    }
    fetchProducts()
    return () => (mounted = false)
  }, [])

  const filteredProducts = products.filter(
    (p) => p && p.name && p.name.toLowerCase().includes(search.toLowerCase())
  )

  const toggleFavorite = (id) => {
    setFavorites((prev) => ({ ...prev, [id]: !prev[id] }))
  }

  const goToDetails = (id) => {
    navigation.navigate("ProductDetails", { id })
  }

  if (loading)
    return (
      <SafeAreaView
        style={[styles.center, { backgroundColor: COLORS.background }]}>
        <ActivityIndicator size="large" color={COLORS.primary} />
        <Text style={styles.loadingText}>Loading products...</Text>
      </SafeAreaView>
    )

  if (error)
    return (
      <SafeAreaView
        style={[styles.center, { backgroundColor: COLORS.background }]}>
        <Text style={styles.errorText}>⚠️ {error}</Text>
        <TouchableOpacity
          style={styles.retryBtn}
          onPress={() => {
            setLoading(true)
            setError(null)
            // إعادة محاولة سريعة
            fetch(`${API_BASE}/product`)
              .then((r) => r.json())
              .then((d) => setProducts(d.products || []))
              .catch(() => setError("Network error. Please try again."))
              .finally(() => setLoading(false))
          }}>
          <Text style={styles.retryText}>Retry</Text>
        </TouchableOpacity>
      </SafeAreaView>
    )

  const renderHeader = () => (
    <View style={styles.header}>
      <Text style={styles.title}>Explore</Text>
      <Text style={styles.subtitle}>Our new collection</Text>

      <View style={styles.searchBox}>
        <Text style={styles.searchIcon}>🔍</Text>
        <TextInput
          style={styles.searchInput}
          placeholder="Search products..."
          placeholderTextColor={COLORS.subText}
          value={search}
          onChangeText={setSearch}
        />
      </View>
    </View>
  )

  const renderItem = ({ item }) => (
    <Card
      item={item}
      isFavorite={!!favorites[item._id || item.id]}
      onToggleFavorite={toggleFavorite}
      onPress={() => goToDetails(item._id || item.id)}
    />
  )

  return (
    <SafeAreaView
      style={[styles.screen, { backgroundColor: COLORS.background }]}>
      <StatusBar
        barStyle="dark-content"
        backgroundColor={
          Platform.OS === "android" ? COLORS.background : "transparent"
        }
      />
      <FlatList
        data={filteredProducts}
        renderItem={renderItem}
        keyExtractor={(item, idx) =>
          item?._id ? item._id.toString() : idx.toString()
        }
        numColumns={COLUMNS}
        columnWrapperStyle={styles.columnWrapper}
        ListHeaderComponent={renderHeader}
        contentContainerStyle={styles.listContent}
        showsVerticalScrollIndicator={false}
      />
    </SafeAreaView>
  )
}

/* ---------------- Styles ---------------- */
const styles = StyleSheet.create({
  screen: {
    flex: 1,
  },

  listContent: {
    paddingBottom: SPACING,
  },

  columnWrapper: {
    justifyContent: "space-between",
    paddingHorizontal: SPACING,
    marginTop: SPACING / 2,
  },

  header: {
    paddingHorizontal: SPACING,
    paddingTop: (StatusBar.currentHeight || 20) + SPACING / 2,
    paddingBottom: SPACING / 1.2,
  },

  title: {
    fontSize: 28,
    fontWeight: "800",
    color: COLORS.text,
  },

  subtitle: {
    fontSize: 14,
    color: COLORS.subText,
    marginTop: 6,
  },

  searchBox: {
    marginTop: SPACING,
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: COLORS.card,
    borderRadius: 12,
    height: 48,
    paddingHorizontal: 12,
    borderWidth: 1,
    borderColor: COLORS.border,
  },

  searchIcon: {
    marginRight: 10,
    fontSize: 18,
    color: COLORS.subText,
  },

  searchInput: {
    flex: 1,
    fontSize: 16,
    color: COLORS.text,
    height: "100%",
  },

  // Card
  cardWrapper: {
    marginBottom: SPACING,
    width: ITEM_WIDTH,
  },

  cardContainer: {
    backgroundColor: COLORS.card,
    borderRadius: 14,
    overflow: "hidden",
    borderWidth: 1,
    borderColor: COLORS.border,
    // Shadow (iOS)
    shadowColor: COLORS.shadow,
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.08,
    shadowRadius: 10,
    // Elevation (Android)
    elevation: 3,
  },

  imageBox: {
    height: ITEM_WIDTH * 1.05,
    width: "100%",
    backgroundColor: "#F8F8F8",
  },

  image: {
    width: "100%",
    height: "100%",
  },

  favBtn: {
    position: "absolute",
    top: 10,
    right: 10,
    backgroundColor: "rgba(255,255,255,0.9)",
    borderRadius: 20,
    padding: 6,
    borderWidth: 1,
    borderColor: "#FFF",
  },

  favIcon: {
    fontSize: 18,
    color: "#333",
    textAlign: "center",
  },

  infoBox: {
    padding: SPACING / 1.2,
  },

  name: {
    fontSize: 14,
    fontWeight: "700",
    color: COLORS.text,
    lineHeight: 20,
    height: 44,
  },

  priceRow: {
    marginTop: 6,
    flexDirection: "row",
    alignItems: "flex-end",
  },

  currency: {
    fontSize: 13,
    color: COLORS.primary,
    fontWeight: "600",
    marginRight: 4,
  },

  price: {
    fontSize: 18,
    fontWeight: "800",
    color: COLORS.primary,
  },

  // Empty / Loading / Error
  center: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: COLORS.background,
  },

  loadingText: {
    marginTop: 12,
    color: COLORS.subText,
  },

  errorText: {
    color: COLORS.red,
    fontSize: 16,
    textAlign: "center",
    paddingHorizontal: SPACING,
    marginBottom: 12,
  },

  retryBtn: {
    backgroundColor: COLORS.primary,
    paddingHorizontal: 20,
    paddingVertical: 10,
    borderRadius: 20,
  },

  retryText: {
    color: COLORS.card,
    fontWeight: "600",
  },
})

export default ProductsScreen
