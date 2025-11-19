import React, { useEffect, useState } from "react"
import { View, Text, StyleSheet, Dimensions, Pressable } from "react-native"
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withSpring,
  withDelay,
  interpolateColor,
} from "react-native-reanimated"

const { width, height } = Dimensions.get("window")

const COLORS = {
  primaryDark: "#2F4B4E",
  lightElement: "#FFFFFF",
  hoverLight: "#E5E7E9",
}

const SplashScreen = ({ onFinish }) => {
  const [readyToTransition, setReadyToTransition] = useState(false)

  const textOpacity = useSharedValue(0)
  const textTranslateY = useSharedValue(20)
  const textScale = useSharedValue(0.9)

  const buttonOpacity = useSharedValue(0)
  const buttonTranslateY = useSharedValue(30)
  const buttonScale = useSharedValue(1)
  const buttonPressProgress = useSharedValue(0)

  const textAnimatedStyle = useAnimatedStyle(() => ({
    opacity: textOpacity.value,
    transform: [
      { translateY: textTranslateY.value },
      { scale: textScale.value },
    ],
  }))

  const buttonAnimatedStyle = useAnimatedStyle(() => ({
    opacity: buttonOpacity.value,
    transform: [
      { translateY: buttonTranslateY.value },
      { scale: buttonScale.value },
    ],
    backgroundColor: interpolateColor(
      buttonPressProgress.value,
      [0, 1],
      [COLORS.lightElement, COLORS.hoverLight]
    ),
  }))

  useEffect(() => {
    textOpacity.value = withDelay(500, withSpring(1))
    textTranslateY.value = withDelay(500, withSpring(0))
    textScale.value = withDelay(
      500,
      withSpring(1, {}, () => {
        buttonOpacity.value = withDelay(300, withSpring(1))
        buttonTranslateY.value = withDelay(
          300,
          withSpring(0, {}, () => {
            setTimeout(() => setReadyToTransition(true), 500)
          })
        )
      })
    )
  }, [])

  const handlePressIn = () => {
    buttonScale.value = withSpring(0.95)
    buttonPressProgress.value = withSpring(1)
  }

  const handlePressOut = () => {
    buttonScale.value = withSpring(1)
    buttonPressProgress.value = withSpring(0)
  }

  const handleLetsGoClick = () => {
    if (!readyToTransition) return

    textOpacity.value = withSpring(0)
    textTranslateY.value = withSpring(-20)
    textScale.value = withSpring(0.9)

    buttonOpacity.value = withSpring(0)
    buttonTranslateY.value = withSpring(20)

    setTimeout(() => {
      if (onFinish) onFinish()
    }, 400)
  }

  return (
    <View style={[styles.container, { backgroundColor: COLORS.primaryDark }]}>
      <View style={styles.content}>
        <Animated.Text
          style={[
            styles.textBeThe,
            textAnimatedStyle,
            { color: COLORS.lightElement },
          ]}>
          BY
        </Animated.Text>
        <Animated.Text
          style={[
            styles.textHype,
            textAnimatedStyle,
            { color: COLORS.lightElement },
          ]}>
          Furnexa
        </Animated.Text>

        <Animated.View style={[styles.button, buttonAnimatedStyle]}>
          <Pressable
            onPressIn={handlePressIn}
            onPressOut={handlePressOut}
            onPress={handleLetsGoClick}>
            <Text style={[styles.buttonText, { color: COLORS.primaryDark }]}>
              Let's go
            </Text>
          </Pressable>
        </Animated.View>
      </View>
    </View>
  )
}

const styles = StyleSheet.create({
  container: { flex: 1, justifyContent: "center", alignItems: "center" },
  content: {
    width: width * 0.9,
    minHeight: height,
    justifyContent: "center",
    alignItems: "center",
  },
  textBeThe: { fontSize: 24, fontWeight: "600", marginBottom: 8 },
  textHype: { fontSize: 64, fontWeight: "800", marginBottom: 32 },
  button: {
    paddingVertical: 16,
    paddingHorizontal: 48,
    borderRadius: 50,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 4.65,
    elevation: 8,
  },
  buttonText: { fontSize: 18, fontWeight: "700", textAlign: "center" },
})

export default SplashScreen
