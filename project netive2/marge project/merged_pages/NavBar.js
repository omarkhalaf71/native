import * as React from "react"
import { useContext } from "react"
import { CartContext } from "./CartContext"
import { NavigationContainer } from "@react-navigation/native"
import { createBottomTabNavigator } from "@react-navigation/bottom-tabs"
import { createNativeStackNavigator } from "@react-navigation/native-stack"
import Ionicons from "@expo/vector-icons/Ionicons"
import {
  View,
  TouchableWithoutFeedback,
  Animated,
  StyleSheet,
  Text,
} from "react-native"

// Screens
import HomeScreen from "./HomeScreen"
import ProductsScreen from "./ProductsScreen"
import CartScreen from "./DetailsScreen"
import SettingsScreen from "./SettingsScreen"
import ProductDetailsScreen from "./ProductDetailsScreen"
import SplashScreen from "./SplachScreen"
import LoginScreen from "./Login"
import OrderHistory from "./OrderHistoryClean"
import ProfileScreen from "./ProfileScreen"
import AsyncStorage from "@react-native-async-storage/async-storage"

// Screen names
const profileScreen = "Profile"
const productsScreen = "Products"
const homeScreen = "Home"
const cartScreen = "Cart"

const Tab = createBottomTabNavigator()
const Stack = createNativeStackNavigator()

function MainTabs() {
  return (
    <Tab.Navigator
      initialRouteName={homeScreen}
      tabBar={(props) => <CustomTabBar {...props} />}>
      <Tab.Screen
        name={homeScreen}
        component={HomeScreen}
        options={{ tabBarLabel: "Home" }}
      />
      <Tab.Screen
        name={productsScreen}
        component={ProductsScreen}
        options={{ tabBarLabel: "Products" }}
      />
      <Tab.Screen
        name={cartScreen}
        component={CartScreen}
        options={{ tabBarLabel: "Cart" }}
      />
      <Tab.Screen
        name={profileScreen}
        component={ProfileScreen}
        options={{ tabBarLabel: "Profile" }}
      />
    </Tab.Navigator>
  )
}

function NavBar() {
  // Splash loader wrapper: show SplashScreen and on finish decide route based on token
  function SplashLoader({ navigation }) {
    const handleFinish = async () => {
      try {
        const token = await AsyncStorage.getItem("auth_token")
        if (token) {
          navigation.reset({ index: 0, routes: [{ name: "MainTabs" }] })
        } else {
          navigation.reset({ index: 0, routes: [{ name: "Login" }] })
        }
      } catch (e) {
        console.warn("AsyncStorage read error", e)
        navigation.reset({ index: 0, routes: [{ name: "Login" }] })
      }
    }
    return <SplashScreen onFinish={handleFinish} />
  }

  return (
    <NavigationContainer>
      <Stack.Navigator screenOptions={{ headerShown: false }}>
        <Stack.Screen name="Splash" component={SplashLoader} />
        <Stack.Screen name="Login" component={LoginScreen} />
        <Stack.Screen name="MainTabs" component={MainTabs} />
        <Stack.Screen
          name="ProductDetails"
          component={ProductDetailsScreen}
          options={{ headerShown: true }}
        />
        <Stack.Screen
          name="OrderHistory"
          component={OrderHistory}
          options={{ headerShown: true }}
        />
      </Stack.Navigator>
    </NavigationContainer>
  )
}

export default NavBar

function CustomTabBar({ state, descriptors, navigation }) {
  const { cartItems } = useContext(CartContext)
  return (
    <View style={styles.tabBar}>
      {state.routes.map((route, index) => {
        const focused = state.index === index
        return (
          <TabButton
            key={route.key}
            route={route}
            focused={focused}
            cartCount={cartItems?.length || 0}
            onPress={() => {
              const event = navigation.emit({
                type: "tabPress",
                target: route.key,
                canPreventDefault: true,
              })
              if (!focused && !event.defaultPrevented) {
                navigation.navigate(route.name)
              }
            }}
            onLongPress={() =>
              navigation.emit({ type: "tabLongPress", target: route.key })
            }
          />
        )
      })}
    </View>
  )
}

