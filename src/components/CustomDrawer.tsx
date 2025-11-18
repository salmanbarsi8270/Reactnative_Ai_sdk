import React, { useRef, useEffect } from "react";
import { View, Text, TouchableOpacity, Animated, Dimensions } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import Icon from "react-native-vector-icons/Feather";
import { LinearGradient } from 'expo-linear-gradient';

const screenWidth = Dimensions.get("window").width;

export default function CustomDrawer({ visible, onClose, }: any) {
  const slideAnim = useRef(new Animated.Value(-screenWidth)).current;


  useEffect(() => {
    Animated.timing(slideAnim, { toValue: visible ? 0 : -screenWidth, duration: 300, useNativeDriver: false,}).start();
  }, [visible]);

  return (
    <>
      {/* Overlay */}
      {visible && (
        <TouchableOpacity onPress={onClose} activeOpacity={1} className="absolute inset-0 bg-black/60 z-40" />
      )}

      {/* Drawer */}
      <Animated.View style={{ transform: [{ translateX: slideAnim }] }} className="absolute top-0 left-0 h-[103vh] w-[85%] z-50">
        <LinearGradient colors={["#1E293B", "#0F172A"]} className="flex-1 rounded-r-3xl" >
          <SafeAreaView className="flex-1 px-6">
            {/* Header */}
            <View className="py-8 flex-row justify-between items-center">
              <View>
                <Text className="text-white text-3xl font-bold">Historys</Text>
                <Text className="text-gray-400 text-sm mt-1">Recent Historys</Text>
              </View>
              <TouchableOpacity onPress={onClose} className="w-11 h-11 bg-white/10 rounded-xl items-center justify-center active:bg-white/20">
                <Icon name="x" size={24} color="#fff" />
              </TouchableOpacity>
            </View>

            {/* Menu Items */}
            <View className="flex-1">
              <View className="bg-gray-500/20 p-4 rounded-lg mb-4">
                <Text className="text-white font-bold">What is Python, how to learn python...?</Text>
              </View>
              <View className="bg-gray-500/20 p-4 rounded-lg mb-4">
                <Text className="text-white font-bold">Hellow World</Text>
              </View>
            </View>

            {/* Logout */}
            <View className="pb-6 pt-4 border-t border-white/10">
              <TouchableOpacity onPress={() => { console.log("Logout pressed"); onClose();}} activeOpacity={0.8}>
                <View className="flex-row justify-center items-center bg-purple-600 p-4 rounded-xl">
                  <View className="w-10 h-10 bg-white/20 items-center justify-center mr-3 overflow-hidden rounded-2xl">
                    <Icon name="log-out" size={20} color="#fff" />
                  </View>
                  <Text className="text-white text-base font-bold">Logout</Text>
                </View>
              </TouchableOpacity>
            </View>
          </SafeAreaView>
        </LinearGradient>
      </Animated.View>
    </>
  );
}