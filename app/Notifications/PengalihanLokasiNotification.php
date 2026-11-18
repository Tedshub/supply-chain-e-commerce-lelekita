<?php

namespace App\Notifications;

use App\Models\Order;
use App\Models\OrderAllocation;
use App\Models\Rw;
use Illuminate\Bus\Queueable;
use Illuminate\Notifications\Messages\MailMessage;
use Illuminate\Notifications\Notification;

class PengalihanLokasiNotification extends Notification
{
    use Queueable;

    public function __construct(
        public Order $order,
        public OrderAllocation $alokasi,
        public Rw $rwAsal,
        public Rw $rwTujuan,
        public string $alasan
    ) {}

    /**
     * Get the notification's delivery channels.
     *
     * @return array<int, string>
     */
    public function via(object $notifiable): array
    {
        return ['database'];
    }

    /**
     * Get the mail representation of the notification.
     */
    public function toMail(object $notifiable): MailMessage
    {
        return (new MailMessage)
            ->subject('Perubahan Lokasi Pengambilan Pesanan LeleKita: '.$this->order->kode_pesanan)
            ->line("Lokasi pengambilan pesanan Anda telah dialihkan ke {$this->rwTujuan->nama}.")
            ->line("Alamat: {$this->rwTujuan->alamat}")
            ->line("Jam Pengambilan: {$this->rwTujuan->jam_pengambilan}")
            ->line("Alasan: {$this->alasan}")
            ->action('Lihat Detail Pesanan', url('/pesanan/'.$this->order->id));
    }

    /**
     * Get the array representation of the notification.
     *
     * @return array<string, mixed>
     */
    public function toArray(object $notifiable): array
    {
        return [
            'order_id' => $this->order->id,
            'kode_pesanan' => $this->order->kode_pesanan,
            'order_allocation_id' => $this->alokasi->id,
            'rw_asal' => $this->rwAsal->nama,
            'rw_tujuan' => $this->rwTujuan->nama,
            'alamat_tujuan' => $this->rwTujuan->alamat,
            'jam_pengambilan' => $this->rwTujuan->jam_pengambilan,
            'kontak_rw' => $this->rwTujuan->kontak,
            'jumlah_kg' => $this->alokasi->jumlah_kg,
            'alasan' => $this->alasan,
            'pesan' => "Titik pengambilan pesanan {$this->order->kode_pesanan} dialihkan dari {$this->rwAsal->nama} ke {$this->rwTujuan->nama}.",
        ];
    }
}
