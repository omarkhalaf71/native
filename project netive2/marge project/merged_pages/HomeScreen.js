// HomeFurniture.js
import React, { useEffect, useMemo, useRef, useState, useContext } from "react"
import { useNavigation } from "@react-navigation/native"
import axios from "axios"
import { CartContext } from "./CartContext"
import { API_BASE } from "./config"
import {
  SafeAreaView,
  View,
  Text,
  Image,
  ScrollView,
  TextInput,
  TouchableOpacity,
  FlatList,
  StyleSheet,
  Dimensions,
  Platform,
  ActivityIndicator,
  LayoutAnimation,
  UIManager,
  Animated,
} from "react-native"
import { THEME } from "./theme"

const windowWidth = Dimensions.get("window").width
const PADDING_HORIZONTAL = 16
const GAP = 12
const TWO_COL_CARD_WIDTH = (windowWidth - PADDING_HORIZONTAL * 2 - GAP) / 2

const HERO_SLIDES = [
  {
    id: 1,
    title: "Summer Sale",
    subtitle: "50% Off Chairs",
    image:
      "https://images.unsplash.com/photo-1586023492125-27b2c045efd7?auto=format&fit=crop&w=1200&q=80",
  },
  {
    id: 2,
    title: "New Collection",
    subtitle: "Modern & Minimalist",
    image:
      "https://images.unsplash.com/photo-1618220179428-22790b461013?auto=format&fit=crop&w=1200&q=80",
  },
  {
    id: 3,
    title: "Cozy Living",
    subtitle: "Upgrade your home",
    image:
      "https://images.unsplash.com/photo-1555041469-a586c61ea9bc?auto=format&fit=crop&w=1200&q=80",
  },
]

const TESTIMONIALS = [
  {
    id: 1,
    name: "Sarah Jenkins",
    role: "Interior Designer",
    image: "https://api.dicebear.com/7.x/avataaars/svg?seed=Sarah",
    rating: 5,
    comment:
      "Absolutely love the quality of the armchair. It fits perfectly in my living room!",
  },
  {
    id: 2,
    name: "Michael Chen",
    role: "Architect",
    image: "https://api.dicebear.com/7.x/avataaars/svg?seed=Michael",
    rating: 5,
    comment:
      "Fast delivery and the wood finish is exactly as described. Highly recommended.",
  },
  {
    id: 3,
    name: "Emma Watson",
    role: "Home Owner",
    image: "https://api.dicebear.com/7.x/avataaars/svg?seed=Emma",
    rating: 4,
    comment:
      "Great customer service and beautiful products. Will buy again for sure.",
  },
]

// API_BASE is provided from ./config to support emulator and device

function Header({ title }) {
  return (
    <View style={styles.header}>
      <View style={{ flex: 1 }}>
        <Text style={styles.title}>{title}</Text>
      </View>
      <Image
        source={{ uri: "https://api.dicebear.com/7.x/initials/svg?seed=JD" }}
        style={styles.avatar}
      />
    </View>
  )
}

function SearchBar({ value, onChange, loading }) {
  return (
    <View style={styles.searchWrap}>
      <TextInput
        placeholder="Search for furniture"
        placeholderTextColor={THEME.colors.soft2}
        style={styles.searchInput}
        value={value}
        onChangeText={onChange}
      />
      {loading ? (
        <ActivityIndicator
          size="small"
          color={THEME.colors.primary}
          style={{ position: "absolute", right: 12, top: 10 }}
        />
      ) : null}
    </View>
  )
}

