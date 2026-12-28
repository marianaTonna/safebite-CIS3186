# Testing barcode variants

Use a test Firebase project. These fictional entries share a barcode solely to exercise the picker. They do not describe the real product. Do not publish them in a production catalogue.

## Firestore setup

1. In Firebase Console, open Firestore Database → Data → Start collection.
2. Enter productVariants and use document ID 0036000291452 (string, including both leading zeroes). Add a note string of "Test fixtures" if the console needs a parent field.
3. In this document, start the items subcollection. Add two documents using the IDs and fields below. Enter each array as a Firestore array of strings, including empty arrays. All other fields are strings. Do not paste the JSON into a string field.
4. Optionally add an imageUrl string with an HTTPS address for a team-owned test image. Without one the app shows a placeholder.

### Document milk-demo

```json
{
  "name": "Demo milk biscuits",
  "brand": "SafeBite Test",
  "quantity": "150 g",
  "language": "en",
  "ingredients": "Rice flour, milk, sugar",
  "allergenTags": ["en:milk"],
  "traceTags": [],
  "categoryTags": ["en:biscuits"]
}
```

### Document pea-demo

```json
{
  "name": "Demo pea biscuits",
  "brand": "SafeBite Test",
  "quantity": "300 g",
  "language": "en",
  "ingredients": "Rice flour, peas, salt",
  "allergenTags": [],
  "traceTags": ["en:sesame-seeds"],
  "categoryTags": ["en:biscuits"]
}
```

## Rules to review

- For productVariants/{barcode}/items/{variantId}, grant get and list to intended scanner users. Deny all client writes. Review overlapping rules for broader access. The app does not read the parent document. Only trusted team members should maintain the catalogue via the console.
- Preserve owner-only access to users/{uid}/history, favourites and shoppingList documents. If field lists are restricted, allow optional variantId and quantity strings for linked variants. History and favourite IDs are the barcode for ordinary products and barcode:variantId for variants. Shopping list IDs remain generated.
- Keep existing records valid. Do not require variant fields on ordinary products or free-text shopping items.
- See [Firebase rules structure](https://firebase.google.com/docs/firestore/security/rules-structure) and [Open Food Facts normalisation](https://openfoodfacts.github.io/openfoodfacts-server/api/ref-barcode-normalization/).

## Manual checks

1. Enter 036000291452 and then 0036000291452. Both should show both fixtures and any Open Food Facts result. Repeat with a camera scan of the same barcode. Choose None of these and confirm no history entry appears.
2. Select milk alone. The 150 g item should warn about milk. The 300 g item should be unknown. Add sesame to see a trace warning, then add custom pea to see a direct match. Both items must say “Team-added, unverified”. Check the packaging reminder.
3. Save both items to favourites and the shopping list. Reopen each from history, favourites and the shopping list, then open ingredient details from alternatives. Confirm the quantity and label still match. Remove one favourite and check that the other remains.
4. In a test environment, deny the items list request while Open Food Facts is reachable. Check the incomplete-list warning and explicit selection. Repeat with only Open Food Facts blocked. Retry after restoring access.
5. Check an ordinary barcode with no variants and one Open Food Facts result opens directly. Reopen an older saved item without variantId.
