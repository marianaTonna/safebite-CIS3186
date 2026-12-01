import { Image } from 'expo-image';
import { router, useLocalSearchParams } from 'expo-router';
import { useEffect, useState } from 'react';
import { ActivityIndicator, Pressable, ScrollView, StyleSheet, View } from 'react-native';

import { VerdictBanner } from '@/components/scanner/verdict-banner';
import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { BottomTabInset, MaxContentWidth, Spacing } from '@/constants/theme';
import type { Allergen, AllergenId } from '@/features/scanner/allergens';
import { checkAllergens } from '@/features/scanner/check-allergens';
import { lookupProduct, type Product, type ProductLookup } from '@/features/scanner/open-food-facts';
import { getUserAllergens } from '@/features/scanner/user-allergy-profile';

type ScreenState =
  | { phase: 'loading' }
  | { phase: 'done'; lookup: ProductLookup; userAllergens: AllergenId[] };

export default function ProductScreen() {
  const { barcode } = useLocalSearchParams<{ barcode: string }>();
  const [state, setState] = useState<ScreenState>({ phase: 'loading' });
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    const controller = new AbortController();
    setState({ phase: 'loading' });

    Promise.all([lookupProduct(barcode, controller.signal), getUserAllergens()])
      .then(([lookup, userAllergens]) => setState({ phase: 'done', lookup, userAllergens }))
      .catch(() => {});

    return () => controller.abort();
  }, [barcode, attempt]);

  if (state.phase === 'loading') {
    return (
      <ThemedView style={styles.centered}>
        <ActivityIndicator size="large" />
        <ThemedText themeColor="textSecondary">Looking up product...</ThemedText>
      </ThemedView>
    );
  }

  const { lookup, userAllergens } = state;

  if (lookup.status === 'error') {
    return (
      <Message
        title="Something went wrong"
        body={lookup.message}
        primary={{ label: 'Try again', onPress: () => setAttempt((n) => n + 1) }}
      />
    );
  }

  if (lookup.status === 'not-found') {
    return (
      <Message
        title="Product not found"
        body={`We couldn't find barcode ${lookup.barcode} in the product database. Check the ingredients on the packaging before eating it.`}
      />
    );
  }

  const { product } = lookup;
  const result = checkAllergens(product, userAllergens);

  return (
    <ThemedView style={styles.flex}>
      <ScrollView
        contentInsetAdjustmentBehavior="automatic"
        contentContainerStyle={styles.scrollContent}>
        <View style={styles.content}>
          <View style={styles.header}>
            {product.imageUrl ? (
              <Image
                source={product.imageUrl}
                style={styles.image}
                contentFit="contain"
                accessibilityLabel={`Photo of ${product.name ?? 'the product'}`}
              />
            ) : (
              <ThemedView type="backgroundElement" style={[styles.image, styles.noImage]}>
                <ThemedText type="small" themeColor="textSecondary">
                  No photo
                </ThemedText>
              </ThemedView>
            )}
            <View style={styles.headerText}>
              <ThemedText style={styles.productName} accessibilityRole="header">
                {product.name ?? 'Unnamed product'}
              </ThemedText>
              {(product.brand || product.quantity) && (
                <ThemedText type="small" themeColor="textSecondary">
                  {[product.brand, product.quantity].filter(Boolean).join(' · ')}
                </ThemedText>
              )}
              <ThemedText type="code" themeColor="textSecondary">
                {product.barcode}
              </ThemedText>
            </View>
          </View>

          {userAllergens.length === 0 && (
            <ThemedView type="backgroundElement" style={styles.notice}>
              <ThemedText type="small">
                You haven't added any allergies to your profile yet, so there's nothing to check
                against.
              </ThemedText>
            </ThemedView>
          )}

          <VerdictBanner result={result} />

          <AllergenSection title="Contains (your allergens)" allergens={result.contains} />
          <AllergenSection title="May contain (your allergens)" allergens={result.mayContain} />
          <AllergenSection title="Other allergens listed" allergens={result.otherAllergens} />

          <IngredientsSection product={product} />

          <ThemedText type="small" themeColor="textSecondary" style={styles.disclaimer}>
            Product data comes from Open Food Facts, a community database, and may be out of date.
            Always check the packaging. SafeBite does not replace medical advice.
          </ThemedText>

          <PrimaryButton label="Scan another product" onPress={() => router.back()} />
        </View>
      </ScrollView>
    </ThemedView>
  );
}