function HeroSlider({ slides, currentSlide, setSlide }) {
  return (
    <View style={styles.heroWrap}>
      {slides.map((s, idx) => (
        <View
          key={`${s.id}-${idx}`}
          style={[styles.heroSlide, { opacity: idx === currentSlide ? 1 : 0 }]}>
          <Image source={{ uri: s.image }} style={styles.heroImage} />
          <View style={styles.heroOverlay} />
          <View style={styles.heroTextWrap}>
            <View style={styles.featureBadge}>
              <Text style={styles.featureBadgeText}>Featured</Text>
            </View>
            <Text style={styles.heroTitle}>{s.title}</Text>
            <Text style={styles.heroSubtitle}>{s.subtitle}</Text>
          </View>
        </View>
      ))}
      <View style={styles.dotsWrap}>
        {slides.map((_, i) => (
          <TouchableOpacity
            key={i}
            onPress={() => setSlide(i)}
            style={[styles.dot, currentSlide === i && styles.dotActive]}
          />
        ))}
      </View>
    </View>
  )
}

function CategoryList({ data, activeId, onSelect, loading }) {
  return (
    <View style={styles.categoriesScroll}>
      <TouchableOpacity
        style={[
          styles.allCategoryCard,
          activeId === null ? styles.categoryActive : null,
        ]}
        onPress={() => onSelect(null)}>
        <Text
          style={[
            styles.allText,
            activeId === null && { color: THEME.colors.white },
          ]}>
          All
        </Text>
      </TouchableOpacity>

      <FlatList
        data={data}
        horizontal
        showsHorizontalScrollIndicator={false}
        keyExtractor={(i) => String(i._id || i.id)}
        renderItem={({ item }) => {
          const active = item._id === activeId || item.id === activeId
          return (
            <TouchableOpacity
              style={[
                styles.categoryCard,
                active ? styles.categoryActive : styles.categoryInactive,
              ]}
              onPress={() => onSelect(item._id || item.id)}>
              <Image
                source={{ uri: item.image }}
                style={styles.categoryImage}
              />
              <View
                style={[styles.categoryOverlay, active && { opacity: 0.85 }]}
              />
              <Text
                style={[styles.categoryText, active && { color: "#b7f7d0" }]}>
                {item.name}
              </Text>
            </TouchableOpacity>
          )
        }}
        contentContainerStyle={{ paddingLeft: 8, paddingRight: 8 }}
      />
    </View>
  )
}

function NewArrivals({ data, onAdd }) {
  return (
    <View style={{ marginBottom: THEME.spacing?.m ?? 16 }}>
      <View style={styles.rowBetween}>
        <Text style={styles.sectionTitle}>New Arrivals</Text>
        <TouchableOpacity>
          <Text style={styles.seeAll}>See All →</Text>
        </TouchableOpacity>
      </View>

      <FlatList
        data={data}
        horizontal
        showsHorizontalScrollIndicator={false}
        keyExtractor={(i) => String(i._id || i.id)}
        renderItem={({ item }) => (
          <TouchableOpacity style={styles.newCard} activeOpacity={0.85}>
            <View style={styles.newImageWrap}>
              <Image source={{ uri: item.image }} style={styles.newImage} />
              <View style={styles.newBadge}>
                <Text style={styles.newBadgeText}>NEW</Text>
              </View>
            </View>
            <Text style={styles.newName} numberOfLines={1}>
              {item.name}
            </Text>
            <Text style={styles.newCat}>
              {item.category?.name || item.categoryName}
            </Text>
            <View style={styles.rowBetween}>
              <Text style={styles.newPrice}>${item.price}</Text>
              <TouchableOpacity
                style={styles.newAdd}
                onPress={() => onAdd?.(item)}>
                <Text style={{ color: "#fff", fontWeight: "700" }}>＋</Text>
              </TouchableOpacity>
            </View>
          </TouchableOpacity>
        )}
        contentContainerStyle={{ paddingLeft: 8, paddingRight: 8 }}
      />
    </View>
  )
}

