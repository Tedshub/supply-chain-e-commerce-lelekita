<?php

use App\Enums\UserRole;
use App\Http\Controllers\Admin\DashboardController as AdminDashboardController;
use App\Http\Controllers\Admin\OrderController as AdminOrderController;
use App\Http\Controllers\Admin\ReportController as AdminReportController;
use App\Http\Controllers\Admin\RwProfileController as AdminRwProfileController;
use App\Http\Controllers\Admin\StockOpnameController as AdminStockOpnameController;
use App\Http\Controllers\LandingPageController;
use App\Http\Controllers\PaymentProofController;
use App\Http\Controllers\ProductImageController;
use App\Http\Controllers\ProfileController;
use App\Http\Controllers\Superadmin\AdminController as SuperadminAdminController;
use App\Http\Controllers\Superadmin\DashboardController as SuperadminDashboardController;
use App\Http\Controllers\Superadmin\OrderController as SuperadminOrderController;
use App\Http\Controllers\Superadmin\PaymentController as SuperadminPaymentController;
use App\Http\Controllers\Superadmin\ProductController as SuperadminProductController;
use App\Http\Controllers\Superadmin\ReportController;
use App\Http\Controllers\Superadmin\RwController as SuperadminRwController;
use App\Http\Controllers\Superadmin\UserController as SuperadminUserController;
use App\Http\Controllers\User\OrderController as UserOrderController;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Route;

// Public routes
Route::get('/', [LandingPageController::class, 'index'])->name('home');
Route::get('/kolam/{rw}', [LandingPageController::class, 'detailKatalogRw'])->name('rw.catalog');
Route::get('/api/rw-terdekat', [LandingPageController::class, 'cekRwTerdekat'])->name('api.rw_terdekat');
Route::get('/products/image/{filename}', [ProductImageController::class, 'show'])->name('products.image');
Route::get('/sitemap.xml', [LandingPageController::class, 'sitemap'])->name('sitemap');

// Dashboard dispatcher based on user role
Route::get('/dashboard', function (Request $request) {
    $user = $request->user();

    if ($user->role === UserRole::Superadmin) {
        return redirect()->route('superadmin.dashboard');
    }

    if ($user->role === UserRole::Admin) {
        return redirect()->route('admin.dashboard');
    }

    return redirect()->route('user.orders.index');
})->middleware(['auth'])->name('dashboard');

// Profile & Private Payment/Refund Proof routes
Route::middleware('auth')->group(function () {
    Route::get('/profile', [ProfileController::class, 'edit'])->name('profile.edit');
    Route::patch('/profile', [ProfileController::class, 'update'])->name('profile.update');
    Route::delete('/profile', [ProfileController::class, 'destroy'])->name('profile.destroy');
    Route::get('/pembayaran/{payment}/bukti/{filename?}', [PaymentProofController::class, 'show'])->name('payments.bukti');
    Route::get('/pembayaran/{payment}/bukti-refund/{filename?}', [PaymentProofController::class, 'showRefund'])->name('payments.bukti_refund');
});

// Public Checkout / Halaman Keranjang (bisa dibuka tamu tanpa login)
Route::get('/checkout', [UserOrderController::class, 'checkout'])->name('user.checkout');

// User / Pembeli routes (wajib login & role:user)
Route::middleware(['auth', 'role:user'])->group(function () {
    Route::post('/checkout', [UserOrderController::class, 'store'])->name('user.checkout.store');
    Route::get('/pesanan', [UserOrderController::class, 'index'])->name('user.orders.index');
    Route::get('/pesanan/{order}', [UserOrderController::class, 'show'])->name('user.orders.show');
    Route::post('/pesanan/{order}/upload-bukti', [UserOrderController::class, 'uploadBukti'])->name('user.orders.upload_bukti');
    Route::post('/pesanan/{order}/batal', [UserOrderController::class, 'cancel'])->name('user.orders.cancel');
});

