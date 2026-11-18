<?php

namespace App\Services;

use App\Models\Rw;
use Illuminate\Support\Collection;

class HitungJarakService
{
    /**
     * Hitung jarak antara dua koordinat menggunakan formula Haversine (hasil dalam km).
     */
    public function hitung(float $lat1, float $lon1, float $lat2, float $lon2): float
    {
        $radiusBumiKm = 6371.0;

        $deltaLat = deg2rad($lat2 - $lat1);
        $deltaLon = deg2rad($lon2 - $lon1);

        $a = sin($deltaLat / 2) * sin($deltaLat / 2) +
            cos(deg2rad($lat1)) * cos(deg2rad($lat2)) *
            sin($deltaLon / 2) * sin($deltaLon / 2);

        $c = 2 * atan2(sqrt($a), sqrt(1 - $a));

        $jarakKm = $radiusBumiKm * $c;

        return round($jarakKm, 2);
    }

    /**
     * Ambil daftar RW aktif diurutkan berdasarkan jarak terdekat dari koordinat user.
     *
     * @return Collection<int, Rw>
     */
    public function getRwTerdekat(float $userLat, float $userLon, ?float $maxJarakKm = null): Collection
    {
        $batasJarak = $maxJarakKm ?? (float) config('lelekita.jarak_maks_km', 25.0);

        $daftarRw = Rw::query()
            ->where('is_active', true)
            ->with(['stocks.product'])
            ->get();

        return $daftarRw->map(function (Rw $rw) use ($userLat, $userLon) {
            $jarak = $this->hitung($userLat, $userLon, $rw->latitude, $rw->longitude);
            $rw->jarak_km = $jarak;

            return $rw;
        })
            ->filter(fn (Rw $rw) => $rw->jarak_km <= $batasJarak)
            ->sortBy('jarak_km')
            ->values();
    }
}
