import * as React from "react"
import { View, Text, TouchableOpacity, StyleSheet } from "react-native"
import { THEME } from "./theme"

export default function ProfileScreen({ navigation }) {
  return (
    <View style={styles.container}>
      <Text style={styles.title}>Profile</Text>

      <TouchableOpacity
        style={styles.row}
        onPress={() => navigation.navigate("OrderHistory")}>
        <Text style={styles.rowText}>Order History</Text>
      </TouchableOpacity>
    </View>
  )
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 20, backgroundColor: THEME.colors.lightGray },
  title: { fontSize: 24, fontWeight: "700", marginBottom: 16 },
  row: { backgroundColor: THEME.colors.white, padding: 12, borderRadius: 10 },
  rowText: { fontSize: 16, fontWeight: "600", color: THEME.colors.deep },
})
