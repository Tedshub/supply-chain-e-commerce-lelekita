export interface User {
    id: number;
    name: string;
    email: string;
    email_verified_at?: string;
    role: 'user' | 'admin' | 'superadmin';
    role_label: string;
    rw_id?: number | null;
    rw?: {
        id: number;
        nama: string;
    } | null;
    latitude?: number | null;
    longitude?: number | null;
    alamat?: string | null;
    no_hp?: string | null;
    unread_notifications?: Array<{
        id: string;
        data: Record<string, any>;
        created_at: string;
    }>;
}

export interface Rw {
    id: number;
    nama: string;
    alamat: string;
    latitude: number;
    longitude: number;
    is_active: boolean;
    kontak: string;
    jam_pengambilan: string;
    deskripsi?: string | null;
    nama_bank?: string | null;
    nomor_rekening?: string | null;
    atas_nama_rekening?: string | null;
    midtrans_merchant_id?: string | null;
    midtrans_client_key?: string | null;
    midtrans_server_key?: string | null;
    has_custom_midtrans?: boolean;
    jarak_km?: number | null;
    stocks?: Array<{
        id: number;
        product_id: number;
        product_nama?: string | null;
        stok_kg: number;
        stok_dipesan_kg: number;
        stok_tersedia: number;
    }>;
    admins_count?: number;
}

export interface Product {
    id: number;
    nama: string;
    slug: string;
    deskripsi?: string | null;
    harga: number;
    harga_format: string;
    satuan: string;
    kg_per_unit: number;
    label?: string | null;
    gambar?: string | null;
    is_active: boolean;
    total_stok_tersedia: number;
}

export interface StockOpname {
    id: number;
    rw_id: number;
    rw_nama?: string | null;
    product_id: number;
    product_nama?: string | null;
    stok_sistem: number;
    stok_fisik: number;
    selisih: number;
    catatan?: string | null;
    dilakukan_oleh?: string | null;
    tanggal?: string | null;
}

export interface Payment {
    id: number;
    midtrans_order_id?: string;
    snap_token?: string | null;
    metode?: string | null;
    bukti_transfer?: string | null;
    bukti_transfer_url?: string | null;
    catatan_admin?: string | null;
    status: {
        value: string;
        label: string;
    };
    paid_at?: string | null;
    dikonfirmasi_pada?: string | null;
    dikonfirmasi_oleh?: string | null;
}

export interface OrderAllocation {
    id: number;
    order_id: number;
    order?: {
        id: number;
        kode_pesanan: string;
        total_harga: number;
        total_harga_format: string;
        catatan?: string | null;
        created_at?: string | null;
        status: {
            value: string;
            label: string;
            badge_color: string;
        };
        user?: {
            id: number;
            name: string;
            email: string;
            no_hp?: string | null;
        } | null;
        payment?: Payment | null;
    } | null;
    order_item_id: number;
    product?: {
        id: number;
        nama: string;
    } | null;
    rw_id: number;
    rw?: {
        id: number;
        nama: string;
        alamat: string;
        kontak: string;
        jam_pengambilan: string;
        latitude: number;
        longitude: number;
        nama_bank?: string | null;
        nomor_rekening?: string | null;
        atas_nama_rekening?: string | null;
    } | null;
    dialihkan_dari_rw?: {
        id: number;
        nama: string;
    } | null;
    jumlah_kg: number;
    jarak_km: number;
    status: {
        value: string;
        label: string;
    };
    dialokasikan_oleh: string;
    can_be_shifted: boolean;
    pickup_logs?: Array<{
        id: number;
        dari_rw: string | null;
        ke_rw: string | null;
        alasan: string;
        dilakukan_oleh: string | null;
        waktu: string;
    }>;
}

export interface OrderItem {
    id: number;
    product_id: number;
    nama_produk: string | null;
    qty: number;
    harga_satuan: number;
    harga_satuan_format: string;
    subtotal: number;
    subtotal_format: string;
    total_kg: number;
}

export interface Order {
    id: number;
    kode_pesanan: string;
    user?: {
        id: number;
        name: string;
        email: string;
        no_hp?: string | null;
    } | null;
    latitude: number;
    longitude: number;
    alamat_snapshot: string;
    total_harga: number;
    total_harga_format: string;
    status: {
        value: string;
        label: string;
        badge_color: string;
    };
    catatan?: string | null;
    expired_at?: string | null;
    created_at: string;
    items: OrderItem[];
    allocations?: OrderAllocation[];
    rw_bank?: {
        id: number;
        nama: string;
        nama_bank: string | null;
        nomor_rekening: string | null;
        atas_nama_rekening: string | null;
    } | null;
    payment?: Payment | null;
}

export type PageProps<
    T extends Record<string, unknown> = Record<string, unknown>,
> = T & {
    auth: {
        user: User;
    };
    flash?: {
        success?: string | null;
        error?: string | null;
        info?: string | null;
    };
};
