import { StyleSheet } from 'react-native';
import { Colours as c } from '../constants/colours';
export const ui = StyleSheet.create({
    row: { flexDirection: 'row', alignItems: 'center', gap: 8 },
    wrap: { flexDirection: 'row', flexWrap: 'wrap', gap: 6 },
    grow: { flex: 1 },
    stack: { gap: 16 },
    panel: {
        padding: 16,
        borderRadius: 18,
        borderWidth: 1,
        borderColor: c.border,
        backgroundColor: c.surface,
        gap: 10,
    },
    hero: { backgroundColor: c.primary, borderRadius: 24, padding: 18, gap: 10 },
    white: { color: c.surface },
    title: { color: c.secondary, fontSize: 24, fontWeight: '700' },
    bold: { fontWeight: '700' },
    tag: {
        backgroundColor: c.primaryLight,
        paddingHorizontal: 12,
        paddingVertical: 6,
        borderRadius: 22,
        fontWeight: '600',
        fontSize: 12,
    },
    center: { textAlign: 'center' },
    search: { backgroundColor: c.surface, borderWidth: 1, borderColor: c.border },
    round: { margin: 0, backgroundColor: c.surface, borderColor: c.border, borderWidth: 1 },
});
