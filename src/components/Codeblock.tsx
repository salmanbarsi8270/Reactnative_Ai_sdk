import { View, Text } from "react-native";
import React from "react";

const Codeblock = ({ text }:any) => {
  // Prevent crashes on undefined/null
  if (!text || typeof text !== "string") {
    return <Text className="text-white">{text || ""}</Text>;
  }

  const parts = text.split(/(```[\s\S]*?```|`.*?`)/g);

  return (
    <View>
      {parts.map((part, index) => {
        if (!part || typeof part !== "string") {
          return null;
        }

        // MULTILINE code block
        if (part.startsWith("```") && part.endsWith("```")) {
          const code = part.replace(/```/g, "");

          return (
            <View
              key={index}
              className="bg-black/40 border border-gray-600 rounded-xl p-3 my-2"
            >
              <Text className="text-green-300 font-mono text-sm">{code}</Text>
            </View>
          );
        }

        // INLINE code block
        if (part.startsWith("`") && part.endsWith("`")) {
          return (
            <Text
              key={index}
              className="bg-gray-700 px-1 rounded font-mono text-white"
            >
              {part.slice(1, -1)}
            </Text>
          );
        }

        // NORMAL TEXT
        return (
          <Text key={index} className="text-white leading-6">
            {part}
          </Text>
        );
      })}
    </View>
  );
};

export default Codeblock;
