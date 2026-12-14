import { menuItems } from "@/types";
import { getImageUrl } from "@/utils/images";
import { Stack, useLocalSearchParams } from "expo-router";
import { useEffect, useState } from "react";
import { ActivityIndicator, Alert, Image, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
export default function DishDetail(){

    const [dish, setDish] = useState<menuItems | null>(null)
    const [error, setError] = useState("")
    const [loading, setLoading] = useState(true)
    const {id} = useLocalSearchParams()

    useEffect(()=>{theDish()}, [])

    function theDish(){
        fetch(`${process.env.EXPO_PUBLIC_API_URL}/menu/${id}`)
        .then((r)=>r.json())
        .then((d)=> {
            setDish(d)
        }).catch((err)=>{
            setError("menu item not available")
                console.log(err.message)
            
        })
        .finally(()=> setLoading(false))
    }

    function handleRetry(){
  setLoading(true)
  setError("")
  theDish()
}

    if(loading){
  return(
    <View style={styles.box}>
      <Text style={styles.loading}>This may take a while</Text>
      <ActivityIndicator size="small" color="#954"></ActivityIndicator></View>
  )
}
else if(error) {
  return(
    <View style={styles.box}>
      <Text style={styles.error}>unable to display menu</Text>
      <Pressable style = {styles.button} onPress={handleRetry}><Text>Retry</Text></Pressable>
    </View>
  )
}

if (!dish) {
  return (
    <View style={styles.box}>
      <Text style={styles.error}>Dish details unavailable</Text>
    </View>
  )
}

const image = getImageUrl(dish.image_url)

return (
  <>
  <Stack.Screen options={{title:dish.name}}/>
  <ScrollView style={styles.container}>
    {image ?(
        <Image source={{ uri: image }} style={styles.image} />)
        :
        (
        <View style={[styles.image, styles.noImage]}>
            <Text style={styles.noImageText}>No image available</Text>
        </View>
                )
}
    <Text style={styles.title}>{dish.name}</Text>
    <Text style={styles.category}>{dish.category_name}</Text>
    <Text style={styles.description}>{dish.description}</Text>
    <Text style={styles.price}>{dish.price} ETB</Text>
    <Pressable style={[styles.order, dish.is_available === false && styles.notAvalable]} onPress={()=>{Alert.alert("Cart coming soon...")}}>
      <Text>
        Order Now
      </Text>
    </Pressable>
    
  </ScrollView>
  </>
)
}
const styles = StyleSheet.create({
    box:{flex:1, backgroundColor:"rgb(183, 181, 182)", justifyContent:"center", alignItems:"center"},
    loading: {color:"#450a03"},
    error: {color:"#900", textAlign:"center"},
    button: { backgroundColor:"#9e5104", borderRadius:5, margin:7, padding:5, textAlign:"center"},
    image: {width:"100%", height:250, borderRadius:5, resizeMode:"cover"},
    noImage:{backgroundColor:"rgba(152, 153, 152, 0.2)", justifyContent:"center"},
    noImageText:{textAlign:"center", color:"rgb(109, 107, 109)"},
    container: { padding:10},
    title: {fontWeight:"bold", textAlign:"center", fontSize:25, margin:3, color:"rgb(97, 5, 5)"},
    category: {textAlign:"center", fontWeight:"bold"},
    description: {textAlign:"center", margin:3},
    price:{textAlign: "center", fontWeight:"bold", color:"rgb(111, 30, 30)", margin:3},
    order: {alignItems:"center", backgroundColor:"rgb(196, 94, 5)", color:"white", borderRadius:5, alignSelf:"center", paddingHorizontal:20, paddingVertical:6, marginTop:10 },
    notAvalable: {backgroundColor:"rgb(151, 150, 150)"}
})