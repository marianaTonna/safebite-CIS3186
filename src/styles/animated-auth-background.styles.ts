/**
 * Animated Authentication Background Styles
 *
 * Defines the positioning and appearance
 * of the decorative background shapes.
 */

import { Colours } from '@/constants/colours';
import { StyleSheet } from 'react-native';

export const styles = StyleSheet.create({

    //Cover the entire parent container
    container: {
        ...StyleSheet.absoluteFill,
        overflow: 'hidden',
    },

    //Fill the background with the gradient
    gradient: {
        ...StyleSheet.absoluteFill,
    },

    //Large translucent floating circle
    firstShape: {
        position: 'absolute',
        width: 240,
        height: 240,
        borderRadius: 120,
        backgroundColor: Colours.floatingShapePrimary,        top: -80,
        right: -60,
    },

    //Secondary floating circle
    secondShape: {
        position: 'absolute',
        width: 190,
        height: 190,
        borderRadius: 95,
        backgroundColor: Colours.floatingShapeSecondary,
        top: 120,
        left: -85,
    },

    // Decorative outlined circle
    outlineShape: {
        position: 'absolute',
        width: 130,
        height: 130,
        borderRadius: 65,
        borderWidth: 1,
        borderColor: Colours.floatingShapeOutline,        top: 130,
        right: -20,
    },

});