# SafeBite | Firebase setup and final test checklist

This is the only handover file needed for Phases 1–5. The Firebase maintainer completes steps 1–4. The team runs the checklist at the end. Tick a box only after observing the expected result. The application code is merged. Live rules and device behaviour still need verification.

## 1. Confirm the environment

1. Open [Firebase Console](https://console.firebase.google.com/) and confirm the project ID with the team. The checked-in Firebase configuration in `src/config/firebase.ts` currently points to `safebite-4a0cd`. Do not assume it is a sandbox.
2. Use a separate test project for the fictional barcode records and destructive tests. In a disposable local checkout, use the test project's **Project settings → General → Your apps → Web app → SDK setup and configuration → Config** values for the firebaseConfig object in that file. Keep the existing initialisation code. Restart Expo after any change. Never commit the local override, service account keys or passwords.
3. In the test project, check **Authentication → Sign-in method → Email/Password** is enabled and **Firestore Database** has a default database. If creating a database, start with restricted access. Use two disposable accounts, A and B, with invented names and allergies. Keep any payment backend in test mode.
4. If there is no isolated test environment, skip fictional records and fault injection. Mark dependent tests blocked. Do not upload the examples to a shared live catalogue.

## 2. Review Firestore rules

Open **Firestore Database → Rules**. Save a dated copy of the current rules privately for rollback. The repository's firebase.json configures Hosting. It does not contain the deployed Firestore rules. No Hosting deployment is required for these changes.

### Barcode catalogue

Inside the existing database documents match block, review the following example for signed-in scanner users. Adapt it to existing access restrictions. Do not replace the entire rules file.

```text
match /productVariants/{barcode}/items/{variantId} {
  allow get, list: if request.auth != null;
  allow create, update, delete: if false;
}
```

The scanner lists the items subcollection and reopens individual documents. It does not read the barcode parent. A denied list request causes the incomplete-results warning even if there are no variants. Inspect [overlapping rules](https://firebase.google.com/docs/firestore/security/rules-structure). A broader allow can still grant writes. Maintain the catalogue only through trusted administrator access.

### Private account data

Keep access restricted to the signed-in owner at each of these paths. Check the parent and each subcollection separately. Keep existing controls on identity, subscription status and other protected fields. Review creation, updates and replacement writes, including restrictions on changed fields. A new account starts with empty allergens and customAllergens, inactive subscription status and no household. Older accounts may omit new fields. No manual account migration is needed.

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

For history and favourites, allow owners to read, list, save, replace and delete their own records. Preserve barcode, name, brand, nullable imageUrl, allergenTags and traceTags arrays, and savedAt timestamp. A variant key can be `0036000291452:milk-demo`. Shopping list items retain generated document IDs, checked status and createdAt. Manual entries can have null barcode, brand and imageUrl.

Phase 5 computes explanations on the device. It needs no new fields, collections or permissions. See [field validation](https://firebase.google.com/docs/firestore/security/rules-fields) for the limits of list validation.

## 3. Add two fictional variants in the test project only

Use these records to exercise the picker even if Open Food Facts has no result. They do not describe the real product. The example uses [Open Food Facts normalisation](https://openfoodfacts.github.io/openfoodfacts-server/api/ref-barcode-normalization/) so 036000291452 and 0036000291452 use the same path.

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

The final document paths should be exactly

- `productVariants/0036000291452/items/milk-demo`
- `productVariants/0036000291452/items/pea-demo`

The app derives the variant ID and unverified status from the document path. Leave those fields out. Real catalogue entries are optional. An empty readable collection still permits ordinary scans.

## 4. Rollout and handover

1. Apply the proposed rules to the isolated test project first. Run the checklist below before publishing any live change. Check access with the client SDK, Rules Playground or [Firestore emulator](https://firebase.google.com/docs/firestore/security/test-rules-emulator). Administrator console edits do not prove app permissions.
2. Resolve failed tests and record blocked ones. After team approval, compare the proposed changes against the latest live rules and publish only the reviewed changes in the intended Firebase project. Never copy test documents, test accounts or test configuration across.
3. Restore the normal app configuration and repeat the non-destructive smoke checks in section G. If access becomes broader than intended or existing flows break, halt rollout, restore the previous reviewed rules and notify the team.
4. Send the team the build commit, environment, devices, date, passed checks, failures and blocked cases. Include steps to reproduce failures and redacted screenshots. Do not send real allergy records or credentials.

# Final test checklist

Record **Pass / Fail / Blocked** for each item on Android and iOS where available. Record web separately if distributed. Use the same build and project for each comparison. A successful automated run alone cannot verify the camera, Firestore permissions or live product data.

## A. Build and automated checks

From the repository root in a clean checkout of the merged app, run each command in order. Stop on errors. Use the approved test configuration before starting Expo.

```sh
npm ci
npx tsc --noEmit
npx expo lint
npm test -- --runInBand
npx expo start
```

- [ ] TypeScript and lint exit successfully. All Jest suites pass. The Phase 5 baseline is 80 tests across seven suites. Record actual totals.
- [ ] Open the app on a phone using the team's compatible Expo client. Check the project ID and sign in with test account A. Confirm the test user appears in the intended test project.

## B. Access and account checks

- [ ] Register a new account. Its user document contains both empty allergy lists and inactive subscription status. Sign out and back in. Check profile editing, incorrect-password handling and password reset with a test inbox.
- [ ] Open a legacy test account without customAllergens or household. Its original allergies remain visible and only the owner is selected.
- [ ] A can read and update permitted profile fields and manage their own history, favourites and shopping list. B and signed-out clients cannot read, list or modify A's private records. Neither account can grant itself Premium.
- [ ] Signed-in clients can list and get variants. Verify create, update and delete attempts are denied for both accounts. Signed-out clients cannot read or write variants. Run denial checks using test data only.
- [ ] A denied profile or household save reports failure. Reopen after restoring access and confirm previous values remain.

## C. Barcode, lookup and warning logic

- [ ] Try valid codes 96385074, 036000291452, 4006381333931 and 10012345000017. They pass validation even if no record exists. Spaces and hyphens are accepted. Blank input, letters, invalid lengths and an altered check digit such as 4006381333930 are rejected.
- [ ] Grant camera access and scan a real package. Compare with manual entry. Deny camera access and confirm manual entry remains available. Check leaving and returning to the scanner.
- [ ] With both sources responding, no results shows product not found, one opens directly, and multiple results show a picker. Try a barcode with no team variants.
- [ ] Enter both forms of the sample code. Verify both demo products plus any Open Food Facts result. Check name, brand, quantity, image or placeholder and “Team-added, unverified”. Choose “None of these” and confirm no history entry is added.
- [ ] In isolation, deny the variant list request, then separately block Open Food Facts. In both cases the list warns it may be incomplete and never auto-selects. Try both offline, restore connectivity and retry. A malformed variant must not hide valid siblings or trigger automatic selection.
- [ ] Test an ordinary product with a declared match, a trace only, both, and unrelated tags. Declarations outrank traces. A duplicate trace for the same allergen appears once. A matching warning still appears when ingredients are missing.
- [ ] With a configured standard allergy, blank ingredients and unrelated tags give Unknown. A complete ordinary list without matching tags gives “No match found”. Check the packaging reminder. Neither demo variant can give a no-match verdict.

## D. Custom ingredients and saved products

- [ ] Add pea with synonym garden bean. Save, restart and verify persistence. Edit and remove it, then add it again. Confirm the standard allergy list stays separate.
- [ ] Check 2 and 30 characters are accepted, 1 and 31 rejected. Reject empty, repeated and case-only duplicates after trimming, including duplicate synonyms. Ten custom items are allowed and an eleventh is blocked.
- [ ] With only pea selected, check peas, PEA and garden beans match. Peanut and chickpeas must not match pea. Missing or unconfirmed English text without a match gives Unknown with a reason. A matching original-language synonym still warns.
- [ ] Save both demo variants to favourites and the shopping list. Reopen each from history, favourites, shopping list and alternatives. Verify correct quantity, label and ingredients. Adding the same item twice must not duplicate it. Removing one variant leaves the other intact.
- [ ] Reopen older saved records without variantId or ingredient text. Existing tag warnings remain. Missing information gives Unknown. Check history ordering, removal and clearing, manual shopping items, ticking items and clearing completed items.

## E. Household, search and alternatives

- [ ] On a free account open Profile → Household. Add Alex with milk and custom pea, then Sam with sesame. Select only Alex and Sam. Restart and confirm selections persist.
- [ ] For pea-demo, Alex has a direct warning and Sam a trace warning. The direct warning comes first. Deselect Alex and the overall warning becomes a trace. Select only Sam for milk-demo and expect Unknown.
- [ ] Edit a person, try duplicate names, add up to five extra people and check a sixth is blocked. Prevent deselecting everyone. Removing the last selected person restores the owner. An empty selected profile prevents a no-match result.
- [ ] Test a shared custom ingredient with different synonyms per person. Only matching people should receive the warning. Check an owner-only selection too.
- [ ] Change the selection and repeat a search. Toggle hiding selected allergens, test each result filter and load more results. Verify standard and custom matches are filtered across pages. Check history and favourite badges update. Alternatives should exclude matches, unknowns and unverified products.

## F. Match explanations

- [ ] With Alex and Sam selected, open pea-demo. Alex sees “peas” highlighted in the expanded list. Sam sees the trace tag en:sesame-seeds with no unrelated text highlighted.
- [ ] Open milk-demo. Alex sees en:milk and highlighted milk. Deselect Alex, reopen the product and confirm the explanation disappears.
- [ ] Compare original and English ingredient views. Each highlights its own wording. Check repeated words, overlapping phrases, punctuation and an original-only synonym. The underlying text must stay intact. Tag-only warnings remain visible without an ingredient list.

## G. Final smoke checks and sign-off

- [ ] Check navigation, large text, screen reader labels, small screens and keyboard access. Confirm no clipped warnings or inaccessible controls.
- [ ] In the test environment verify feedback submission, profile changes, sign-out and account switching. If using the subscription backend, verify its existing flows in Stripe test mode only. No real charges.
- [ ] After approved publication, use an authorised test account to sign in, scan a real product, search, reopen an existing saved item and verify there is no unexpected permissions warning. Do not inject failures or fictional products in production.
- [ ] Record any unresolved issues and unavailable devices. Confirm the team reviewed failures and blocked cases before claiming the app is ready.
