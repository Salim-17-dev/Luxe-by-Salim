import test from "node:test";
import assert from "node:assert/strict";
import { getProductName, getProductDescription } from "./localizationHelpers.js";

test("falls back to legacy name and description fields when multilingual columns are absent", () => {
  const product = {
    name: "Legacy product",
    description: "Legacy description",
  };

  assert.equal(getProductName(product, "fr"), "Legacy product");
  assert.equal(getProductDescription(product, "fr"), "Legacy description");
});

test("prefers the active-language multilingual columns when available", () => {
  const product = {
    name_fr: "Produit FR",
    name_ar: "منتج AR",
    description_fr: "Description FR",
    description_ar: "وصف AR",
  };

  assert.equal(getProductName(product, "fr"), "Produit FR");
  assert.equal(getProductName(product, "ar"), "منتج AR");
  assert.equal(getProductDescription(product, "fr"), "Description FR");
  assert.equal(getProductDescription(product, "ar"), "وصف AR");
});
