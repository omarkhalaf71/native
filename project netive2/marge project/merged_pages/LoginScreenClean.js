// import React, { useState } from "react"
// import {
//   View,
//   Text,
//   TextInput,
//   TouchableOpacity,
//   StyleSheet,
//   Alert,
// } from "react-native"
// import AsyncStorage from "@react-native-async-storage/async-storage"

// export default function LoginScreen({ navigation }) {
//   const [username, setUsername] = useState("")
//   const [password, setPassword] = useState("")

//   const handleLogin = async () => {
//     if (!username || !password) {
//       Alert.alert("Error", "Please enter username and password")
//       return
//     }
//     try {
//       await AsyncStorage.setItem("auth_token", "mock-token-123")
//       navigation.reset({ index: 0, routes: [{ name: "MainTabs" }] })
//     } catch (e) {
//       console.warn("AsyncStorage error", e)
//       Alert.alert("Error", "Failed to save token")
//     }
//   }

//   return (
//     <View style={styles.container}>
//       <Text style={styles.title}>Login</Text>
//       <TextInput
//         placeholder="Username"
//         value={username}
//         onChangeText={setUsername}
//         style={styles.input}
//         autoCapitalize="none"
//       />
//       <TextInput
//         placeholder="Password"
//         value={password}
//         onChangeText={setPassword}
//         secureTextEntry
//         style={styles.input}
//       />
//       <TouchableOpacity style={styles.button} onPress={handleLogin}>
//         <Text style={styles.buttonText}>Log in</Text>
//       </TouchableOpacity>
//     </View>
//   )
// }

// const styles = StyleSheet.create({
//   container: {
//     flex: 1,
//     justifyContent: "center",
//     padding: 20,
//     backgroundColor: "#F0F0F0",
//   },
//   title: {
//     fontSize: 28,
//     fontWeight: "700",
//     marginBottom: 20,
//     textAlign: "center",
//   },
//   input: {
//     backgroundColor: "#fff",
//     padding: 12,
//     borderRadius: 8,
//     marginBottom: 12,
//   },
//   button: {
//     backgroundColor: "#2F4B4E",
//     padding: 14,
//     borderRadius: 10,
//     alignItems: "center",
//   },
//   buttonText: { color: "#fff", fontWeight: "700" },
// })
