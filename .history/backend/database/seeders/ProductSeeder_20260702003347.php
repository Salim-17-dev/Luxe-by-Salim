<?php

namespace Database\Seeders;

use App\Models\Category;
use App\Models\Product;
use Illuminate\Database\Seeder;
use Illuminate\Support\Str;

class ProductSeeder extends Seeder
{
    public function run(): void
    {
        $catalog = [
            'colliers' => [
                ['fr' => 'Collier Doré Perles Nacrées', 'ar' => 'قلادة ذهبية باللؤلؤ', 'price' => 249, 'compare' => 329],
                ['fr' => 'Collier Croissant Élégance', 'ar' => 'قلادة الهلال الأنيقة', 'price' => 199, 'compare' => null],
                ['fr' => 'Collier Multi-Rangs Doré', 'ar' => 'قلادة ذهبية متعددة الطبقات', 'price' => 279, 'compare' => null],
            ],
            'bracelets' => [
                ['fr' => 'Bracelet Jonc Doré', 'ar' => 'سوار ذهبي', 'price' => 149, 'compare' => null],
                ['fr' => 'Bracelet Chaîne Fine', 'ar' => 'سوار سلسلة رفيعة', 'price' => 129, 'compare' => 179],
                ['fr' => 'Bracelet Perles Beige', 'ar' => 'سوار لؤلؤي بيج', 'price' => 99, 'compare' => null],
            ],
            'bagues' => [
                ['fr' => 'Bague Solitaire Dorée', 'ar' => 'خاتم سوليتير ذهبي', 'price' => 179, 'compare' => null],
                ['fr' => 'Bague Torsadée Fine', 'ar' => 'خاتم ملتوي رفيع', 'price' => 119, 'compare' => null],
                ['fr' => 'Bague Ajustable Perle', 'ar' => 'خاتم قابل للتعديل باللؤلؤ', 'price' => 99, 'compare' => 139],
            ],
            'boucles-doreilles' => [
                ['fr' => "Boucles d'Oreilles Créoles Dorées", 'ar' => 'أقراط حلقية ذهبية', 'price' => 159, 'compare' => null],
                ['fr' => "Boucles d'Oreilles Perle Élégance", 'ar' => 'أقراط لؤلؤية أنيقة', 'price' => 139, 'compare' => null],
                ['fr' => "Boucles d'Oreilles Pendantes Dorées", 'ar' => 'أقراط معلقة ذهبية', 'price' => 169, 'compare' => 219],
            ],
            'parures' => [
                ['fr' => 'Parure Mariage Dorée', 'ar' => 'طقم زفاف ذهبي', 'price' => 549, 'compare' => 699],
                ['fr' => 'Parure Soirée Élégance', 'ar' => 'طقم سهرة أنيق', 'price' => 449, 'compare' => null],
                ['fr' => 'Parure Perles Beige', 'ar' => 'طقم لؤلؤي بيج', 'price' => 399, 'compare' => null],
            ],
            'sacs' => [
                ['fr' => 'Sac à Main Cuir Beige', 'ar' => 'حقيبة يد جلدية بيج', 'price' => 449, 'compare' => 599],
                ['fr' => 'Sac Bandoulière Doré', 'ar' => 'حقيبة كتف ذهبية', 'price' => 349, 'compare' => null],
                ['fr' => 'Sac Cabas Élégant', 'ar' => 'حقيبة تسوق أنيقة', 'price' => 299, 'compare' => null],
                ['fr' => 'Petit Sac Soirée Perlé', 'ar' => 'حقيبة سهرة صغيرة مرصعة', 'price' => 249, 'compare' => 319],
            ],
            'lunettes' => [
                ['fr' => 'Lunettes de Soleil Ovales Dorées', 'ar' => 'نظارات شمسية بيضاوية ذهبية', 'price' => 199, 'compare' => null],
                ['fr' => 'Lunettes de Soleil Cat-Eye', 'ar' => 'نظارات شمسية كات آي', 'price' => 179, 'compare' => 229],
                ['fr' => 'Lunettes de Soleil Rondes Vintage', 'ar' => 'نظارات شمسية دائرية كلاسيكية', 'price' => 159, 'compare' => null],
            ],
            'valises-cabine' => [
                ['fr' => 'Valise Cabine 20" Beige Élégance', 'ar' => 'حقيبة سفر صغيرة 20 بوصة بيج', 'price' => 899, 'compare' => 1099],
                ['fr' => 'Valise Cabine 20" Dorée Premium', 'ar' => 'حقيبة سفر صغيرة 20 بوصة ذهبية فاخرة', 'price' => 999, 'compare' => null],
                ['fr' => 'Valise Cabine 20" Rigide Voyage', 'ar' => 'حقيبة سفر صغيرة صلبة 20 بوصة', 'price' => 849, 'compare' => null],
            ],
        ];

        $descriptions = [
            'fr' => 'Un accessoire raffiné signé Bella Accessories, pensé pour sublimer votre style au quotidien comme lors de vos occasions spéciales. Finitions soignées et qualité durable.',
            'ar' => 'إكسسوار أنيق من Bella Accessories، مصمم لإبراز أناقتك في الحياة اليومية والمناسبات الخاصة. تشطيبات دقيقة وجودة تدوم طويلاً.',
        ];

        $stockPattern = [12, 0, 4, 20, 8, 3, 15, 25];
        $stockIndex = 0;
        $colorIndex = 0;

        foreach ($catalog as $slug => $products) {
            $category = Category::where('slug', $slug)->first();
            if (! $category) {
                continue;
            }

            foreach ($products as $i => $data) {
                $productSlug = Str::slug($data['fr']).'-'.$slug.'-'.($i + 1);
                $stock = $stockPattern[$stockIndex % count($stockPattern)];
                $stockIndex++;
                $color = Product::COLORS[$colorIndex % count(Product::COLORS)];
                $colorIndex++;

                $product = Product::firstOrCreate(
                    ['slug' => $productSlug],
                    [
                        'category_id' => $category->id,
                        'name' => ['fr' => $data['fr'], 'ar' => $data['ar']],
                        'description' => $descriptions,
                        'price' => $data['price'],
                        'compare_at_price' => $data['compare'],
                        'stock_quantity' => $stock,
                        'low_stock_threshold' => 5,
                        'is_featured' => $i === 0,
                        'sku' => strtoupper(Str::random(8)),
                        'color' => $color,
                    ]
                );

                if ($product->images()->count() === 0) {
                    $seed = $productSlug;
                    for ($imgIndex = 1; $imgIndex <= 3; $imgIndex++) {
                        $product->images()->create([
                            'path' => "https://picsum.photos/seed/{$seed}-{$imgIndex}/800/800",
                            'display_order' => $imgIndex,
                            'is_primary' => $imgIndex === 1,
                        ]);
                    }
                }
            }
        }
    }
}
