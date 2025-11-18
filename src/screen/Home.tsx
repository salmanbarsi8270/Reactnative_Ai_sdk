import React, { useState, useRef, useEffect, useCallback } from "react";
import { View, Text, TextInput, TouchableOpacity, ScrollView, KeyboardAvoidingView, Animated, Dimensions, ActivityIndicator, Platform, Alert,} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import axios from "axios";
import { LinearGradient } from "expo-linear-gradient";
import { AntDesign, FontAwesome5, Ionicons } from "@expo/vector-icons";

import CustomDrawer from "../components/CustomDrawer";
import Codeblock from "../components/Codeblock";

interface Message {
  role: "user" | "assistant";
  content: string;
}

export default function Chat() {
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [draweropen, setdraweropen] = useState(false);
  const [streamingMessage, setStreamingMessage] = useState<string | null>(null);
  const scrollViewRef = useRef<ScrollView>(null);
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const slideAnim = useRef(new Animated.Value(50)).current;

  useEffect(() => {
    Animated.parallel([
      Animated.timing(fadeAnim, { toValue: 1, duration: 800, useNativeDriver: true }),
      Animated.timing(slideAnim, { toValue: 0, duration: 600, useNativeDriver: true }),
    ]).start();
  }, []);

  const scrollToBottom = useCallback(() => {
    scrollViewRef.current?.scrollToEnd({ animated: true });
  }, []);

  const sendMessage = useCallback(async () => {
    if (!input.trim() || loading) return;

    const newUserMessage: Message = { role: "user", content: input };
    setMessages(prev => [...prev, newUserMessage]);

    const userInput = input;
    setInput("");
    setLoading(true);
    setStreamingMessage("");

    scrollToBottom();

    try {
      let accumulatedContent = "";

      const response = await fetch(
        `https://backendchatbot-rho.vercel.app/chat?prompt=${encodeURIComponent(userInput)}`,
        {
          method: "GET",
          headers: {
            "Content-Type": "application/json",
          },
        }
      );

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      // React Native compatible - use text()
      const text = await response.text();
      const lines = text.split("\n");

      for (const line of lines) {
        if (line.startsWith("data: ")) {
          const dataStr = line.slice(6).trim();
          if (!dataStr) continue;

          try {
            const data = JSON.parse(dataStr);

            if (data.content) {
              accumulatedContent += data.content;
              setStreamingMessage(accumulatedContent);
              scrollToBottom();

              // Small delay for visual streaming effect
              await new Promise(resolve => setTimeout(resolve, 30));
            }

            if (data.done) {
              setMessages(prev => [...prev, { role: "assistant", content: accumulatedContent }]);
              setStreamingMessage(null);
              setLoading(false);
              return;
            }

            if (data.error) {
              throw new Error(data.error);
            }
          } catch (parseError) {
            console.error("Parse error:", parseError);
          }
        }
      }

      setLoading(false);

    } catch (err: any) {
      console.log("API error:", err);
      setMessages(prev => [
        ...prev,
        {
          role: "assistant",
          content: "⚠️ Connection error. Please try again.",
        },
      ]);
      setLoading(false);
    }
  }, [input, loading, scrollToBottom]);

  function clear() {
    Alert.alert("Clear Chat", "Are you sure you want to clear the chat history?", [
      { text: "Cancel", style: "cancel" },
      { text: "Clear", style: "destructive", onPress: () => setMessages([]) },
    ]);
  }


  return (
    <LinearGradient colors={["#1e3a8a", "#0f172a", "#000000"]} className="flex-1" >
      <SafeAreaView className="flex-1">
        <KeyboardAvoidingView  behavior="padding" style={{ flex: 1 }} >
          {/* Animated Header */}
          <Animated.View   style={{ opacity: fadeAnim, transform: [{ translateY: slideAnim }]}} className="px-6 py-4 border-b border-blue-500/30 bg-blue-900/20">
            <View className="flex-row items-center justify-between">
              <View className="flex-row items-center">
                <TouchableOpacity onPress={() => {setdraweropen(true)}}><AntDesign name="menu" size={24} color="white" /></TouchableOpacity>
                <Text className="text-white text-2xl font-bold ml-3">Neural AI</Text>
              </View>
              <View className="flex-row items-center bg-blue-500/20 px-3 py-1 rounded-full">
              <TouchableOpacity onPress={clear} className="flex-row items-center">
                <AntDesign name="clear" size={16} color="#60a5fa" />
                <Text className="text-blue-300 text-sm font-medium ml-1">Clear</Text>
              </TouchableOpacity>
              </View>
            </View>
          </Animated.View>

          {/* Chat Messages */}
          <ScrollView ref={scrollViewRef} className="flex-1 px-4" showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingVertical: 16 }} onContentSizeChange={() => scrollViewRef.current?.scrollToEnd({ animated: true })}  >
            {messages.map((msg, i) => (
              <Animated.View key={i} style={{ opacity: fadeAnim, transform: [{ translateY: slideAnim }]}} className={`mb-4 ${msg.role === "user" ? "items-end" : "items-start"}`} >
                <View className="flex-row max-w-[85%] items-end">
                  {msg.role === "assistant" && (
                    <LinearGradient colors={["#3b82f6", "#8b5cf6"]} style={{borderRadius:25}} className="w-8 h-8 rounded-full items-center justify-center mr-2 mt-1">
                      <FontAwesome5 name="brain" size={16} color="white" />
                    </LinearGradient>
                  )}
                  
                  <LinearGradient colors={ msg.role === "user"  ? ["#7c3aed", "#6d28d9"] : ["#1f2937", "#374151"]} style={{borderRadius: 16, borderBottomRightRadius: msg.role === "user" ? 0 : 24, borderBottomLeftRadius: msg.role === "assistant" ? 0 : 24,}} className={`p-4 rounded-3xl shadow-lg shadow-black/30`}>
                    <Codeblock text={msg.content} />
                  </LinearGradient>

                  {msg.role === "user" && (
                    <LinearGradient colors={["#a855f7", "#ec4899"]} style={{borderRadius:25}} className="w-8 h-8 items-center justify-center ml-2 mt-1" >
                      <Ionicons name="person" size={16} color="white" />
                    </LinearGradient>
                  )}
                </View>
              </Animated.View>
            ))}

            {/* Streaming Message */}
            {streamingMessage && streamingMessage.trim() !== "" && (
              <Animated.View style={{ opacity: fadeAnim, transform: [{ translateY: slideAnim }]}} className="mb-4 items-start">
                <View className="flex-row max-w-[85%] items-end">
                  <LinearGradient colors={["#3b82f6", "#8b5cf6"]} style={{borderRadius:25}} className="w-8 h-8 rounded-full items-center justify-center mr-2 mt-1">
                    <FontAwesome5 name="brain" size={16} color="white" />
                  </LinearGradient>

                  <LinearGradient colors={["#1f2937", "#374151"]} style={{borderRadius: 16, borderBottomLeftRadius: 0,}} className="p-4 rounded-3xl shadow-lg shadow-black/30">
                    <Codeblock text={streamingMessage} />
                  </LinearGradient>
                </View>
              </Animated.View>
            )}

            {/* Typing Indicator */}
            {loading && !streamingMessage && (
              <View className="flex-row items-start mb-4">
                <LinearGradient colors={["#3b82f6", "#8b5cf6"]} className="w-8 h-8 rounded-full items-center justify-center mr-2" >
                  <FontAwesome5 name="brain" size={16} color="white" />
                </LinearGradient>
                <View style={{ backgroundColor: '#374151', padding: 16, borderRadius: 24, borderBottomLeftRadius: 4 }}>
                  <View style={{ flexDirection: 'row', gap: 4 }}>
                    <View style={{ width: 8, height: 8, backgroundColor: '#9ca3af', borderRadius: 4 }} />
                    <View style={{ width: 8, height: 8, backgroundColor: '#9ca3af', borderRadius: 4 }} />
                    <View style={{ width: 8, height: 8, backgroundColor: '#9ca3af', borderRadius: 4 }} />
                  </View>
                </View>
              </View>
            )}

            {messages.length === 0 && !loading && (
            <Animated.View style={{ opacity: fadeAnim, transform: [{ translateY: slideAnim }]}} className="h-screen flex-col items-center justify-center px-6 space-y-6">

                {/* Glow + Icon */}
                <View className="relative mb-4">
                    <View className="absolute inset-0 bg-purple-500/20 rounded-full blur-2xl animate-pulse w-20 h-20" />
                    <View className="w-20 h-20 bg-purple-500/30 rounded-full items-center justify-center">
                        <Ionicons name="chatbubble-ellipses-outline" size={40} color="#c084fc" />
                    </View>
                </View>
                <Text className="font-bold text-3xl text-white text-center">Welcome to Neural Assistent</Text>
                <Text className="text-gray-300 text-center font-bold text-sm max-w-[210px]">Start a conversation with your intelligent AI assistant.</Text>
            </Animated.View>
            )}
          </ScrollView>

          {/* Input Area */}
          <Animated.View style={{ opacity: fadeAnim, transform: [{ translateY: slideAnim }]}} className="px-4" >
            <View className="flex-row items-center">
              <TextInput value={input} onChangeText={setInput} placeholder="Ask me anything..." placeholderTextColor="#9ca3af" multiline maxLength={500}
                className="flex-1 bg-gray-800 text-white px-4 py-3 rounded-2xl border-2 border-gray-700 text-base max-h-32"
                 style={{ textAlignVertical: 'center' }} onSubmitEditing={sendMessage} returnKeyType="send"
              />
              
              <TouchableOpacity onPress={sendMessage} disabled={!input.trim() || loading} className={`ml-3 w-12 h-12 rounded-full items-center justify-center shadow-lg shadow-black/30 ${!input.trim() || loading ? "bg-gray-600" : "" }`}>
                {(!input.trim() || loading) ? (
                  loading ? (
                    <ActivityIndicator size="small" color="white" />
                  ) : (
                    <Ionicons name="send" size={20} color="white" style={{ opacity: 0.5 }} />
                  )
                ) : (
                  <LinearGradient colors={["#7c3aed", "#3b82f6"]} style={{borderRadius: 25}} className="w-12 h-12 rounded-full items-center justify-center absolute inset-0">
                    <Ionicons name="send" size={20} color="white" />
                  </LinearGradient>
                )}
              </TouchableOpacity>
            </View>
            
            {/* Character count */}
            <Text className={`text-xs text-right mt-2 ${input.length > 400 ? "text-red-400" : "text-gray-500"}`}>
              {input.length}/500
            </Text>
          </Animated.View>
        </KeyboardAvoidingView>
        <CustomDrawer visible={draweropen} onClose={() => {setdraweropen(false)}} />
      </SafeAreaView>
    </LinearGradient>
  );
}