function TabButton({ route, focused, onPress, onLongPress, cartCount = 0 }) {
  const scale = React.useRef(new Animated.Value(1)).current
  const bg = React.useRef(new Animated.Value(focused ? 1 : 0)).current

  React.useEffect(() => {
    Animated.timing(bg, {
      toValue: focused ? 1 : 0,
      duration: 220,
      useNativeDriver: false,
    }).start()
  }, [focused])

  const handlePressIn = () => {
    Animated.spring(scale, {
      toValue: 0.94,
      friction: 6,
      useNativeDriver: false,
    }).start()
  }
  const handlePressOut = () => {
    Animated.spring(scale, {
      toValue: 1,
      friction: 6,
      useNativeDriver: false,
    }).start()
  }

  const backgroundColor = bg.interpolate({
    inputRange: [0, 1],
    outputRange: ["transparent", "#bfc7c8"],
  })

  const translateY = bg.interpolate({
    inputRange: [0, 1],
    outputRange: [0, -8],
  })
  const labelTranslateY = bg.interpolate({
    inputRange: [0, 1],
    outputRange: [6, 0],
  })

  let iconName = "ellipse"
  if (route.name === homeScreen) iconName = focused ? "home" : "home-outline"
  else if (route.name === profileScreen)
    iconName = focused ? "list" : "list-outline"
  else if (route.name === profileScreen)
    iconName = focused ? "person" : "person-outline"
  else if (route.name === cartScreen)
    iconName = focused ? "cart" : "cart-outline"

  return (
    <TouchableWithoutFeedback
      onPress={onPress}
      onLongPress={onLongPress}
      onPressIn={handlePressIn}
      onPressOut={handlePressOut}>
      <Animated.View
        style={[styles.tabItem, { transform: [{ scale }, { translateY }] }]}>
        <Animated.View style={[styles.iconContainer, { backgroundColor }]}>
          <Ionicons
            name={iconName}
            size={26}
            color={focused ? "#2f4b4e" : "#a5b3b4"}
          />
        </Animated.View>

        {/* badge for Cart tab */}
        {route.name === cartScreen && cartCount > 0 && (
          <View style={styles.badgeWrap} pointerEvents="none">
            <Text style={styles.badgeText}>{cartCount}</Text>
          </View>
        )}

        <Animated.Text
          style={[
            styles.label,
            {
              color: focused ? "#2f4b4e" : "#a5b3b4",
              opacity: bg,
              transform: [{ translateY: labelTranslateY }],
            },
          ]}>
          {route.name}
        </Animated.Text>
      </Animated.View>
    </TouchableWithoutFeedback>
  )
}

const styles = StyleSheet.create({
  tabBar: {
    flexDirection: "row",
    height: 80,
    paddingHorizontal: 12,
    paddingTop: 8,
    backgroundColor: "#F8F8F8",
    alignItems: "center",
    justifyContent: "space-between",
    borderTopWidth: 1, // العودة إلى الحدود العلوية
    borderTopColor: "#E0E0E0", // اللون الأصلي للحدود
  },
  tabItem: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
  },
  iconContainer: {
    padding: 10, // Increased padding for better touch targets
    borderRadius: 16,
    backgroundColor: "transparent", // Transparent background to create smoother animation
  },
  label: {
    fontSize: 14, // Slightly bigger font size for labels
    marginTop: 6,
    fontWeight: "600",
  },
  badgeWrap: {
    position: "absolute",
    top: 6,
    right: 22,
    minWidth: 20,
    height: 20,
    borderRadius: 10,
    backgroundColor: "#ef4444",
    justifyContent: "center",
    alignItems: "center",
    paddingHorizontal: 5,
  },
  badgeText: {
    color: "#fff",
    fontSize: 12,
    fontWeight: "700",
  },
})
