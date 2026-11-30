<!DOCTYPE html>
<html lang="{{ str_replace('_', '-', app()->getLocale()) }}">
    <head>
        <meta charset="utf-8">
        <meta name="viewport" content="width=device-width, initial-scale=1">

        <title inertia>Lele Kita Kembangarum — Lele Segar Bioflok Dekat & Pasti | LeleKita</title>

        <!-- SEO Primary Meta Tags -->
        <meta name="title" content="Lele Kita Kembangarum — Lele Segar Bioflok Dekat & Pasti | LeleKita" />
        <meta name="description" content="Lele Kita Kembangarum — Pusat pemesanan lele bioflok segar, lele konsumsi hidup, dan lele bersih siap masak langsung dari kelompok kolam RW Kelurahan Kembangarum, Semarang Barat. Jual lele terdekat, stok real-time, bayar via transfer bank atau COD di tempat." />
        <meta name="keywords" content="lele kita kembangarum, lelekita kembangarum, lele kembangarum, lele kembangarum semarang, beli lele kembangarum, kolam lele kembangarum, lele segar semarang, jual lele semarang barat, lele bioflok terdekat, beli lele terdekat, pesan lele online, lele konsumsi segar, lele hidup terdekat, lele bersih siap masak, budidaya lele bioflok rw, lelekita, lele kita, supplier lele segar semarang, harga lele per kg semarang" />
        <meta name="author" content="LeleKita Kembangarum" />
        <meta name="robots" content="index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1" />
        <meta name="geo.region" content="ID-JT" />
        <meta name="geo.placename" content="Kembangarum, Semarang Barat" />
        <meta name="geo.position" content="-6.995549;110.373614" />
        <meta name="ICBM" content="-6.995549, 110.373614" />
        <link rel="canonical" href="{{ url()->current() }}" />

        <!-- Google Search Console Verification -->
        @if(env('GOOGLE_SITE_VERIFICATION'))
        <meta name="google-site-verification" content="{{ env('GOOGLE_SITE_VERIFICATION') }}" />
        @endif

        <!-- Open Graph / Facebook / WhatsApp -->
        <meta property="og:type" content="website" />
        <meta property="og:url" content="{{ url()->current() }}" />
        <meta property="og:title" content="Lele Kita Kembangarum — Lele Segar Bioflok Dekat & Pasti | LeleKita" />
        <meta property="og:description" content="Lele Kita Kembangarum — Pusat pemesanan lele bioflok segar berkualitas langsung dari kolam RW Kelurahan Kembangarum, Semarang Barat. Stok real-time, bayar di tempat (COD) atau transfer." />
        <meta property="og:image" content="{{ asset('lele.png') }}" />
        <meta property="og:locale" content="id_ID" />
        <meta property="og:site_name" content="LeleKita Kembangarum" />

        <!-- Twitter Card -->
        <meta name="twitter:card" content="summary_large_image" />
        <meta name="twitter:url" content="{{ url()->current() }}" />
        <meta name="twitter:title" content="Lele Kita Kembangarum — Lele Segar Bioflok Dekat & Pasti | LeleKita" />
        <meta name="twitter:description" content="Lele Kita Kembangarum — Pesan lele bioflok segar langsung dari kolam warga RW Kelurahan Kembangarum, Semarang Barat." />
        <meta name="twitter:image" content="{{ asset('lele.png') }}" />

        <!-- Structured Data (JSON-LD) Schema.org untuk Google Search -->
        <script type="application/ld+json">
        {!! json_encode([
            '@context' => 'https://schema.org',
            '@type' => 'LocalBusiness',
            'name' => 'Lele Kita Kembangarum',
            'alternateName' => ['LeleKita', 'LeleKita Kembangarum', 'Lele Kembangarum', 'Budidaya Lele RW Kembangarum', 'Lele Segar Semarang'],
            'url' => url('/'),
            'logo' => asset('icon_lele.png'),
            'image' => asset('lele.png'),
            'description' => 'Platform pemesanan lele bioflok segar, lele hidup, dan lele bersih langsung dari kelompok kolam RW Kelurahan Kembangarum, Kecamatan Semarang Barat.',
            'priceRange' => '$$',
            'currenciesAccepted' => 'IDR',
            'paymentAccepted' => 'Cash, Bank Transfer',
            'address' => [
                '@type' => 'PostalAddress',
                'streetAddress' => 'Kelurahan Kembangarum, Kecamatan Semarang Barat',
                'addressLocality' => 'Kembangarum, Semarang Barat',
                'addressRegion' => 'Jawa Tengah',
                'postalCode' => '50183',
                'addressCountry' => 'ID',
            ],
            'geo' => [
                '@type' => 'GeoCoordinates',
                'latitude' => -6.995549,
                'longitude' => 110.373614,
            ],
            'areaServed' => [
                'Kembangarum',
                'Semarang Barat',
                'Kota Semarang',
                'Jawa Tengah',
            ],
            'keywords' => 'Lele Kita kembangarum, lele bioflok semarang, beli lele segar terdekat, kolam lele kembangarum, lelekita',
        ], JSON_UNESCAPED_SLASHES | JSON_PRETTY_PRINT) !!}
        </script>

        <!-- Favicon -->
        <link rel="icon" type="image/png" href="/icon_lele.png">
        <link rel="shortcut icon" type="image/png" href="/icon_lele.png">
        <link rel="apple-touch-icon" href="/icon_lele.png">

        <!-- Google Fonts: DM Sans -->
        <link rel="preconnect" href="https://fonts.googleapis.com">
        <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
        <link href="https://fonts.googleapis.com/css2?family=DM+Sans:ital,opsz,wght@0,9..40,400..800;1,9..40,400..800&display=swap" rel="stylesheet">

        <!-- Leaflet CSS -->
        <link rel="stylesheet" href="https://unpkg.com/leaflet@1.9.4/dist/leaflet.css" integrity="sha256-p4NxAoJBhIIN+hmNHrzRCf9tD/miZyoHS5obTRR9BMY=" crossorigin="" />

        <!-- Scripts -->
        @routes
        @viteReactRefresh
        @vite(['resources/js/app.tsx', "resources/js/Pages/{$page['component']}.tsx"])
        @inertiaHead
    </head>
    <body class="font-sans antialiased text-[#17302B] bg-[#F6F2EA]">
        @inertia
    </body>
</html>
