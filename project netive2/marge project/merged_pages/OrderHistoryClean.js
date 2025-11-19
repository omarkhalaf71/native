import React, { useEffect, useState } from "react"
import {
  View,
  Text,
  FlatList,
  StyleSheet,
  ActivityIndicator,
} from "react-native"
import axios from "axios"
import { API_BASE } from "./config"

export default function OrderHistoryClean() {
  const [orders, setOrders] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    let mounted = true
    axios
      .get(`${API_BASE}/order`)
      .then((res) => {
        if (mounted) setOrders(res.data || [])
      })
      .catch((err) => console.warn("Orders fetch error", err.message))
      .finally(() => mounted && setLoading(false))
    return () => (mounted = false)
  }, [])

  if (loading)
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" color="#2F4B4E" />
      </View>
    )

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Order History</Text>
      <FlatList
        data={
          orders.length
            ? orders
            : [{ id: "1", date: "2025-11-01", total: 120.5 }]
        }
        keyExtractor={(i) => i.id?.toString() || Math.random().toString()}
        renderItem={({ item }) => (
          <View style={styles.row}>
            <Text style={styles.rowText}>
              Order #{item.id || item.orderNumber}
            </Text>
            <Text style={styles.rowText}>{item.date || item.createdAt}</Text>
            <Text style={styles.rowText}>
              ${(item.total || item.amount || 0).toFixed(2)}
            </Text>
          </View>
        )}
      />
    </View>
  )
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 16, backgroundColor: "#F0F0F0" },
  title: { fontSize: 22, fontWeight: "700", marginBottom: 12 },
  row: {
    flexDirection: "row",
    justifyContent: "space-between",
    padding: 12,
    backgroundColor: "#fff",
    borderRadius: 8,
    marginBottom: 8,
  },
  rowText: { fontSize: 14 },
  center: { flex: 1, justifyContent: "center", alignItems: "center" },
})
