{!! '<'.'?xml version="1.0" encoding="UTF-8"?'.'>' !!}
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"
        xmlns:image="http://www.google.com/schemas/sitemap-image/1.1">
    <!-- Halaman Utama / Beranda Publik -->
    <url>
        <loc>{{ $baseUrl }}</loc>
        <lastmod>{{ date('Y-m-d') }}</lastmod>
        <changefreq>daily</changefreq>
        <priority>1.0</priority>
        <image:image>
            <image:loc>{{ asset('lele.png') }}</image:loc>
            <image:title>Lele Kita Kembangarum — Lele Segar Bioflok Semarang</image:title>
            <image:caption>Pemesanan lele bioflok segar langsung dari kolam RW Kembangarum</image:caption>
        </image:image>
    </url>

    <!-- Halaman Keranjang & Checkout -->
    <url>
        <loc>{{ $baseUrl }}/checkout</loc>
        <lastmod>{{ date('Y-m-d') }}</lastmod>
        <changefreq>weekly</changefreq>
        <priority>0.6</priority>
    </url>

    <!-- Halaman Katalog Tiap RW Aktif -->
    @foreach ($daftarRw as $rw)
    <url>
        <loc>{{ $baseUrl }}/kolam/{{ $rw->id }}</loc>
        <lastmod>{{ $rw->updated_at ? $rw->updated_at->format('Y-m-d') : date('Y-m-d') }}</lastmod>
        <changefreq>daily</changefreq>
        <priority>0.8</priority>
    </url>
    @endforeach
</urlset>