function Testimonials({ data }) {
  return (
    <View style={{ marginBottom: THEME.spacing?.m ?? 16 }}>
      <Text style={styles.sectionTitle}>Happy Customers</Text>
      <FlatList
        data={data}
        horizontal
        showsHorizontalScrollIndicator={false}
        keyExtractor={(i) => String(i.id)}
        renderItem={({ item }) => (
          <View style={styles.testiCard} key={item.id}>
            <View
              style={{
                flexDirection: "row",
                alignItems: "center",
                marginBottom: 8,
              }}>
              <Image source={{ uri: item.image }} style={styles.testiAvatar} />
              <View style={{ marginLeft: 8, flex: 1 }}>
                <Text style={{ fontWeight: "700" }}>{item.name}</Text>
                <Text style={{ color: THEME.colors.subtle, fontSize: 12 }}>
                  {item.role}
                </Text>
              </View>
              <View style={styles.ratingWrap}>
                <Text style={{ color: "#f59e0b", fontWeight: "700" }}>
                  {Array(item.rating).fill("★").join("")}
                </Text>
              </View>
            </View>
            <Text
              style={{ color: THEME.colors.text, fontStyle: "italic" }}
              numberOfLines={4}>
              "{item.comment}"
            </Text>
          </View>
        )}
        contentContainerStyle={{ paddingLeft: 8, paddingRight: 8 }}
      />
    </View>
  )
}

function ProductCard({ item, onAdd }) {
  const navigation = useNavigation()

  return (
    <TouchableOpacity
      style={styles.productCard}
      activeOpacity={0.9}
      onPress={() =>
        navigation.navigate("ProductDetails", { id: item._id || item.id })
      }>
      <TouchableOpacity style={styles.wishlistBtn} onPress={() => {}}>
        <Text style={styles.heart}>♡</Text>
      </TouchableOpacity>

      <View style={styles.productImageWrap}>
        <Image
          source={{ uri: item.image }}
          style={styles.productImage}
          resizeMode="contain"
        />
      </View>

      <View style={styles.productInfo}>
        <Text style={styles.productName} numberOfLines={1}>
          {item.name}
        </Text>
        <Text style={styles.productCategory}>
          {item.category?.name || item.categoryName}
        </Text>

        <View style={styles.productFooter}>
          <View>
            <Text style={styles.oldPrice}>
              ${Math.round((item.price || 0) * 1.2)}
            </Text>
            <Text style={styles.price}>${item.price}</Text>
          </View>

          <TouchableOpacity
            style={styles.addBtn}
            onPress={() => onAdd && onAdd(item)}>
            <Text style={{ color: THEME.colors.white, fontWeight: "700" }}>
              ＋
            </Text>
          </TouchableOpacity>
        </View>
      </View>
    </TouchableOpacity>
  )
}

