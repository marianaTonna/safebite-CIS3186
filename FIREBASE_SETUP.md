# SafeBite Firebase handover for Phases 1–5

For the teammate with Firebase permissions. Review your existing rules before applying any changes. These are field and access requirements, not replacement rules.

1. Open Firebase Console → the SafeBite test project → Firestore Database → Rules. Keep a copy of the current rules. Check any wider wildcard grants as well as specific paths.
2. Keep user documents and their subcollections private to the authenticated owner. Review any field allowlists and required keys using the table below. Preserve existing restrictions on subscription and other protected fields.
3. Allow intended signed-in scanner users to get and list productVariants/{barcode}/items/{variantId}. Prevent all client writes to that collection. Review the [variant fixtures and instructions](BARCODE_VARIANTS.md). A denied list request causes the incomplete-results warning even on ordinary scans.
4. Review the optional household map below. The account holder stays in the existing top-level fields. The app creates the map on first household change using a transaction. No manual account migration, extra sign-ins or Premium access are required.
5. Test the changes in the emulator or a test project before deploying. Verify owner reads and updates succeed, a different account cannot access the data, and unauthenticated requests fail. Check that clients cannot write variants. Review [field restrictions](https://firebase.google.com/docs/firestore/security/rules-fields) and [overlapping rules](https://firebase.google.com/docs/firestore/security/rules-structure).
6. After review, publish the approved rules and test with the matching SafeBite build and Firebase project. Keep fictional barcode fixtures out of production.

| Document under users/{uid} | Fields to review |
| --- | --- |
| Account | allergens remains a list of standard IDs. Allow customAllergens on creation and update, optional household on update and updatedAt timestamp. |
| history/{key}, favourites/{key} | Allow ingredients and originalIngredients strings, hasEnglishIngredients boolean, optional variantId and quantity strings. Legacy hasAllergenData is optional. Keys can be barcode or barcode:variantId. |
| shoppingList/{itemId} | Allow optional variantId and quantity strings. Preserve free-text items and generated IDs. |

Example household value for reviewing the schema only

```json
{
  "includeOwner": true,
  "members": [
    {
      "id": "exampleMember",
      "name": "Alex",
      "selected": true,
      "allergens": ["milk"],
      "customAllergens": [{"name": "pea", "synonyms": ["garden pea"]}]
    }
  ]
}
```

Check that household is a map with a boolean includeOwner and at most five members. Each member needs a unique string ID, a name, a selected boolean and both allergy lists. Custom lists use up to ten maps with a name and a list of synonyms. Validate supported field types and limits in rules where possible. Firestore rules do not provide generic iteration over arbitrary lists. Client validation alone is not an access control.

## Household checks

- Use an existing account without household. Check that You is selected. Add Alex with milk and custom pea. Add Sam with sesame. Reopen the app and check selections persist.
- With both people selected, check the pea-demo fixture. Alex should have a direct warning and Sam a trace warning. The direct warning should appear first. Deselect Alex and check the trace warning becomes the overall result.
- Check search with filtering enabled, alternatives, history and favourites after changing the selection. A selected profile without allergies should prevent a no-match verdict.
- Check editing, removal, the five-person limit, and the last selected person. Try a denied write in the test project and verify the previous selection remains.

## Phase 5 — Match explanations

No extra Firestore fields, permissions or migration are needed. SafeBite computes explanations from the current product and selected profiles on the device. It does not save individual warning explanations.

1. Use the pea-demo test product with Alex (custom pea) and Sam (sesame) selected. Check that Alex sees “peas” under the custom ingredient and Sam sees the trace tag en:sesame-seeds.
2. Expand Ingredients list. The word “peas” should be highlighted. Sesame has a tag only in this fixture, so the app should explain the warning without highlighting unrelated text.
3. Check milk-demo with milk selected. Verify the en:milk tag and highlighted milk. Remove the profile from the selection and confirm its explanation disappears.
4. For a product with separate original and English ingredient text, switch between the two views. Each should highlight only wording present in that list. Check the packaging warning remains visible.
