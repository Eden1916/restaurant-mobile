import { useAuth } from "@/context/AuthContext";
import { useCart, type MenuItem } from "@/context/CartContext";
import { getImageUrl } from "@/utils/images";
import { useRouter } from "expo-router";
import { useState } from "react";
import {
  ActivityIndicator,
  FlatList,
  Image,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

export default function MenuScreen() {
  const { menuList, menuLoading, menuError, retryMenu, cart } = useCart();
  const { user } = useAuth();
  const router = useRouter();
  const { bottom } = useSafeAreaInsets();

  const [selectedCategory, setSelectedCategory] = useState("All");

  if (menuLoading) {
    return (
      <View style={styles.box}>
        <Text style={styles.loading}>This may take a while</Text>
        <ActivityIndicator size="small" color="#954" />
      </View>
    );
  }

  if (menuError) {
    return (
      <View style={styles.box}>
        <Text style={styles.error}>Unable to display menu</Text>
        <Pressable style={styles.button} onPress={retryMenu}>
          <Text>Retry</Text>
        </Pressable>
      </View>
    );
  }

  const categories = ["All", ...Array.from(new Set(menuList.map((m) => m.category_name)))];

  const visibleItems =
    selectedCategory === "All"
      ? menuList
      : menuList.filter((m) => m.category_name === selectedCategory);

  const cartItemCount = Object.values(cart).reduce((s, q) => s + q, 0);
  const cartValue = Object.entries(cart).reduce((s, [id, qty]) => {
    const item = menuList.find((m) => String(m.id) === String(id));
    return s + (item ? item.price * qty : 0);
  }, 0);

  // Tab bar height: safe area bottom + 60px tab bar
  const tabBarHeight = bottom + 60;

  return (
    <View style={styles.main}>
      {/* Chips row — fixed above the list, never scrolls */}
      <View style={styles.chipsBar}>
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.chipsScroll}
        >
          {categories.map((category) => {
            const isSelected = category === selectedCategory;
            return (
              <Pressable
                key={category}
                style={[styles.chip, isSelected && styles.chipSelected]}
                onPress={() => setSelectedCategory(category)}
              >
                <Text style={[styles.chipText, isSelected && styles.chipTextSelected]}>
                  {category}
                </Text>
              </Pressable>
            );
          })}
        </ScrollView>
      </View>

      <FlatList
        data={visibleItems}
        keyExtractor={(item) => String(item.id)}
        style={styles.list}
        contentContainerStyle={{ paddingBottom: tabBarHeight + 70 }}
        ListHeaderComponent={
          <View style={styles.header}>
            <Text style={styles.title}>Liyu Restaurant</Text>
            <Text style={styles.subtitle}>Authentic Ethiopian Cuisine</Text>
            {user ? (
              <Text style={styles.greeting}>Hi, {user.username} 👋</Text>
            ) : null}
          </View>
        }
        renderItem={({ item }: { item: MenuItem }) => {
          const photo = getImageUrl(item.image_url);
          return (
            <Pressable
              style={item.is_available === false ? styles.notAvailable : undefined}
              onPress={() => router.push({ pathname: "/dish/[id]", params: { id: item.id } })}
            >
              <View style={styles.card}>
                {photo ? (
                  <Image source={{ uri: photo }} style={styles.menuImage} />
                ) : (
                  <View style={[styles.menuImage, styles.noImage]}>
                    <Text style={styles.noImageText}>No image</Text>
                  </View>
                )}
                <View style={styles.info}>
                  <Text style={styles.menuName}>{item.name}</Text>
                  <Text style={styles.description} numberOfLines={2}>
                    {item.description}
                  </Text>
                  <Text style={styles.price}>{item.price} ETB</Text>
                  <Pressable
                    style={styles.order}
                    onPress={() =>
                      router.push({ pathname: "/dish/[id]", params: { id: item.id } })
                    }
                  >
                    <Text style={styles.orderText}>
                      {cart[String(item.id)]
                        ? `In cart (${cart[String(item.id)]})`
                        : "View Details"}
                    </Text>
                  </Pressable>
                </View>
              </View>
            </Pressable>
          );
        }}
      />

      {/* Floating cart bar */}
      {cartItemCount > 0 && (
        <Pressable
          style={[styles.cartBar, { bottom: tabBarHeight }]}
          onPress={() => router.push("/cart")}
        >
          <Text style={styles.cartBarText}>
            🛒{"  "}View cart · {cartItemCount} items · {cartValue} ETB
          </Text>
        </Pressable>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  main: { flex: 1, backgroundColor: "rgb(183, 181, 182)" },
  box: {
    flex: 1,
    backgroundColor: "rgb(183, 181, 182)",
    justifyContent: "center",
    alignItems: "center",
  },
  loading: { color: "#450a03" },
  error: { color: "#900", textAlign: "center" },
  button: { backgroundColor: "#9e5104", borderRadius: 5, margin: 7, padding: 5 },
  chipsBar: {
    backgroundColor: "rgb(58, 18, 2)",
    paddingVertical: 8,
  },
  chipsScroll: { paddingHorizontal: 6 },
  chip: {
    backgroundColor: "rgba(255,255,255,0.15)",
    paddingHorizontal: 14,
    paddingVertical: 7,
    marginHorizontal: 4,
    borderRadius: 20,
    justifyContent: "center",
    alignItems: "center",
  },
  chipSelected: { backgroundColor: "white" },
  chipText: { color: "white", fontWeight: "bold" },
  chipTextSelected: { color: "rgb(58, 18, 2)" },
  list: { flex: 1 },
  header: { paddingTop: 12, paddingBottom: 8, alignItems: "center" },
  title: { color: "#450a05", fontWeight: "bold", fontSize: 26, textAlign: "center" },
  subtitle: { color: "#666", textAlign: "center", fontSize: 14 },
  greeting: { color: "#464545", fontSize: 13, marginTop: 4 },
  card: {
    backgroundColor: "white",
    justifyContent: "space-between",
    flexDirection: "row",
    padding: 10,
    marginBottom: 5,
    marginHorizontal: 8,
    elevation: 2,
    borderRadius: 10,
  },
  info: { flex: 1 },
  notAvailable: { backgroundColor: "rgb(144, 144, 145)" },
  menuName: { flex: 1, fontWeight: "bold", fontSize: 18, textAlign: "center" },
  menuImage: { width: 150, height: 100, borderRadius: 5, resizeMode: "cover" },
  noImage: { backgroundColor: "rgba(152, 153, 152, 0.2)", justifyContent: "center" },
  noImageText: { textAlign: "center", color: "rgb(109, 107, 109)" },
  description: { color: "#3a3939", textAlign: "center", flex: 1 },
  price: { textAlign: "center", fontWeight: "bold", color: "rgb(60, 3, 3)" },
  order: {
    alignItems: "center",
    backgroundColor: "rgb(219, 127, 46)",
    borderRadius: 5,
    alignSelf: "center",
    paddingHorizontal: 6,
    marginTop: 10,
  },
  orderText: { color: "white", fontWeight: "bold" },
  cartBar: {
    position: "absolute",
    left: 16,
    right: 16,
    backgroundColor: "rgb(100, 35, 5)",
    borderRadius: 12,
    padding: 14,
    elevation: 6,
    alignItems: "center",
  },
  cartBarText: { color: "white", fontWeight: "bold", fontSize: 15 },
});