// Admin RW routes
Route::middleware(['auth', 'role:admin'])->prefix('admin')->name('admin.')->group(function () {
    Route::get('/dashboard', [AdminDashboardController::class, 'index'])->name('dashboard');
    Route::get('/pesanan', [AdminOrderController::class, 'index'])->name('orders.index');
    Route::post('/alokasi/{alokasi}/konfirmasi-pembayaran', [AdminOrderController::class, 'konfirmasiPembayaran'])->name('allocations.confirm_payment');
    Route::post('/alokasi/{alokasi}/tolak-pembayaran', [AdminOrderController::class, 'tolakPembayaran'])->name('allocations.reject_payment');
    Route::post('/alokasi/{alokasi}/refund', [AdminOrderController::class, 'prosesRefund'])->name('allocations.refund');
    Route::post('/alokasi/{alokasi}/siap-diambil', [AdminOrderController::class, 'tandaiSiapDiambil'])->name('allocations.ready');
    Route::post('/alokasi/{alokasi}/selesai', [AdminOrderController::class, 'selesaikanPengambilan'])->name('allocations.complete');
    Route::post('/alokasi/{alokasi}/geser', [AdminOrderController::class, 'geser'])->name('allocations.shift');
    Route::get('/stock-opname', [AdminStockOpnameController::class, 'index'])->name('stock_opname.index');
    Route::post('/stock-opname', [AdminStockOpnameController::class, 'store'])->name('stock_opname.store');
    Route::get('/profil-rw', [AdminRwProfileController::class, 'edit'])->name('rw_profile.edit');
    Route::put('/profil-rw', [AdminRwProfileController::class, 'update'])->name('rw_profile.update');
    Route::get('/laporan', [AdminReportController::class, 'index'])->name('reports.index');
    Route::get('/laporan/penjualan/excel', [AdminReportController::class, 'exportPenjualan'])->name('reports.sales_excel');
    Route::get('/laporan/stok/excel', [AdminReportController::class, 'exportStokRw'])->name('reports.stock_excel');
});

// Superadmin routes
Route::middleware(['auth', 'role:superadmin'])->prefix('superadmin')->name('superadmin.')->group(function () {
    Route::get('/dashboard', [SuperadminDashboardController::class, 'index'])->name('dashboard');
    Route::get('/rw', [SuperadminRwController::class, 'index'])->name('rw.index');
    Route::post('/rw', [SuperadminRwController::class, 'store'])->name('rw.store');
    Route::put('/rw/{rw}', [SuperadminRwController::class, 'update'])->name('rw.update');
    Route::post('/rw/{rw}/toggle', [SuperadminRwController::class, 'toggleActive'])->name('rw.toggle');
    Route::get('/produk', [SuperadminProductController::class, 'index'])->name('products.index');
    Route::post('/produk', [SuperadminProductController::class, 'store'])->name('products.store');
    Route::put('/produk/{product}', [SuperadminProductController::class, 'update'])->name('products.update');
    Route::post('/produk/{product}/toggle', [SuperadminProductController::class, 'toggleActive'])->name('products.toggle');
    Route::get('/pesanan', [SuperadminOrderController::class, 'index'])->name('orders.index');
    Route::get('/pembayaran', [SuperadminPaymentController::class, 'index'])->name('payments.index');
    Route::get('/admin-rw', [SuperadminAdminController::class, 'index'])->name('admins.index');
    Route::post('/admin-rw', [SuperadminAdminController::class, 'store'])->name('admins.store');
    Route::get('/users', [SuperadminUserController::class, 'index'])->name('users.index');
    Route::post('/users', [SuperadminUserController::class, 'store'])->name('users.store');
    Route::patch('/users/{user}/password', [SuperadminUserController::class, 'updatePassword'])->name('users.update_password');
    Route::delete('/users/{user}', [SuperadminUserController::class, 'destroy'])->name('users.destroy');
    Route::get('/laporan', [ReportController::class, 'index'])->name('reports.index');
    Route::get('/laporan/penjualan/excel', [ReportController::class, 'exportPenjualan'])->name('reports.sales_excel');
    Route::get('/laporan/stok/excel', [ReportController::class, 'exportStokSemuaRw'])->name('reports.stock_excel');
});

require __DIR__.'/auth.php';
