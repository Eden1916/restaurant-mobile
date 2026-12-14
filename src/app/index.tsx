import { useAuth } from '@/context/AuthContext';
import { useCart } from '@/context/CartContext';
import { getImageUrl } from '@/utils/images';
import { useRouter } from 'expo-router';
import { ActivityIndicator, FlatList, Image, Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import { useSafeAreaInsets } from 'react-native-safe-area-context';

export default function Index() {
  const { menuList, menuLoading, menuError, retryMenu, cart } = useCart();
  const { user, logout } = useAuth();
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
  const { bottom } = useSafeAreaInsets();

  return <MenuList menuList={menuList} cart={cart} cartTotal={cartTotal} categories={categories} router={router} user={user} logout={logout} bottomInset={bottom} />;
}

import type { AuthUser } from "@/context/AuthContext";
import type { MenuItem } from "@/context/CartContext";
import { useState } from "react";

function MenuList({
  menuList,
  cart,
  cartTotal,
  categories,
  router,
  user,
  logout,
  bottomInset,
}: {
  menuList: MenuItem[];
  cart: Record<string, number>;
  cartTotal: number;
  categories: string[];
  router: ReturnType<typeof useRouter>;
  user: AuthUser | null;
  logout: () => Promise<void>;
  bottomInset: number;
}) {
  const [selectedCategory, setSelectedCategory] = useState("All");

  const visibleItems =
    selectedCategory === "All"
      ? menuList
      : menuList.filter((m) => m.category_name === selectedCategory);

  const barHeight = 56 + bottomInset;

  return (
    <View style={styles.main}>
      <Text style={styles.title}>Liyu Restaurant</Text>
      <Text style={styles.subtitle}>Authentic Ethiopian Cuisine</Text>
      {/* Auth row — shows name + logout when signed in, sign-in link when not */}
      <View style={styles.authRow}>
        {user ? (
          <>
            <Text style={styles.authName}>👤 {user.username}</Text>
            <Pressable onPress={logout}>
              <Text style={styles.authLink}>Sign out</Text>
            </Pressable>
          </>
        ) : (
          <>
            <Pressable onPress={() => router.push("/login")}>
              <Text style={styles.authLink}>Sign in</Text>
            </Pressable>
            <Pressable onPress={() => router.push("/signup")}>
              <Text style={styles.authSignup}>Sign up</Text>
            </Pressable>
          </>
        )}
      </View>
      {cartTotal > 0 && (
        <Pressable onPress={() => router.push("/cart")}>
          <Text style={styles.cartBadge}>🛒 Cart: {cartTotal} — View →</Text>
        </Pressable>
      )}

      <FlatList
        data={visibleItems}
        keyExtractor={(item) => item.id.toString()}
        contentContainerStyle={{ paddingBottom: barHeight }}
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

      {/* Category bar pinned to the bottom */}
      <View style={[styles.categoryBar, { paddingBottom: bottomInset }]}>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.categoryScroll}>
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
    </View>
  );
}

const styles = StyleSheet.create({
  box: { flex: 1, backgroundColor: "rgb(183, 181, 182)", justifyContent: "center", alignItems: "center" },
  main: { flex: 1, backgroundColor: "rgb(183, 181, 182)" },
  title: { color: "#450a05", fontWeight: "bold", fontSize: 28, textAlign: "center" },
  subtitle: { color: "#464545", textAlign: "center" },
  buttons: { flexDirection: "row" },
  categoryBar: { position: "absolute", bottom: 0, left: 0, right: 0, backgroundColor: "rgb(58, 18, 2)", paddingTop: 8, elevation: 8 },
  categoryScroll: { paddingHorizontal: 6 },
  categories: { backgroundColor: "rgba(255,255,255,0.15)", paddingHorizontal: 14, paddingVertical: 7, marginHorizontal: 4, borderRadius: 20, justifyContent: "center", alignItems: "center" },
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
  categoriesSelected: { backgroundColor: "white" },
  categoriesText: { color: "white", fontWeight: "bold" },
  categoriesSelectedText: { color: "rgb(58, 18, 2)" },
  authRow: { flexDirection: "row", justifyContent: "flex-end", alignItems: "center", paddingHorizontal: 10, paddingVertical: 6, gap: 8 },
  authName: { fontSize: 13, color: "#333" },
  authLink: { fontSize: 14, color: "rgb(100, 35, 5)", fontWeight: "bold", backgroundColor: "white", paddingHorizontal: 14, paddingVertical: 6, borderRadius: 20, overflow: "hidden" },
  authSignup: { fontSize: 14, color: "white", fontWeight: "bold", backgroundColor: "rgb(100, 35, 5)", paddingHorizontal: 14, paddingVertical: 6, borderRadius: 20, overflow: "hidden" },
});
