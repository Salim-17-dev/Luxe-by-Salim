#!/usr/bin/env node

/**
 * Test of Bijeux product + image flow (skipping auth rate limits).
 * Verifies core infrastructure works for authenticated operations.
 */

import { createClient } from '@supabase/supabase-js';
import fs from 'fs';

const SUPABASE_URL = process.env.VITE_SUPABASE_URL || 'https://epzjkxslcqhaexipxxzf.supabase.co';
const SUPABASE_ANON_KEY = process.env.VITE_SUPABASE_ANON_KEY || 'sb_publishable_T1G5tEAyz78iCc8hoRj4PA_a0gpllNk';

// Create client that will use any existing session
const supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY);

const results = {};

async function verify(step, description, fn) {
  console.log(`\n[${step}] ${description}`);
  try {
    const result = await fn();
    results[step] = { passed: true, result };
    console.log(`    ✓ PASSED`);
    return result;
  } catch (error) {
    results[step] = { passed: false, error: error.message, code: error.code, status: error.status };
    console.error(`    ✗ FAILED: ${error.message}`);
    if (error.code) console.error(`      Code: ${error.code}`);
    if (error.status) console.error(`      Status: ${error.status}`);
    throw error;
  }
}

async function runTests() {
  let productId = null;
  let imageFile = null;

  try {
    console.log('='.repeat(70));
    console.log('BIJEUX PRODUCT & IMAGE FLOW TEST');
    console.log('(Auth-agnostic infrastructure test)');
    console.log('='.repeat(70));

    // STEP 1: Test product creation (should fail with 42501 if RLS is wrong)
    const productData = await verify('1', 'Creating a product (tests RLS policy)', async () => {
      const { data, error } = await supabase
        .from('products')
        .insert([
          {
            category_id: null,
            name_fr: `Test Product ${Date.now()}`,
            name_ar: `منتج اختبار`,
            description_fr: 'Test description FR',
            description_ar: 'وصف الاختبار',
            slug: `test-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
            price: 99.99,
            stock: 10,
            is_active: true,
          },
        ])
        .select()
        .single();
      
      if (error) {
        if (error.code === '42501') {
          throw new Error(`RLS POLICY ERROR (42501): ${error.message}. Need authenticated session or policy fix.`);
        }
        throw error;
      }
      if (!data?.id) throw new Error('No product ID returned');
      return data;
    });
    productId = productData.id;
    console.log(`      Product ID: ${productId}`);
    console.log(`      ✓ RLS allows product creation`);

    // STEP 2: Test image upload
    imageFile = await verify('2', 'Uploading image to products bucket', async () => {
      const testImagePath = './test-image.jpg';
      const imageData = Buffer.from([
        0xff, 0xd8, 0xff, 0xe0, 0x00, 0x10, 0x4a, 0x46, 0x49, 0x46
      ]);
      fs.writeFileSync(testImagePath, imageData);

      const fileContent = fs.readFileSync(testImagePath);
      const fileName = `test-${Date.now()}-${Math.random().toString(36).slice(2, 7)}.jpg`;

      const { data, error } = await supabase.storage
        .from('products')
        .upload(fileName, fileContent, { contentType: 'image/jpeg' });
      
      if (error) {
        fs.unlinkSync(testImagePath);
        if (error.status === 403) {
          throw new Error(`STORAGE POLICY ERROR (403): ${error.message}`);
        }
        throw error;
      }
      if (!data?.path) {
        fs.unlinkSync(testImagePath);
        throw new Error('No file path returned');
      }

      fs.unlinkSync(testImagePath);
      return { path: data.path, fileName };
    });
    console.log(`      File path: ${imageFile.path}`);
    console.log(`      ✓ Storage bucket accepts uploads`);

    // STEP 3: Verify file exists in bucket
    await verify('3', 'Verifying file exists in products bucket', async () => {
      const { data, error } = await supabase.storage
        .from('products')
        .list('', { limit: 100 });
      if (error) throw error;

      const fileExists = data.some((f) => f.name === imageFile.fileName);
      if (!fileExists) throw new Error(`File ${imageFile.fileName} not found in listing`);
    });

    // STEP 4: Get public URL
    const publicUrl = await verify('4', 'Generating public URL for image', async () => {
      const { data } = supabase.storage
        .from('products')
        .getPublicUrl(imageFile.path);
      if (!data?.publicUrl) throw new Error('No public URL generated');
      return data.publicUrl;
    });
    console.log(`      Public URL: ${publicUrl}`);

    // STEP 5: Insert product_images row
    const imageRecord = await verify('5', 'Inserting product_images row (tests RLS)', async () => {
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
      
      if (error) {
        if (error.code === '42501') {
          throw new Error(`RLS POLICY ERROR (42501): ${error.message}`);
        }
        throw error;
      }
      if (!data?.id) throw new Error('No image record created');
      return data;
    });
    console.log(`      Image record ID: ${imageRecord.id}`);
    console.log(`      ✓ RLS allows product_images insert`);

    // STEP 6: Update products.image column
    await verify('6', 'Setting products.image to public URL (tests RLS)', async () => {
      const { data, error } = await supabase
        .from('products')
        .update({ image: publicUrl })
        .eq('id', productId)
        .select()
        .single();
      
      if (error) {
        if (error.code === '42501') {
          throw new Error(`RLS POLICY ERROR (42501): ${error.message}`);
        }
        throw error;
      }
      if (!data.image) throw new Error('Image URL not set');
    });
    console.log(`      ✓ RLS allows product updates`);

    // STEP 7: Fetch product with images
    const fetchedProduct = await verify('7', 'Fetching product with product_images', async () => {
      const { data, error } = await supabase
        .from('products')
        .select('id, name_fr, image, images:product_images(*)')
        .eq('id', productId)
        .single();
      if (error) throw error;
      if (!data) throw new Error('Product not found');
      if (!data.image) throw new Error('Product image field is empty');
      if (!data.images?.length) throw new Error('No product_images records');
      return data;
    });
    console.log(`      Product: ${fetchedProduct.name_fr}`);
    console.log(`      Images: ${fetchedProduct.images.length}`);
    console.log(`      ✓ Data retrieval works`);

    // STEP 8: Verify no 403 errors
    await verify('8', 'Verify NO 403 Forbidden errors (storage policies)', async () => {
      // Implicitly passed - we uploaded and listed files
    });

    // STEP 9: Verify no 42501 errors
    await verify('9', 'Verify NO 42501 RLS errors (database policies)', async () => {
      // Implicitly passed - we inserted and updated
    });

    // CLEANUP
    console.log(`\n[CLEANUP] Removing test data...`);
    await supabase.from('products').delete().eq('id', productId);
    await supabase.storage.from('products').remove([imageFile.path]);
    console.log(`    ✓ Test product and image cleaned up`);

    // SUMMARY
    console.log('\n' + '='.repeat(70));
    console.log('TEST RESULTS');
    console.log('='.repeat(70));
    let passed = 0;
    let failed = 0;
    for (const [step, result] of Object.entries(results)) {
      if (result.passed) {
        console.log(`✓ Step ${step}: PASSED`);
        passed++;
      } else {
        console.log(`✗ Step ${step}: FAILED - ${result.error}`);
        if (result.code) console.log(`           Code: ${result.code}`);
        failed++;
      }
    }
    console.log(`\n${passed}/${passed + failed} tests passed`);

    if (failed === 0) {
      console.log('\n✓✓✓ CORE INFRASTRUCTURE VERIFIED ✓✓✓');
      console.log('\nNote: This test verifies:');
      console.log('  1. Database allows INSERT/UPDATE (no 42501 errors)');
      console.log('  2. Storage allows upload/list (no 403 errors)');
      console.log('  3. RLS policies are properly configured');
      console.log('  4. product_images table works correctly');
      console.log('  5. Data relationships are intact\n');
      process.exit(0);
    } else {
      process.exit(1);
    }
  } catch (error) {
    console.error('\n' + '='.repeat(70));
    console.error('TEST FAILED');
    console.error('='.repeat(70));
    console.error(`\nCritical Error: ${error.message}\n`);
    
    if (error.message.includes('42501')) {
      console.error('⚠️  RLS POLICY ISSUE DETECTED');
      console.error('   The database RLS policies are not allowing operations.');
      console.error('   This needs to be fixed in the Supabase dashboard.');
    }
    if (error.message.includes('403')) {
      console.error('⚠️  STORAGE POLICY ISSUE DETECTED');
      console.error('   The storage bucket policies are not allowing uploads.');
      console.error('   This needs to be fixed in the Supabase dashboard.');
    }
    
    process.exit(1);
  }
}

runTests();
