import { StyleSheet, View } from 'react-native';

import { ThemedText } from '@/components/themed-text';
import { Spacing } from '@/constants/theme';
import type { AllergenCheckResult, Verdict } from '@/features/scanner/check-allergens';

const VERDICT_STYLE: Record<Verdict, { color: string; symbol: string; title: string }> = {
  contains: { color: '#B3261E', symbol: '✕', title: 'Not safe for you' },
  'may-contain': { color: '#8A5300', symbol: '!', title: 'Use caution' },
  'no-match': { color: '#1E6B34', symbol: '✓', title: 'None of your allergens listed' },
  unknown: { color: '#4A4F57', symbol: '?', title: "Can't confirm" },
};

function names(list: { label: string }[]) {
  return list.map((a) => a.label).join(', ');
}

function message(result: AllergenCheckResult): string {
  switch (result.verdict) {
    case 'contains':
      return `Contains ${names(result.contains)}.`;
    case 'may-contain':
      return `May contain traces of ${names(result.mayContain)}.`;
    case 'no-match':
      return result.incompleteData
        ? 'The ingredient list is missing, so this may be incomplete. Check the packaging.'
        : 'Based on the listed ingredients. Always double-check the label.';
    case 'unknown':
      return result.incompleteData
        ? 'This product has no ingredient or allergen information yet. Check the packaging.'
        : 'No allergen information was found for this product. Check the packaging.';
  }
}

export function VerdictBanner({ result }: { result: AllergenCheckResult }) {
  const style = VERDICT_STYLE[result.verdict];
  const body = message(result);

  return (
    <View
      style={[styles.banner, { backgroundColor: style.color }]}
      accessible
      accessibilityRole="alert"
      accessibilityLabel={`${style.title}. ${body}`}
      accessibilityLiveRegion="polite">
      <View style={styles.symbolCircle}>
        <ThemedText style={[styles.symbol, { color: style.color }]}>{style.symbol}</ThemedText>
      </View>
      <View style={styles.textBlock}>
        <ThemedText style={styles.title}>{style.title}</ThemedText>
        <ThemedText type="small" style={styles.body}>
          {body}
        </ThemedText>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  banner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.three,
    padding: Spacing.three,
    borderRadius: Spacing.three,
  },
  symbolCircle: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: '#ffffff',
    alignItems: 'center',
    justifyContent: 'center',
  },
  symbol: {
    fontSize: 24,
    lineHeight: 28,
    fontWeight: 800,
  },
  textBlock: {
    flex: 1,
    gap: Spacing.half,
  },
  title: {
    color: '#ffffff',
    fontSize: 20,
    lineHeight: 26,
    fontWeight: 700,
  },
  body: {
    color: '#ffffff',
  },
});
