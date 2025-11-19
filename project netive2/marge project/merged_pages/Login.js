import React, { useState } from "react"
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  KeyboardAvoidingView,
  Alert,
  ActivityIndicator,
  Platform,
  ToastAndroid,
} from "react-native"
import axios from "axios"
import AsyncStorage from "@react-native-async-storage/async-storage"
import { API_BASE } from "./config"

export default function AuthScreen({ navigation }) {
  const [activeTab, setActiveTab] = useState("signup")
  const [loading, setLoading] = useState(false)

  // Sign Up States
  const [name, setName] = useState("")
  const [lastname, setLastname] = useState("")
  const [username, setUsername] = useState("")
  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("")
  const [birthDate, setBirthDate] = useState("")
  const [address, setAddress] = useState("")

  // Sign In States
  const [loginEmail, setLoginEmail] = useState("")
  const [loginPassword, setLoginPassword] = useState("")

  // -------------------------------------------------------------------

  const toast = (msg) => {
    if (Platform.OS === "android") ToastAndroid.show(msg, ToastAndroid.LONG)
    else Alert.alert("Message", msg)
  }

  const handleSignUp = async () => {
    // FULL VALIDATION (new)
    if (
      !name ||
      !lastname ||
      !username ||
      !email ||
      !password ||
      !birthDate ||
      !address
    ) {
      return toast("جميع الحقول مطلوبة للتسجيل")
    }

    setLoading(true)
    try {
      // use API_BASE from config so emulator/device host is correct
      const res = await axios.post(`${API_BASE}/user/register`, {
        name,
        lastname,
        username,
        email,
        password,
        birthDate,
        address,
      })
      console.log({
        name,
        lastname,
        username,
        email,
        password,
        birthDate,
        address,
      })
      console.log("REGISTER RESPONSE:", res.data)

      const token = res.data?.token
      if (token) {
        await AsyncStorage.setItem("auth_token", token)
        toast("تم التسجيل بنجاح! 🎉")
        navigation.reset({ index: 0, routes: [{ name: "MainTabs" }] })
        return
      }

      toast(res.data?.message || "تم تسجيل المستخدم بنجاح")
      setActiveTab("signin")
    } catch (error) {
      console.log("REGISTER ERROR:", error.response?.data || error.message)
      const errMsg = error?.response?.data?.message || "فشل في التسجيل"
      toast(errMsg)
    } finally {
      setLoading(false)
    }
  }

  const handleSignIn = async () => {
    if (!loginEmail || !loginPassword) {
      return toast("يرجى إدخال البريد الإلكتروني وكلمة المرور")
    }

    setLoading(true)
    try {
      const res = await axios.post(`${API_BASE}/user/login`, {
        email: loginEmail,
        password: loginPassword,
      })

      console.log("LOGIN RESPONSE:", res.data)
      const token = res.data?.token
      if (token) {
        await AsyncStorage.setItem("auth_token", token)
        toast("تم تسجيل الدخول بنجاح")
        navigation.reset({ index: 0, routes: [{ name: "MainTabs" }] })
        return
      }

      toast(res.data?.message || "فشل تسجيل الدخول")
    } catch (error) {
      console.log("LOGIN ERROR:", error.response?.data || error.message)
      const errMsg = error?.response?.data?.message || "خطأ في تسجيل الدخول"
      toast(errMsg)
    } finally {
      setLoading(false)
    }
  }

  return (
    <KeyboardAvoidingView style={styles.container} behavior="padding">
      {/* Tabs */}
      <View style={styles.tabContainer}>
        <TouchableOpacity onPress={() => setActiveTab("signup")}>
          <Text
            style={[
              styles.tabText,
              activeTab === "signup" && styles.activeTab,
            ]}>
            Sign Up
          </Text>
        </TouchableOpacity>

        <TouchableOpacity onPress={() => setActiveTab("signin")}>
          <Text
            style={[
              styles.tabText,
              activeTab === "signin" && styles.activeTab,
            ]}>
            Sign In
          </Text>
        </TouchableOpacity>
      </View>

      {/* Sign Up Form */}
      {activeTab === "signup" && (
        <View style={styles.formContainer}>
          <TextInput
            style={styles.input}
            placeholder="First Name"
            value={name}
            onChangeText={setName}
          />
          <TextInput
            style={styles.input}
            placeholder="Last Name"
            value={lastname}
            onChangeText={setLastname}
          />
          <TextInput
            style={styles.input}
            placeholder="Username"
            value={username}
            onChangeText={setUsername}
          />
          <TextInput
            style={styles.input}
            placeholder="Email"
            value={email}
            onChangeText={setEmail}
            keyboardType="email-address"
          />
          <TextInput
            style={styles.input}
            placeholder="Password"
            value={password}
            onChangeText={setPassword}
            secureTextEntry
          />
          <TextInput
            style={styles.input}
            placeholder="Birth Date: YYYY-MM-DD"
            value={birthDate}
            onChangeText={setBirthDate}
          />
          <TextInput
            style={styles.input}
            placeholder="Address"
            value={address}
            onChangeText={setAddress}
          />

          <TouchableOpacity
            style={styles.button}
            onPress={handleSignUp}
            disabled={loading}>
            {loading ? (
              <ActivityIndicator color="#fff" />
            ) : (
              <Text style={styles.buttonText}>Sign-Up</Text>
            )}
          </TouchableOpacity>
        </View>
      )}

      {/* Sign In Form */}
      {activeTab === "signin" && (
        <View style={styles.formContainer}>
          <TextInput
            style={styles.input}
            placeholder="Email"
            value={loginEmail}
            onChangeText={setLoginEmail}
          />
          <TextInput
            style={styles.input}
            placeholder="Password"
            value={loginPassword}
            onChangeText={setLoginPassword}
            secureTextEntry
          />

          <TouchableOpacity
            style={styles.button}
            onPress={handleSignIn}
            disabled={loading}>
            {loading ? (
              <ActivityIndicator color="#fff" />
            ) : (
              <Text style={styles.buttonText}>Sign-In</Text>
            )}
          </TouchableOpacity>
        </View>
      )}
    </KeyboardAvoidingView>
  )
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#fff",
    justifyContent: "center",
    paddingHorizontal: 30,
  },
  tabContainer: {
    flexDirection: "row",
    justifyContent: "space-around",
    marginBottom: 25,
  },
  tabText: {
    fontSize: 18,
    color: "#999",
  },
  activeTab: {
    color: "#2F4B4E",
    fontWeight: "bold",
    borderBottomWidth: 2,
    borderBottomColor: "#2F4B4E",
    paddingBottom: 5,
  },
  formContainer: {
    width: "100%",
  },
  input: {
    borderWidth: 1,
    borderColor: "#ccc",
    borderRadius: 8,
    paddingHorizontal: 15,
    paddingVertical: 10,
    marginBottom: 15,
    fontSize: 16,
  },
  button: {
    backgroundColor: "#2F4B4E",
    paddingVertical: 12,
    borderRadius: 8,
    alignItems: "center",
    marginTop: 5,
  },
  buttonText: {
    color: "#fff",
    fontSize: 16,
    fontWeight: "bold",
  },
})
