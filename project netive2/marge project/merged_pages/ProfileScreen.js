import React, { useEffect, useState } from "react"
import {
  ScrollView,
  View,
  Text,
  Image,
  TouchableOpacity,
  StyleSheet,
} from "react-native"
import {
  MaterialIcons,
  Ionicons,
  FontAwesome5,
  Feather,
} from "@expo/vector-icons"
import AsyncStorage from "@react-native-async-storage/async-storage"

const SECONDARY_TEXT_COLOR = "#2F4B4E"
const MAIN_TEXT_COLOR = "#152223"

const ProfileItem = ({
  iconName,
  iconType,
  title,
  iconColor,
  backgroundColor,
  onPress,
}) => (
  <TouchableOpacity style={styles.itemContainer} onPress={onPress}>
    <View style={[styles.iconBackground, { backgroundColor }]}>
      {iconType === "Ionicons" && (
        <Ionicons name={iconName} size={24} color={iconColor} />
      )}
      {iconType === "MaterialIcons" && (
        <MaterialIcons name={iconName} size={24} color={iconColor} />
      )}
      {iconType === "FontAwesome5" && (
        <FontAwesome5 name={iconName} size={20} color={iconColor} />
      )}
      {iconType === "Feather" && (
        <Feather name={iconName} size={24} color={iconColor} />
      )}
    </View>

    <Text style={styles.itemTitle}>{title}</Text>
    <MaterialIcons name="keyboard-arrow-right" size={24} color="#999" />
  </TouchableOpacity>
)

export default function ProfileScreen({ navigation }) {
  const [userName, setUserName] = useState("User Name")
  const [userEmail, setUserEmail] = useState("user@example.com")

  useEffect(() => {
    // Placeholder: read stored user info if available
    setUserName("Loading...")
    setUserEmail("Loading...")
    const t = setTimeout(() => {
      setUserName("John Doe")
      setUserEmail("john@example.com")
    }, 600)
    return () => clearTimeout(t)
  }, [])

  const handleLogout = async () => {
    await AsyncStorage.removeItem("auth_token")
    navigation.reset({ index: 0, routes: [{ name: "Login" }] })
  }

  const goToOrderHistory = () => navigation.navigate("OrderHistory")

  return (
    <ScrollView style={styles.container}>
      <View style={styles.profileHeader}>
        <Text style={styles.title}>My Profile</Text>

        <View style={styles.imageContainer}>
          <Image
            source={{ uri: "https://i.ibb.co/L50n119/placeholder-profile.png" }}
            style={styles.profileImage}
          />
          <View style={styles.cameraIconContainer}>
            <MaterialIcons name="photo-camera" size={16} color="#fff" />
          </View>
        </View>

        <Text style={styles.userName}>{userName}</Text>
        <Text style={styles.userEmail}>{userEmail}</Text>
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Account</Text>

        <ProfileItem
          iconName="settings"
          iconType="Ionicons"
          title="Settings"
          iconColor="#fff"
          backgroundColor="#94A5A6"
        />

        <ProfileItem
          iconName="notifications-outline"
          iconType="Ionicons"
          title="Notifications"
          iconColor="#fff"
          backgroundColor="#98C0D4"
        />

        <ProfileItem
          iconName="history"
          iconType="MaterialIcons"
          title="Order History"
          iconColor="#fff"
          backgroundColor="#E6C894"
          onPress={goToOrderHistory}
        />
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>General</Text>

        <ProfileItem
          iconName="lock"
          iconType="FontAwesome5"
          title="Privacy & Policy"
          iconColor="#fff"
          backgroundColor="#A7C2E4"
        />

        <ProfileItem
          iconName="alert-triangle"
          iconType="Feather"
          title="Terms & Conditions"
          iconColor="#fff"
          backgroundColor="#F0C797"
        />
      </View>

      <View style={styles.section}>
        <TouchableOpacity style={styles.itemContainer} onPress={handleLogout}>
          <View style={[styles.iconBackground, { backgroundColor: "#F08080" }]}>
            <MaterialIcons name="logout" size={24} color="#fff" />
          </View>
          <Text style={styles.itemTitle}>Log Out</Text>
        </TouchableOpacity>
      </View>

      <View style={{ height: 50 }} />
    </ScrollView>
  )
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#fff", paddingTop: 40 },
  profileHeader: { alignItems: "center", paddingVertical: 20 },
  title: {
    fontSize: 20,
    fontWeight: "bold",
    marginBottom: 20,
    color: MAIN_TEXT_COLOR,
  },
  imageContainer: { position: "relative", marginBottom: 10 },
  profileImage: { width: 100, height: 100, borderRadius: 50 },
  cameraIconContainer: {
    position: "absolute",
    bottom: 0,
    right: 0,
    backgroundColor: "rgba(0,0,0,0.6)",
    borderRadius: 12,
    padding: 4,
    borderWidth: 2,
    borderColor: "#fff",
  },
  userName: {
    fontSize: 20,
    fontWeight: "600",
    color: MAIN_TEXT_COLOR,
    marginTop: 5,
  },
  userEmail: { fontSize: 14, color: SECONDARY_TEXT_COLOR },
  section: { paddingHorizontal: 20, marginTop: 15 },
  sectionTitle: {
    fontSize: 14,
    color: "#888",
    fontWeight: "500",
    marginBottom: 10,
    marginLeft: 5,
  },
  itemContainer: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: 12,
  },
  iconBackground: {
    width: 40,
    height: 40,
    borderRadius: 10,
    justifyContent: "center",
    alignItems: "center",
    marginRight: 15,
  },
  itemTitle: { flex: 1, fontSize: 16, color: MAIN_TEXT_COLOR },
})