export default function HomeScreen() {
  const [searchQuery, setSearchQuery] = useState("")
  const [activeCategoryId, setActiveCategoryId] = useState(null)
  const [currentSlide, setCurrentSlide] = useState(0)
  const [categories, setCategories] = useState([])
  const [products, setProducts] = useState([])
  const [newArrivals, setNewArrivals] = useState([])
  const [loadingCategories, setLoadingCategories] = useState(true)
  const [loadingProducts, setLoadingProducts] = useState(true)
  const [loadingNew, setLoadingNew] = useState(true)
  const [error, setError] = useState(null)

  const fadeAnim = useRef(new Animated.Value(0)).current
  const [toastMessage, setToastMessage] = useState("")
  const [toastVisible, setToastVisible] = useState(false)
  const toastAnim = useRef(new Animated.Value(0)).current

  useEffect(() => {
    const t = setInterval(
      () => setCurrentSlide((s) => (s + 1) % HERO_SLIDES.length),
      4000
    )
    return () => clearInterval(t)
  }, [])

  useEffect(() => {
    if (!loadingCategories && !loadingProducts) {
      Animated.timing(fadeAnim, {
        toValue: 1,
        duration: 350,
        useNativeDriver: true,
      }).start()
    }
  }, [loadingCategories, loadingProducts])

  useEffect(() => {
    const abortControllers = {
      categories: new AbortController(),
      products: new AbortController(),
      newarrivals: new AbortController(),
    }

    async function fetchCategories() {
      setLoadingCategories(true)
      try {
        const res = await axios.get(`${API_BASE}/category`, {
          signal: abortControllers.categories.signal,
        })
        const data = res.data
        const cats = Array.isArray(data) ? data : data.data || []
        setCategories(cats)
        console.log("Loaded categories:", cats.length)
      } catch (err) {
        // ignore aborts
        if (
          err &&
          (err.name === "AbortError" || err.name === "CanceledError")
        ) {
          return
        }
        console.warn("Categories load error:", err)
        setError((e) => e || "Failed to load categories")
      } finally {
        setLoadingCategories(false)
      }
    }

    async function fetchProducts() {
      setLoadingProducts(true)
      try {
        const res = await axios.get(`${API_BASE}/product`, {
          signal: abortControllers.products.signal,
        })
        const data = res.data.products
        const items = Array.isArray(data) ? data : data.data || []
        setProducts(items)
        console.log("Loaded products:", items.length)
        // Fill new arrivals from the fetched products if API has no dedicated endpoint
        if (!Array.isArray(newArrivals) || newArrivals.length === 0) {
          setNewArrivals(items.slice(0, 6))
        }
      } catch (err) {
        if (
          err &&
          (err.name === "AbortError" || err.name === "CanceledError")
        ) {
          return
        }
        console.warn("Products load error:", err)
        setError((e) => e || "Failed to load products")
      } finally {
        setLoadingProducts(false)
        setLoadingNew(false)
      }
    }

    fetchCategories()
    fetchProducts()
    return () => {
      abortControllers.categories.abort()
      abortControllers.products.abort()
      abortControllers.newarrivals.abort()
    }
  }, [])

  const filteredProducts = useMemo(() => {
    let tmp = (products || []).slice()
    if (activeCategoryId) {
      tmp = tmp.filter((p) => {
        if (typeof p.category === "object" && p.category !== null) {
          return (
            p.category._id === activeCategoryId ||
            p.category.id === activeCategoryId
          )
        }
        return String(p.category) === String(activeCategoryId)
      })
    }
    if (searchQuery.trim() !== "") {
      const q = searchQuery.toLowerCase()
      tmp = tmp.filter(
        (p) =>
          (p.name || "").toLowerCase().includes(q) ||
          (p.category && p.category.name
            ? p.category.name.toLowerCase().includes(q)
            : (p.categoryName || "").toLowerCase().includes(q))
      )
    }
    return tmp
  }, [products, activeCategoryId, searchQuery])

  // ← 🔥 Best Seller logic
  const bestSellerProducts = useMemo(() => {
    return [...products].sort((a, b) => b.price - a.price).slice(0, 7)
  }, [products])

  const finalProductsToShow = useMemo(() => {
    if (!activeCategoryId && searchQuery.trim() === "")
      return bestSellerProducts
    return filteredProducts
  }, [bestSellerProducts, filteredProducts, activeCategoryId, searchQuery])

  const handleAdd = (item) => {
    console.log("Add to cart:", item.name)
    // add to shared cart
    try {
      addToCart(item)
    } catch (e) {
      console.warn("addToCart error:", e)
    }
    // show small toast feedback
    setToastMessage("Added to cart")
    setToastVisible(true)
    Animated.sequence([
      Animated.timing(toastAnim, {
        toValue: 1,
        duration: 200,
        useNativeDriver: true,
      }),
      Animated.delay(1100),
      Animated.timing(toastAnim, {
        toValue: 0,
        duration: 200,
        useNativeDriver: true,
      }),
    ]).start(() => setToastVisible(false))
    if (
      Platform.OS === "android" &&
      UIManager.setLayoutAnimationEnabledExperimental
    ) {
      UIManager.setLayoutAnimationEnabledExperimental(true)
    }
    LayoutAnimation.configureNext(LayoutAnimation.Presets.easeInEaseOut)
  }

  const handleSelectCategory = (id) =>
    setActiveCategoryId((prev) => (prev === id ? null : id))
  const overallLoading = loadingCategories || loadingProducts

  const { addToCart } = useContext(CartContext)

  return (
    <SafeAreaView style={styles.safe}>
      <ScrollView
        style={styles.container}
        contentContainerStyle={{ paddingBottom: 40 }}>
        <View style={styles.inner}>
          <Header title={"Discover the Best\nFurniture"} />
          <SearchBar
            value={searchQuery}
            onChange={setSearchQuery}
            loading={overallLoading}
          />
          <HeroSlider
            slides={HERO_SLIDES}
            currentSlide={currentSlide}
            setSlide={setCurrentSlide}
          />
          <Text style={styles.sectionTitle}>Categories</Text>
          {loadingCategories ? (
            <View style={{ flexDirection: "row", paddingVertical: 8 }}>
              <View
                style={[
                  styles.allCategoryCard,
                  { backgroundColor: "#f0f0f0", marginRight: 8 },
                ]}
              />
              <View
                style={[styles.categoryCard, { backgroundColor: "#f0f0f0" }]}
              />
              <View
                style={[styles.categoryCard, { backgroundColor: "#f0f0f0" }]}
              />
            </View>
          ) : (
            <CategoryList
              data={categories}
              activeId={activeCategoryId}
              onSelect={handleSelectCategory}
            />
          )}

          {!activeCategoryId && !searchQuery && (
            <>
              {loadingNew ? (
                <View
                  style={{
                    height: 160,
                    justifyContent: "center",
                    alignItems: "center",
                  }}>
                  <ActivityIndicator
                    size="large"
                    color={THEME.colors.primary}
                  />
                </View>
              ) : (
                <NewArrivals data={newArrivals} onAdd={handleAdd} />
              )}
              <Testimonials data={TESTIMONIALS} />
            </>
          )}

          <View style={styles.productsHeader}>
            <Text style={styles.sectionTitle}>
              {activeCategoryId
                ? categories.find(
                    (c) => String(c._id || c.id) === String(activeCategoryId)
                  )?.name ?? "Products"
                : searchQuery
                ? "Results"
                : "Best Seller"}
            </Text>
            <Text style={styles.countText}>({finalProductsToShow.length})</Text>
          </View>

          {overallLoading ? (
            <View
              style={{
                height: 200,
                justifyContent: "center",
                alignItems: "center",
              }}>
              <ActivityIndicator size="large" color={THEME.colors.primary} />
            </View>
          ) : finalProductsToShow.length > 0 ? (
            <Animated.View style={{ opacity: fadeAnim }}>
              <FlatList
                data={finalProductsToShow}
                keyExtractor={(i) => String(i._id || i.id)}
                renderItem={({ item }) => (
                  <ProductCard item={item} onAdd={handleAdd} />
                )}
                numColumns={2}
                columnWrapperStyle={{
                  justifyContent: "space-between",
                  marginBottom: 12,
                }}
                scrollEnabled={false}
                contentContainerStyle={{ paddingBottom: 20 }}
              />
            </Animated.View>
          ) : (
            <View style={styles.emptyWrap}>
              <Text style={styles.emptyIcon}>🛒</Text>
              <Text style={styles.emptyText}>No products found</Text>
            </View>
          )}
        </View>
      </ScrollView>
      {toastVisible && (
        <Animated.View
          style={[
            styles.toast,
            {
              opacity: toastAnim,
              transform: [
                {
                  translateY: toastAnim.interpolate({
                    inputRange: [0, 1],
                    outputRange: [20, 0],
                  }),
                },
              ],
            },
          ]}>
          <Text style={styles.toastText}>{toastMessage}</Text>
        </Animated.View>
      )}
    </SafeAreaView>
  )
}

