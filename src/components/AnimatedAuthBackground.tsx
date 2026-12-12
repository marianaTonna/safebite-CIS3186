/**
 * Animated Authentication Background
 *
 * Provides a reusable animated gradient background
 * for the login and registration screens.
 */

import { useEffect } from 'react';
import { View } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import Animated, { useSharedValue, useAnimatedStyle, withRepeat, withTiming, Easing, ReduceMotion, cancelAnimation } from 'react-native-reanimated';
import { Colours } from '../constants/colours';
import { styles } from '../styles/animated-auth-background.styles';

export default function AnimatedAuthBackground() {

    //Store the animated movement of the background shapes.
    const movement = useSharedValue(0);

    //Start a continuous floating animation.
    useEffect(() => {
        movement.value = withRepeat(
            withTiming(1, {
                duration: 6000,
                easing: Easing.inOut(Easing.sin),
            }),
            -1,
            true,
            undefined,
            ReduceMotion.System
        );

        //Stop the animation when the component unmounts.
        return () => cancelAnimation(movement);
    }, [movement]);

    //Control the movement of the first shape
    const firstShapeStyle = useAnimatedStyle(() => ({
        transform: [
            { translateX: movement.value * 30 },
            { translateY: movement.value * 40 },
        ],
    }));

    //Move the second shape in the opposite direction.
    const secondShapeStyle = useAnimatedStyle(() => ({
        transform: [
            { translateX: movement.value * -25 },
            { translateY: movement.value * -35 },
        ],
    }));

    return (
        <View
            style={styles.container}
            pointerEvents="none"
            accessible={false}
            importantForAccessibility="no-hide-descendants"
        >
            {/* Main green gradient. */}
            <LinearGradient
                colors={[Colours.gradientDark, Colours.primary, Colours.gradientLight]}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 1 }}
                style={styles.gradient}
            />

            {/* Floating decorative shapes. */}
            <Animated.View
                style={[styles.firstShape, firstShapeStyle]}
            />

            <Animated.View
                style={[styles.secondShape, secondShapeStyle]}
            />

            <View style={styles.outlineShape} />

        </View>
    );
}