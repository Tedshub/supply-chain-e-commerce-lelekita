export interface CartItem {
    product_id: number;
    rw_id?: number;
    rw_nama?: string;
    rw_alamat?: string;
    rw_kontak?: string;
    rw_jam_pengambilan?: string;
    rw_nama_bank?: string;
    rw_nomor_rekening?: string;
    rw_atas_nama_rekening?: string;
    nama: string;
    harga: number;
    harga_format: string;
    satuan: string;
    kg_per_unit: number;
    qty: number;
    gambar?: string | null;
}

const CART_KEY = 'lelekita_keranjang';

export const ambilKeranjang = (): CartItem[] => {
    if (typeof window === 'undefined') return [];
    try {
        const data = localStorage.getItem(CART_KEY);
        return data ? JSON.parse(data) : [];
    } catch {
        return [];
    }
};

export const simpanKeranjang = (items: CartItem[]): void => {
    if (typeof window === 'undefined') return;
    try {
        localStorage.setItem(CART_KEY, JSON.stringify(items));
        window.dispatchEvent(new Event('cart-updated'));
    } catch (e) {
        console.error('Gagal menyimpan keranjang', e);
    }
};

export const tambahKeKeranjang = (
    produk: {
        id: number;
        nama: string;
        harga: number;
        harga_format: string;
        satuan: string;
        kg_per_unit: number;
        gambar?: string | null;
    },
    jumlah = 1,
    rw?: {
        id: number;
        nama: string;
        alamat?: string;
        kontak?: string;
        jam_pengambilan?: string;
        nama_bank?: string;
        nomor_rekening?: string;
        atas_nama_rekening?: string;
    }
): void => {
    const keranjangSaatIni = ambilKeranjang();
    const indexAda = keranjangSaatIni.findIndex(
        (item) => item.product_id === produk.id && (rw ? item.rw_id === rw.id : !item.rw_id)
    );

    if (indexAda > -1) {
        keranjangSaatIni[indexAda].qty += jumlah;
    } else {
        keranjangSaatIni.push({
            product_id: produk.id,
            rw_id: rw?.id,
            rw_nama: rw?.nama,
            rw_alamat: rw?.alamat,
            rw_kontak: rw?.kontak,
            rw_jam_pengambilan: rw?.jam_pengambilan,
            rw_nama_bank: rw?.nama_bank,
            rw_nomor_rekening: rw?.nomor_rekening,
            rw_atas_nama_rekening: rw?.atas_nama_rekening,
            nama: produk.nama,
            harga: produk.harga,
            harga_format: produk.harga_format,
            satuan: produk.satuan,
            kg_per_unit: produk.kg_per_unit,
            qty: jumlah,
            gambar: produk.gambar,
        });
    }

    simpanKeranjang(keranjangSaatIni);
};

export const ubahQtyKeranjang = (productId: number, qty: number, rwId?: number): void => {
    let keranjangSaatIni = ambilKeranjang();
    if (qty <= 0) {
        keranjangSaatIni = keranjangSaatIni.filter(
            (item) => !(item.product_id === productId && (rwId ? item.rw_id === rwId : true))
        );
    } else {
        const item = keranjangSaatIni.find(
            (i) => i.product_id === productId && (rwId ? i.rw_id === rwId : true)
        );
        if (item) {
            item.qty = qty;
        }
    }
    simpanKeranjang(keranjangSaatIni);
};

export const kosongkanKeranjang = (): void => {
    if (typeof window === 'undefined') return;
    localStorage.removeItem(CART_KEY);
    window.dispatchEvent(new Event('cart-updated'));
};
