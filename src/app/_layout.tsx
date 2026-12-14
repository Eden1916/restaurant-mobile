import { AuthProvider } from "@/context/AuthContext";
import { CartProvider } from "@/context/CartContext";
import { Stack } from "expo-router";

export default function RootLayout() {
  return (
    <AuthProvider>
      <CartProvider>
        <Stack>
          <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
          <Stack.Screen name="cart" options={{ title: "Your Cart" }} />
          <Stack.Screen name="dish/[id]" options={{ headerShown: false }} />
          <Stack.Screen name="login" options={{ title: "Sign In" }} />
          <Stack.Screen name="signup" options={{ title: "Create Account" }} />
        </Stack>
      </CartProvider>
    </AuthProvider>
  );
}
