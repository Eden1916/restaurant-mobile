import { useAuth } from "@/context/AuthContext";
import { useCart, type MenuItem } from "@/context/CartContext";
import { getImageUrl } from "@/utils/images";
import { useRouter } from "expo-router";
import { useState } from "react";
import { ActivityIndicator, Alert, FlatList, Image, Linking, Pressable, StyleSheet, Text, View } from "react-native";

type CartLine = {
  item: MenuItem;
  qty: number;
  lineTotal: number;
};

export default function CartScreen() {
  const { cart, menuList, addToCart, removeFromCart, clearCart } = useCart();
  const { user, token, logout } = useAuth();
  const router = useRouter();
  const [placing, setPlacing] = useState(false);

  const lines: CartLine[] = Object.entries(cart)
    .map(([id, qty]) => {
      const item = menuList.find((m) => String(m.id) === String(id));
      if (!item) return null;
      return { item, qty, lineTotal: item.price * qty };
    })
    .filter((line): line is CartLine => line !== null);

  const orderTotal = lines.reduce((sum, l) => sum + l.lineTotal, 0);

  async function handlePlaceOrder() {
    // Step 6 — guard: send unauthenticated users to login, remembering they came from /cart
    if (!user || !token) {
      router.push({ pathname: "/login", params: { redirect: "/cart" } });
      return;
    }

    setPlacing(true);
    try {
      const res = await fetch(`${process.env.EXPO_PUBLIC_API_URL}/orders`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          total_amount: orderTotal,
          order_type: "dine_in",
          items: lines.map((l) => ({
            menu_item_id: l.item.id,
            quantity: l.qty,
            price: l.item.price,
          })),
        }),
      });

      if (res.status === 401) {
        await logout();
        router.replace({ pathname: "/login", params: { redirect: "/cart" } });
        return;
      }

      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        throw new Error(data.error ?? data.message ?? "Order failed. Please try again.");
      }

      const data = await res.json();
      clearCart();

      if (data.checkout_url) {
        // Open the Chapa payment page in the device browser
        Linking.openURL(data.checkout_url);
        Alert.alert(
          "Complete your payment",
          "A payment page has been opened in your browser. Come back once you've paid.",
          [{ text: "OK", onPress: () => router.replace("/") }]
        );
      } else {
        Alert.alert(
          "Order placed! 🎉",
          `Your order of ${orderTotal} ETB has been received.`,
          [{ text: "OK", onPress: () => router.replace("/") }]
        );
      }
    } catch (e: unknown) {
      Alert.alert("Error", e instanceof Error ? e.message : "Something went wrong.");
    } finally {
      setPlacing(false);
    }
  }

  if (lines.length === 0) {
    return (
      <View style={styles.empty}>
        <Text style={styles.emptyText}>Your cart is empty</Text>
        <Pressable style={styles.btn} onPress={() => router.replace("/")}>
          <Text style={styles.btnText}>Browse the menu</Text>
        </Pressable>
      </View>
    );
  }

  return (
    <View style={styles.screen}>
      <FlatList
        data={lines}
        keyExtractor={(l) => l.item.id}
        contentContainerStyle={styles.list}
        renderItem={({ item: line }) => {
          const photo = getImageUrl(line.item.image_url);
          return (
            <View style={styles.row}>
              {photo ? (
                <Image source={{ uri: photo }} style={styles.thumb} />
              ) : (
                <View style={[styles.thumb, styles.noThumb]}>
                  <Text style={styles.noThumbText}>No image</Text>
                </View>
              )}
              <View style={styles.rowInfo}>
                <Text style={styles.itemName}>{line.item.name}</Text>
                <Text style={styles.itemPrice}>{line.item.price} ETB each</Text>
                <View style={styles.qtyRow}>
                  <Pressable
                    style={[styles.qtyBtn, line.qty === 0 && styles.qtyBtnDisabled]}
                    onPress={() => removeFromCart(line.item.id)}
                    disabled={line.qty === 0}
                  >
                    <Text style={styles.qtyBtnText}>−</Text>
                  </Pressable>
                  <Text style={styles.qtyCount}>{line.qty}</Text>
                  <Pressable style={styles.qtyBtn} onPress={() => addToCart(line.item.id)}>
                    <Text style={styles.qtyBtnText}>+</Text>
                  </Pressable>
                </View>
              </View>
              <Text style={styles.lineTotal}>{line.lineTotal} ETB</Text>
            </View>
          );
        }}
      />

      <View style={styles.footer}>
        {user && <Text style={styles.signedIn}>Signed in as {user.username}</Text>}
        <Text style={styles.total}>Total: {orderTotal} ETB</Text>
        <Pressable
          style={[styles.placeBtn, placing && styles.placeBtnDisabled]}
          onPress={handlePlaceOrder}
          disabled={placing}
        >
          {placing
            ? <ActivityIndicator color="white" />
            : <Text style={styles.placeBtnText}>
                {user ? "Place Order" : "Sign in to Place Order"}
              </Text>}
        </Pressable>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: "rgb(183, 181, 182)" },
  empty: { flex: 1, backgroundColor: "rgb(183, 181, 182)", justifyContent: "center", alignItems: "center", gap: 16 },
  emptyText: { fontSize: 18, color: "#464545", fontWeight: "bold" },
  btn: { backgroundColor: "rgb(100, 35, 5)", paddingHorizontal: 20, paddingVertical: 10, borderRadius: 8 },
  btnText: { color: "white", fontWeight: "bold" },
  list: { padding: 10, paddingBottom: 180 },
  row: { flexDirection: "row", alignItems: "center", backgroundColor: "white", borderRadius: 10, marginBottom: 8, padding: 10, elevation: 2 },
  thumb: { width: 70, height: 70, borderRadius: 6, resizeMode: "cover", marginRight: 10 },
  noThumb: { backgroundColor: "rgba(152, 153, 152, 0.2)", justifyContent: "center", alignItems: "center" },
  noThumbText: { fontSize: 10, color: "rgb(109, 107, 109)", textAlign: "center" },
  rowInfo: { flex: 1 },
  itemName: { fontWeight: "bold", fontSize: 15, color: "rgb(97, 5, 5)", marginBottom: 2 },
  itemPrice: { color: "#555", fontSize: 13, marginBottom: 6 },
  qtyRow: { flexDirection: "row", alignItems: "center", gap: 12 },
  qtyBtn: { backgroundColor: "rgb(196, 94, 5)", width: 32, height: 32, borderRadius: 16, alignItems: "center", justifyContent: "center" },
  qtyBtnDisabled: { backgroundColor: "rgb(190, 190, 190)" },
  qtyBtnText: { color: "white", fontSize: 18, fontWeight: "bold", lineHeight: 22 },
  qtyCount: { fontSize: 16, fontWeight: "bold", minWidth: 24, textAlign: "center", color: "rgb(97, 5, 5)" },
  lineTotal: { fontWeight: "bold", color: "rgb(60, 3, 3)", fontSize: 14, marginLeft: 8, minWidth: 70, textAlign: "right" },
  footer: { position: "absolute", bottom: 0, left: 0, right: 0, backgroundColor: "white", padding: 16, borderTopWidth: 1, borderTopColor: "rgb(220, 220, 220)", gap: 8, elevation: 8 },
  signedIn: { textAlign: "center", fontSize: 12, color: "#666" },
  total: { textAlign: "center", fontSize: 18, fontWeight: "bold", color: "rgb(97, 5, 5)" },
  placeBtn: { backgroundColor: "rgb(100, 35, 5)", paddingVertical: 12, borderRadius: 8, alignItems: "center" },
  placeBtnDisabled: { opacity: 0.6 },
  placeBtnText: { color: "white", fontWeight: "bold", fontSize: 16 },
});
