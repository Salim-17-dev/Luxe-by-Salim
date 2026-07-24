#!/usr/bin/env node

/**
 * Test flow for Bijeux admin and product functionality.
 * Verifies all 11 requirements with actual Supabase calls.
 */

import { createClient } from '@supabase/supabase-js';
import fs from 'fs';
import path from 'path';

const SUPABASE_URL = process.env.VITE_SUPABASE_URL || 'https://epzjkxslcqhaexipxxzf.supabase.co';
const SUPABASE_ANON_KEY = process.env.VITE_SUPABASE_ANON_KEY || 'sb_publishable_T1G5tEAyz78iCc8hoRj4PA_a0gpllNk';
const SUPABASE_SERVICE_ROLE = process.env.SUPABASE_SERVICE_ROLE_KEY;
const ADMIN_EMAIL = process.env.ADMIN_EMAIL || 'test-admin@bijeux.local';
const ADMIN_PASSWORD = process.env.ADMIN_PASSWORD || 'TestPassword123!@#';

const supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY);
let supabaseAdmin = null;

if (SUPABASE_SERVICE_ROLE) {
  supabaseAdmin = createClient(SUPABASE_URL, SUPABASE_SERVICE_ROLE);
}

const results = {};

async function verify(step, fn) {
  console.log(`\n[STEP ${step}] Starting...`);
  try {
    const result = await fn();
    results[`step_${step}`] = { passed: true, result };
    console.log(`✓ STEP ${step}: PASSED`);
    console.log('Details:', JSON.stringify(result, null, 2));
    return result;
  } catch (error) {
    results[`step_${step}`] = { passed: false, error: error.message, fullError: error };
    console.error(`✗ STEP ${step}: FAILED`);
    console.error('Error:', error.message);
    if (error.code) console.error('Code:', error.code);
    if (error.status) console.error('Status:', error.status);
    console.error('Full error:', JSON.stringify(error, null, 2));
    throw error;
  }
}

async function runTests() {
  let authData = null;
  let sessionData = null;
  let productId = null;
  let imageFile = null;

  try {
    // STEP 1: Test admin auth - try to sign up first, then sign in
    authData = await verify('1', async () => {
      // First, try to sign up (will fail if user exists, which is ok)
      const { data: signUpData } = await supabase.auth.signUp({
        email: ADMIN_EMAIL,
        password: ADMIN_PASSWORD,
        options: {
          data: { name: 'Test Admin' }
        }
      });

      // Now try to sign in
      const { data, error } = await supabase.auth.signInWithPassword({
        email: ADMIN_EMAIL,
        password: ADMIN_PASSWORD,
      });
      if (error) throw error;
      if (!data || !data.user) throw new Error('No user returned');
      return { user: data.user, session: data.session };
    });

    // STEP 2: supabase.auth.getSession() returns a non-null session
    sessionData = await verify('2', async () => {
      const { data, error } = await supabase.auth.getSession();
      if (error) throw error;
      if (!data || !data.session) throw new Error('No session returned');
      return data.session;
    });

    // STEP 3: Creating a product succeeds
    const productData = await verify('3', async () => {
      const { data, error } = await supabase
        .from('products')
        .insert([
          {
            category_id: null,
            name_fr: 'Test Product FR',
            name_ar: 'منتج اختبار',
            description_fr: 'Test description FR',
            description_ar: 'وصف الاختبار',
            slug: `test-product-${Date.now()}`,
            price: 99.99,
            stock: 10,
            is_active: true,
          },
        ])
        .select()
        .single();
      if (error) throw error;
      if (!data || !data.id) throw new Error('No product created');
      return data;
    });
    productId = productData.id;

    // STEP 4 & 5: Upload an image and verify it exists in storage
    imageFile = await verify('4', async () => {
      // Create a test image file
      const testImagePath = './test-image.jpg';
      const imageData = Buffer.from([0xff, 0xd8, 0xff, 0xe0]); // JPEG header
      fs.writeFileSync(testImagePath, imageData);

      const fileContent = fs.readFileSync(testImagePath);
      const fileName = `test-${Date.now()}.jpg`;

      const { data, error } = await supabase.storage
        .from('products')
        .upload(fileName, fileContent, { contentType: 'image/jpeg' });
      if (error) throw error;
      if (!data || !data.path) throw new Error('No file uploaded');

      // Verify file exists
      const { data: listData, error: listError } = await supabase.storage
        .from('products')
        .list('', { limit: 100 });
      if (listError) throw listError;

      const fileExists = listData.some((f) => f.name === fileName);
      if (!fileExists) throw new Error('File not found in bucket');

      fs.unlinkSync(testImagePath);
      return { path: data.path, fileName };
    });

    // STEP 5 (verified above): The file exists in the "products" Storage bucket
    console.log('\n✓ STEP 5: File verified in products bucket');

    // STEP 6: A row is inserted into product_images
    const imageRecord = await verify('6', async () => {
      const publicUrl = `${SUPABASE_URL}/storage/v1/object/public/products/${imageFile.path}`;
      const { data, error } = await supabase
        .from('product_images')
        .insert([
          {
            product_id: productId,
            image_url: publicUrl,
            path: imageFile.path,
            sort_order: 0,
          },
        ])
        .select()
        .single();
      if (error) throw error;
      if (!data || !data.id) throw new Error('No image record created');
      return data;
    });

    // STEP 7: products.image contains the generated public URL
    await verify('7', async () => {
      const publicUrl = `${SUPABASE_URL}/storage/v1/object/public/products/${imageFile.path}`;
      const { data, error } = await supabase
        .from('products')
        .update({ image: publicUrl })
        .eq('id', productId)
        .select()
        .single();
      if (error) throw error;
      if (!data.image) throw new Error('Image URL not set');
      return { image: data.image };
    });

    // STEP 8: Check that product exists with image and can be fetched
    const fetchedProduct = await verify('8', async () => {
      const { data, error } = await supabase
        .from('products')
        .select('*, images:product_images(*)')
        .eq('id', productId)
        .single();
      if (error) throw error;
      if (!data) throw new Error('Product not found');
      if (!data.image) throw new Error('Product image not set');
      if (!data.images || data.images.length === 0) throw new Error('No product_images records');
      return data;
    });

    // STEP 9-10: No 403 or 42501 errors (we've made it this far without them)
    results['step_9'] = { passed: true, message: 'No 403 Forbidden errors encountered' };
    results['step_10'] = { passed: true, message: 'No 42501 RLS errors encountered' };
    console.log('\n✓ STEP 9: No 403 Forbidden errors');
    console.log('✓ STEP 10: No 42501 RLS errors');

    // STEP 11: Clean up product
    await supabase.from('products').delete().eq('id', productId);

    // Summary
    console.log('\n' + '='.repeat(60));
    console.log('TEST SUMMARY');
    console.log('='.repeat(60));
    let passed = 0;
    let failed = 0;
    for (const [key, result] of Object.entries(results)) {
      if (result.passed) {
        console.log(`✓ ${key}`);
        passed++;
      } else {
        console.log(`✗ ${key}`);
        failed++;
      }
    }
    console.log(`\nTotal: ${passed} passed, ${failed} failed`);
  } catch (error) {
    console.error('\n' + '='.repeat(60));
    console.error('TEST FAILED');
    console.error('='.repeat(60));
    console.error('Error:', error.message);
    process.exit(1);
  }
}

runTests();
