import { AuthProvider } from "@/context/AuthContext";
import { CartProvider } from "@/context/CartContext";
import { Stack } from "expo-router";

export default function RootLayout() {
  return (
    <AuthProvider>
      <CartProvider>
        <Stack>
          <Stack.Screen name="index" options={{ title: "Menu" }} />
          <Stack.Screen name="cart" options={{ title: "Your Cart" }} />
          <Stack.Screen name="login" options={{ title: "Sign In", headerBackTitle: "Back" }} />
          <Stack.Screen name="signup" options={{ title: "Create Account", headerBackTitle: "Back" }} />
        </Stack>
      </CartProvider>
    </AuthProvider>
  );
}
