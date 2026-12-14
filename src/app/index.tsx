import { useCart } from '@/context/CartContext';
import { getImageUrl } from '@/utils/images';
import { useRouter } from 'expo-router';
import { ActivityIndicator, FlatList, Image, Pressable, ScrollView, StyleSheet, Text, View } from "react-native";

export default function Index() {
  const { menuList, menuLoading, menuError, retryMenu, cart } = useCart();
  const router = useRouter();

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

  const cartTotal = Object.values(cart).reduce((sum: number, qty: number) => sum + qty, 0);

  return <MenuList menuList={menuList} cart={cart} cartTotal={cartTotal} categories={categories} router={router} />;
}

// Separated so we can use useState for selectedCategory without re-running
// the loading/error checks on every render.
import type { MenuItem } from "@/context/CartContext";
import { useState } from "react";

function MenuList({
  menuList,
  cart,
  cartTotal,
  categories,
  router,
}: {
  menuList: MenuItem[];
  cart: Record<string, number>;
  cartTotal: number;
  categories: string[];
  router: ReturnType<typeof useRouter>;
}) {
  const [selectedCategory, setSelectedCategory] = useState("All");

  const visibleItems =
    selectedCategory === "All"
      ? menuList
      : menuList.filter((m) => m.category_name === selectedCategory);

  return (
    <View style={styles.main}>
      <Text style={styles.title}>Liyu Restaurant</Text>
      <Text style={styles.subtitle}>Authentic Ethiopian Cuisine</Text>

      {cartTotal > 0 && (
        <Pressable onPress={() => router.push("/cart")}>
          <Text style={styles.cartBadge}>🛒 Cart: {cartTotal} — View →</Text>
        </Pressable>
      )}

      <View style={styles.buttons}>
        <ScrollView horizontal showsHorizontalScrollIndicator={false}>
          {categories.map((category) => {
            const isSelected = category === selectedCategory;
            return (
              <Pressable
                key={category}
                style={[styles.categories, isSelected && styles.categoriesSelected]}
                onPress={() => setSelectedCategory(category)}
              >
                <Text style={[styles.categoriesText, isSelected && styles.categoriesSelectedText]}>
                  {category}
                </Text>
              </Pressable>
            );
          })}
        </ScrollView>
      </View>

      <FlatList
        data={visibleItems}
        keyExtractor={(item) => item.id.toString()}
        renderItem={({ item }) => {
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
                  <Text style={styles.description} numberOfLines={2}>{item.description}</Text>
                  <Text style={styles.price}>{item.price} ETB</Text>
                  <Pressable
                    style={styles.order}
                    onPress={() => router.push({ pathname: "/dish/[id]", params: { id: item.id } })}
                  >
                    <Text style={styles.orderText}>
                      {cart[String(item.id)] ? `In cart (${cart[String(item.id)]})` : "View Details"}
                    </Text>
                  </Pressable>
                </View>
              </View>
            </Pressable>
          );
        }}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  box: { flex: 1, backgroundColor: "rgb(183, 181, 182)", justifyContent: "center", alignItems: "center" },
  main: { flex: 1, backgroundColor: "rgb(183, 181, 182)" },
  title: { color: "#450a05", fontWeight: "bold", fontSize: 28, textAlign: "center" },
  subtitle: { color: "#464545", textAlign: "center" },
  buttons: { flexDirection: "row" },
  categories: { backgroundColor: "rgb(100, 35, 5)", padding: 5, margin: 5, borderRadius: 5, justifyContent: "center", alignItems: "center" },
  button: { backgroundColor: "#9e5104", borderRadius: 5, margin: 7, padding: 5 },
  loading: { color: "#450a03" },
  error: { color: "#900", textAlign: "center" },
  card: { backgroundColor: "white", justifyContent: "space-between", flexDirection: "row", padding: 10, marginBottom: 5, elevation: 2, borderRadius: 10 },
  info: { flex: 1 },
  notAvailable: { backgroundColor: "rgb(144, 144, 145)" },
  menuName: { flex: 1, fontWeight: "bold", fontSize: 18, textAlign: "center" },
  menuImage: { width: 150, height: 100, borderRadius: 5, resizeMode: "cover" },
  noImage: { backgroundColor: "rgba(152, 153, 152, 0.2)", justifyContent: "center" },
  noImageText: { textAlign: "center", color: "rgb(109, 107, 109)" },
  description: { color: "#3a3939", textAlign: "center", flex: 1 },
  price: { textAlign: "center", fontWeight: "bold", color: "rgb(60, 3, 3)" },
  order: { alignItems: "center", backgroundColor: "rgb(219, 127, 46)", borderRadius: 5, alignSelf: "center", paddingHorizontal: 6, marginTop: 10 },
  orderText: { color: "white", fontWeight: "bold" },
  cartBadge: { textAlign: "center", color: "white", backgroundColor: "rgb(100, 35, 5)", alignSelf: "center", paddingHorizontal: 12, paddingVertical: 3, borderRadius: 12, marginBottom: 4, fontWeight: "bold" },
  categoriesSelected: { backgroundColor: "rgb(127, 44, 5)" },
  categoriesText: { color: "white", fontWeight: "bold" },
  categoriesSelectedText: { color: "black" },
});
