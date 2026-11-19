import { bookingService, BloodBookingData } from "./bookingService";
import { donationService, DonationData } from "./donationService";

export interface AppNotification {
  id: string;
  title: string;
  message: string;
  type: "ready" | "completed" | "approved" | "rejected" | "pending";
  category: "booking" | "donor";
  targetUrl: string;
  timestamp: string;
  isRead: boolean;
  hospitalName: string;
  meta?: {
    patientName?: string;
    bloodType?: string;
    quantity?: number;
    scheduleDate?: string;
    scheduleTime?: string;
  };
}

const STORAGE_KEY = "donor_pdg_read_notifications";

export const notificationService = {
  /**
   * Mengambil daftar ID notifikasi yang sudah dibaca user dari localStorage
   */
  getReadIds(): string[] {
    if (typeof window === "undefined") return [];
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  },

  /**
   * Menandai notifikasi tertentu sebagai telah dibaca
   */
  markAsRead(id: string) {
    if (typeof window === "undefined") return;
    try {
      const readIds = this.getReadIds();
      if (!readIds.includes(id)) {
        readIds.push(id);
        localStorage.setItem(STORAGE_KEY, JSON.stringify(readIds));
        window.dispatchEvent(new CustomEvent("notifications_changed"));
      }
    } catch (e) {
      console.warn("Gagal menyimpan status baca notifikasi:", e);
    }
  },

  /**
   * Menandai seluruh notifikasi yang ada sebagai telah dibaca
   */
  markAllAsRead(ids: string[]) {
    if (typeof window === "undefined") return;
    try {
      const readIds = this.getReadIds();
      const updated = Array.from(new Set([...readIds, ...ids]));
      localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
      window.dispatchEvent(new CustomEvent("notifications_changed"));
    } catch (e) {
      console.warn("Gagal menandai semua notifikasi dibaca:", e);
    }
  },

  /**
   * Mengambil dan mensintesis seluruh notifikasi aktivitas pengguna dari backend
   */
  async getAll(): Promise<AppNotification[]> {
    const list: AppNotification[] = [];
    const readIds = this.getReadIds();

    try {
      const [bookingsRes, donationsRes] = await Promise.allSettled([
        bookingService.getMyBookings(),
        donationService.getMyDonations(),
      ]);

      // 1. Notifikasi dari Booking Darah
      if (bookingsRes.status === "fulfilled" && Array.isArray(bookingsRes.value)) {
        bookingsRes.value.forEach((b: BloodBookingData) => {
          const hospName = b.hospital?.name || "Rumah Sakit";
          const time = b.updated_at || b.created_at || new Date().toISOString();

          if (b.status === "ready") {
            // Darah siap diambil & permintaan booking disetujui
            list.push({
              id: `booking-ready-${b.id}`,
              title: "Permintaan Booking Disetujui & Siap Diambil!",
              message: `Pemesanan ${b.quantity} kantong darah ${b.blood_type} untuk pasien ${b.patient_name} telah disetujui oleh ${hospName}. Darah siap diambil di loket UTD faskes.`,
              type: "ready",
              category: "booking",
              targetUrl: "/dashboard/riwayat-booking",
              timestamp: time,
              isRead: readIds.includes(`booking-ready-${b.id}`),
              hospitalName: hospName,
              meta: {
                patientName: b.patient_name,
                bloodType: b.blood_type,
                quantity: b.quantity,
                scheduleDate: b.pickup_date,
                scheduleTime: b.pickup_time,
              },
            });
          } else if (b.status === "completed") {
            // Darah sudah diambil
            list.push({
              id: `booking-completed-${b.id}`,
              title: "Darah Telah Berhasil Diambil",
              message: `Pemesanan ${b.quantity} kantong darah ${b.blood_type} untuk pasien ${b.patient_name} telah selesai diserahkan oleh ${hospName}.`,
              type: "completed",
              category: "booking",
              targetUrl: "/dashboard/riwayat-booking",
              timestamp: time,
              isRead: readIds.includes(`booking-completed-${b.id}`),
              hospitalName: hospName,
              meta: {
                patientName: b.patient_name,
                bloodType: b.blood_type,
                quantity: b.quantity,
              },
            });
          } else if (b.status === "rejected") {
            // Booking ditolak
            list.push({
              id: `booking-rejected-${b.id}`,
              title: "Pemesanan Darah Belum Disetujui",
              message: `Mohon maaf, pemesanan darah untuk pasien ${b.patient_name} di ${hospName} belum dapat dipenuhi saat ini.`,
              type: "rejected",
              category: "booking",
              targetUrl: "/dashboard/riwayat-booking",
              timestamp: time,
              isRead: readIds.includes(`booking-rejected-${b.id}`),
              hospitalName: hospName,
              meta: {
                patientName: b.patient_name,
                bloodType: b.blood_type,
              },
            });
          }
        });
      }

      // 2. Notifikasi dari Pengajuan Donor Darah
      if (donationsRes.status === "fulfilled" && Array.isArray(donationsRes.value)) {
        donationsRes.value.forEach((d: DonationData) => {
          const hospName = d.hospital?.name || `Rumah Sakit #${d.hospital_id}`;
          const time = d.updated_at || d.created_at || new Date().toISOString();

          if (d.status === "approved") {
            list.push({
              id: `donor-approved-${d.id}`,
              title: "Jadwal Donor Darah Disetujui!",
              message: `Pengajuan donor darah Anda di ${hospName} telah disetujui untuk jadwal ${d.schedule_date || "terpilih"} (${d.schedule_time || "jam buka"}). Silakan hadir dengan membawa KTP.`,
              type: "approved",
              category: "donor",
              targetUrl: "/dashboard/riwayat-donor",
              timestamp: time,
              isRead: readIds.includes(`donor-approved-${d.id}`),
              hospitalName: hospName,
              meta: {
                scheduleDate: d.schedule_date,
                scheduleTime: d.schedule_time,
              },
            });
          } else if (d.status === "rejected") {
            list.push({
              id: `donor-rejected-${d.id}`,
              title: "Pengajuan Donor Belum Disetujui",
              message: `Mohon maaf, permohonan donor darah Anda di ${hospName} untuk jadwal tersebut belum dapat disetujui saat ini.`,
              type: "rejected",
              category: "donor",
              targetUrl: "/dashboard/riwayat-donor",
              timestamp: time,
              isRead: readIds.includes(`donor-rejected-${d.id}`),
              hospitalName: hospName,
            });
          }
        });
      }

      // Urutkan notifikasi terbaru di atas
      list.sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime());
    } catch (err) {
      console.error("Gagal memuat notifikasi:", err);
    }

    return list;
  },
};