// ————————————————————————
// Styles (كاملة كما هي)
const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: THEME.colors.lightGray },
  container: { flex: 1 },
  inner: {
    width: "100%",
    maxWidth: 1000,
    alignSelf: "center",
    paddingHorizontal: PADDING_HORIZONTAL,
    paddingTop: THEME.spacing.s,
  },
  header: { flexDirection: "row", alignItems: "center", marginBottom: 12 },
  title: {
    fontSize: 26,
    fontWeight: "800",
    color: THEME.colors.deep,
    lineHeight: 34,
  },
  avatar: {
    width: 48,
    height: 48,
    borderRadius: 24,
    borderWidth: 2,
    borderColor: THEME.colors.primary,
  },
  searchWrap: {
    backgroundColor: THEME.colors.white,
    borderRadius: THEME.radius.xl,
    paddingHorizontal: 12,
    paddingVertical: 8,
    marginBottom: 14,
    elevation: Platform.OS === "android" ? 3 : 0,
    borderWidth: 1,
    borderColor: "#eee",
  },
  searchInput: { fontSize: 16, color: THEME.colors.deep, padding: 6 },
  heroWrap: {
    height: 220,
    marginBottom: 16,
    borderRadius: THEME.radius.l,
    overflow: "hidden",
  },
  heroSlide: { position: "absolute", left: 0, right: 0, top: 0, bottom: 0 },
  heroImage: { width: "100%", height: "100%" },
  heroOverlay: {
    position: "absolute",
    left: 0,
    right: 0,
    top: 0,
    bottom: 0,
    backgroundColor: "rgba(0,0,0,0.32)",
  },
  heroTextWrap: { position: "absolute", bottom: 20, left: 18 },
  featureBadge: {
    backgroundColor: THEME.colors.primary,
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: THEME.radius.s,
    marginBottom: 8,
    alignSelf: "flex-start",
  },
  featureBadgeText: {
    color: THEME.colors.white,
    fontWeight: "700",
    fontSize: 12,
  },
  heroTitle: { color: THEME.colors.white, fontSize: 22, fontWeight: "800" },
  heroSubtitle: { color: "#f0f0f0", marginTop: 4 },
  dotsWrap: {
    position: "absolute",
    bottom: 12,
    right: 14,
    flexDirection: "row",
  },
  dot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: "rgba(255,255,255,0.45)",
    marginLeft: 6,
  },
  dotActive: { width: 18, backgroundColor: THEME.colors.white },
  sectionTitle: {
    fontSize: 18,
    fontWeight: "700",
    color: THEME.colors.deep,
    marginBottom: 8,
  },
  categoriesScroll: {
    marginBottom: 10,
    flexDirection: "row",
    alignItems: "center",
  },
  allCategoryCard: {
    width: 68,
    height: 88,
    borderRadius: THEME.radius.m,
    backgroundColor: THEME.colors.white,
    marginRight: 8,
    justifyContent: "center",
    alignItems: "center",
    elevation: 2,
    borderWidth: 1,
    borderColor: "#eee",
  },
  allText: { fontWeight: "700", color: THEME.colors.primary },
  categoryCard: {
    width: 88,
    height: 110,
    borderRadius: THEME.radius.m,
    marginRight: 10,
    overflow: "hidden",
    justifyContent: "flex-end",
    elevation: 3,
    borderWidth: 1,
    borderColor: "#eee",
  },
  categoryImage: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    width: "100%",
    height: "100%",
  },
  categoryOverlay: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: "rgba(0,0,0,0.45)",
  },
  categoryText: { color: THEME.colors.white, fontWeight: "700", padding: 8 },
  categoryActive: { backgroundColor: THEME.colors.primary },
  categoryInactive: { backgroundColor: THEME.colors.white },
  rowBetween: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  seeAll: { color: THEME.colors.primary, fontWeight: "700" },
  newCard: {
    minWidth: 160,
    backgroundColor: THEME.colors.white,
    borderRadius: THEME.radius.m,
    padding: 8,
    marginRight: 12,
    elevation: 2,
    borderWidth: 1,
    borderColor: "#eee",
  },
  newImageWrap: {
    width: "100%",
    height: 120,
    borderRadius: 10,
    overflow: "hidden",
    marginBottom: 8,
    position: "relative",
  },
  newImage: { width: "100%", height: "100%" },
  newBadge: {
    position: "absolute",
    top: 8,
    left: 8,
    backgroundColor: "#fb923c",
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 6,
  },
  newBadgeText: { color: THEME.colors.white, fontWeight: "700", fontSize: 10 },
  newName: { fontWeight: "700" },
  newCat: { color: THEME.colors.subtle, fontSize: 12 },
  newPrice: { fontWeight: "800", color: THEME.colors.primary },
  newAdd: {
    backgroundColor: THEME.colors.primary,
    width: 36,
    height: 36,
    justifyContent: "center",
    alignItems: "center",
    borderRadius: 8,
  },
  testiCard: {
    minWidth: 260,
    maxWidth: 260,
    backgroundColor: THEME.colors.white,
    borderRadius: THEME.radius.m,
    padding: 12,
    marginRight: 12,
    elevation: 2,
    borderWidth: 1,
    borderColor: "#eee",
  },
  testiAvatar: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: "#f3f4f6",
  },
  ratingWrap: { marginLeft: 8 },
  productsHeader: {
    flexDirection: "row",
    alignItems: "center",
    marginTop: 6,
    marginBottom: 8,
  },
  countText: { marginLeft: 8, color: THEME.colors.subtle, fontSize: 14 },
  productCard: {
    width: TWO_COL_CARD_WIDTH,
    backgroundColor: THEME.colors.white,
    borderRadius: THEME.radius.l,
    padding: 10,
    elevation: 2,
    borderWidth: 1,
    borderColor: "#f0f0f0",
  },
  wishlistBtn: {
    position: "absolute",
    top: 8,
    right: 8,
    zIndex: 10,
    backgroundColor: "rgba(255,255,255,0.9)",
    padding: 6,
    borderRadius: 16,
    elevation: 3,
  },
  heart: { fontSize: 16, color: "#cbd5e1" },
  productImageWrap: {
    height: 120,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 8,
  },
  productImage: { width: "100%", height: 100 },
  productInfo: { paddingHorizontal: 2 },
  productName: {
    fontWeight: "800",
    fontSize: 14,
    color: THEME.colors.deep,
    marginBottom: 2,
  },
  productCategory: {
    fontSize: 11,
    color: THEME.colors.subtle,
    textTransform: "uppercase",
  },
  productFooter: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginTop: 10,
  },
  oldPrice: {
    fontSize: 11,
    color: "#9ca3af",
    textDecorationLine: "line-through",
  },
  price: { fontSize: 16, color: THEME.colors.primary, fontWeight: "900" },
  addBtn: {
    backgroundColor: THEME.colors.primary,
    padding: 8,
    borderRadius: THEME.radius.m,
    justifyContent: "center",
    alignItems: "center",
    width: 40,
    height: 40,
  },
  emptyWrap: { marginTop: 30, alignItems: "center", justifyContent: "center" },
  emptyIcon: { fontSize: 40, marginBottom: 8 },
  emptyText: { color: "#8b8f94", fontWeight: "700" },
  toast: {
    position: "absolute",
    left: 16,
    right: 16,
    bottom: 90,
    backgroundColor: "rgba(0,0,0,0.85)",
    paddingVertical: 10,
    paddingHorizontal: 14,
    borderRadius: 10,
    alignItems: "center",
    justifyContent: "center",
  },
  toastText: { color: "#fff", fontWeight: "700" },
})
