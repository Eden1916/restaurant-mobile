import { CartProvider } from "@/context/CartContext";
import { Stack } from "expo-router";

export default function RootLayout() {
  return (
    <CartProvider>
      <Stack>
        <Stack.Screen name="index" options={{ title: "Menu" }} />
        <Stack.Screen name="cart" options={{ title: "Your Cart" }} />
      </Stack>
    </CartProvider>
  );
}