function IngredientsSection({ product }: { product: Product }) {
  const [showOriginal, setShowOriginal] = useState(false);
  const translated = product.ingredientsTranslatedFrom !== null && product.ingredientsOriginal !== null;
  const shown = translated && showOriginal ? product.ingredientsOriginal : product.ingredientsText;

  return (
    <View style={styles.section}>
      <ThemedText type="smallBold" accessibilityRole="header">
        {translated && !showOriginal
          ? `Ingredients (translated from ${product.ingredientsTranslatedFrom})`
          : 'Ingredients'}
      </ThemedText>
      <ThemedText type="small" themeColor={shown ? 'text' : 'textSecondary'}>
        {shown ?? 'No ingredient list available for this product.'}
      </ThemedText>
      {translated && (
        <Pressable
          onPress={() => setShowOriginal((value) => !value)}
          accessibilityRole="button"
          style={({ pressed }) => [styles.linkButton, pressed && styles.pressed]}>
          <ThemedText type="linkPrimary">
            {showOriginal ? 'Show English' : 'Show original label text'}
          </ThemedText>
        </Pressable>
      )}
    </View>
  );
}

function AllergenSection({ title, allergens }: { title: string; allergens: Allergen[] }) {
  if (allergens.length === 0) return null;
  return (
    <View style={styles.section}>
      <ThemedText type="smallBold" accessibilityRole="header">
        {title}
      </ThemedText>
      <View style={styles.chips}>
        {allergens.map((a) => (
          <ThemedView key={a.id} type="backgroundElement" style={styles.chip}>
            <ThemedText type="small">{a.label}</ThemedText>
          </ThemedView>
        ))}
      </View>
    </View>
  );
}

function Message({
  title,
  body,
  primary,
}: {
  title: string;
  body: string;
  primary?: { label: string; onPress: () => void };
}) {
  return (
    <ThemedView style={styles.centered}>
      <View style={styles.messageContent}>
        <ThemedText style={styles.productName} accessibilityRole="header">
          {title}
        </ThemedText>
        <ThemedText themeColor="textSecondary">{body}</ThemedText>
        {primary && <PrimaryButton label={primary.label} onPress={primary.onPress} />}
        <Pressable
          onPress={() => router.back()}
          accessibilityRole="button"
          style={({ pressed }) => [styles.secondaryButton, pressed && styles.pressed]}>
          <ThemedText type="smallBold">Back to scanner</ThemedText>
        </Pressable>
      </View>
    </ThemedView>
  );
}

function PrimaryButton({ label, onPress }: { label: string; onPress: () => void }) {
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      style={({ pressed }) => [styles.primaryButton, pressed && styles.pressed]}>
      <ThemedText type="smallBold" style={styles.primaryButtonText}>
        {label}
      </ThemedText>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  centered: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: Spacing.three,
    padding: Spacing.four,
  },
  messageContent: { width: '100%', maxWidth: MaxContentWidth, gap: Spacing.three },
  scrollContent: {
    alignItems: 'center',
    padding: Spacing.three,
    paddingBottom: BottomTabInset + Spacing.four,
  },
  content: { width: '100%', maxWidth: MaxContentWidth, gap: Spacing.four },
  header: { flexDirection: 'row', gap: Spacing.three, alignItems: 'center' },
  image: { width: 96, height: 96, borderRadius: Spacing.two },
  noImage: { alignItems: 'center', justifyContent: 'center' },
  headerText: { flex: 1, gap: Spacing.one },
  productName: { fontSize: 22, lineHeight: 28, fontWeight: 700 },
  notice: { padding: Spacing.three, borderRadius: Spacing.three },
  section: { gap: Spacing.two },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: Spacing.two },
  chip: {
    paddingHorizontal: Spacing.three,
    paddingVertical: Spacing.one,
    borderRadius: Spacing.four,
  },
  disclaimer: { fontStyle: 'italic' },
  primaryButton: {
    minHeight: 48,
    borderRadius: Spacing.five,
    backgroundColor: '#1E6B34',
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: Spacing.four,
  },
  primaryButtonText: { color: '#ffffff', fontSize: 16 },
  linkButton: { minHeight: 44, justifyContent: 'center', alignSelf: 'flex-start' },
  secondaryButton: { minHeight: 44, alignItems: 'center', justifyContent: 'center' },
  pressed: { opacity: 0.7 },
});
