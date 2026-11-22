<!DOCTYPE html>
<html lang="{{ str_replace('_', '-', app()->getLocale()) }}">
    <head>
        <meta charset="utf-8">
        <meta name="viewport" content="width=device-width, initial-scale=1">

        <title inertia>LeleKita — Lele Segar Dekat dan Pasti</title>

        <!-- SEO Primary Meta Tags -->
        <meta name="title" content="LeleKita — Lele Segar Dekat dan Pasti" />
        <meta name="description" content="Pesan lele hidup atau lele bersih berkualitas langsung dari kolam bioflok RW terdekat di lingkungan Anda. Stok real-time, bayar via transfer bank atau COD di tempat." />
        <meta name="keywords" content="lele segar, lele bioflok, beli lele terdekat, lele semarang, budidaya lele rw, kelompok kolam lele, lelekita" />
        <meta name="author" content="LeleKita" />
        <meta name="robots" content="index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1" />
        <link rel="canonical" href="{{ url()->current() }}" />

        <!-- Google Search Console Verification -->
        @if(env('GOOGLE_SITE_VERIFICATION'))
        <meta name="google-site-verification" content="{{ env('GOOGLE_SITE_VERIFICATION') }}" />
        @endif

        <!-- Open Graph / Facebook / WhatsApp -->
        <meta property="og:type" content="website" />
        <meta property="og:url" content="{{ url()->current() }}" />
        <meta property="og:title" content="LeleKita — Lele Segar Dekat dan Pasti" />
        <meta property="og:description" content="Pesan lele hidup atau lele bersih berkualitas langsung dari kolam bioflok RW terdekat di lingkungan Anda. Stok real-time, ambil segar tanpa antre." />
        <meta property="og:image" content="{{ asset('lele.png') }}" />
        <meta property="og:locale" content="id_ID" />
        <meta property="og:site_name" content="LeleKita" />

        <!-- Twitter Card -->
        <meta name="twitter:card" content="summary_large_image" />
        <meta name="twitter:url" content="{{ url()->current() }}" />
        <meta name="twitter:title" content="LeleKita — Lele Segar Dekat dan Pasti" />
        <meta name="twitter:description" content="Pesan lele hidup atau lele bersih segar langsung dari kolam bioflok RW terdekat di lingkungan Anda." />
        <meta name="twitter:image" content="{{ asset('lele.png') }}" />

        <!-- Structured Data (JSON-LD) Schema.org untuk Google Search -->
        <script type="application/ld+json">
        {!! json_encode([
            '@context' => 'https://schema.org',
            '@type' => 'LocalBusiness',
            'name' => 'LeleKita',
            'url' => url('/'),
            'logo' => asset('icon_lele.png'),
            'image' => asset('lele.png'),
            'description' => 'Platform pemesanan lele bioflok segar berkualitas langsung dari jaringan kelompok kolam RW terdekat.',
            'priceRange' => '$$',
            'currenciesAccepted' => 'IDR',
            'paymentAccepted' => 'Cash, Bank Transfer',
            'address' => [
                '@type' => 'PostalAddress',
                'addressLocality' => 'Semarang',
                'addressRegion' => 'Jawa Tengah',
                'addressCountry' => 'ID',
            ],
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
