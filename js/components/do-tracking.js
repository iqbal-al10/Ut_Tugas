// Komponen DO Tracking
Vue.component("do-tracking", {
  template: `#tpl-do-tracking`,
  props: {
    pengirimanList: {
      type: Array,
      required: true,
      default: () => [],
    },
    paketData: {
      type: Array,
      required: true,
      default: () => [],
    },
  },
  data() {
    return {
      searchDo: "",
      searchNim: "",
      searchResults: [],
      newDo: {
        noDo: "",
        nim: "",
        nama: "",
        ekspedisi: "",
        paket: "",
        tanggalKirim: "",
        total: 0,
      },
      newProgress: {
        keterangan: "",
      },
      selectedPaket: null,
      showProgressModal: false,
      selectedDo: null,
      errors: {},
      isSubmitting: false,
      formTouched: false,
    };
  },
  computed: {
    isDoFormValid() {
      return (
        this.newDo.nim &&
        this.newDo.nim.length >= 9 &&
        /^\d+$/.test(this.newDo.nim) &&
        this.newDo.nama &&
        this.newDo.nama.trim() &&
        this.newDo.ekspedisi &&
        this.newDo.paket &&
        this.newDo.tanggalKirim &&
        !this.errors.tanggalKirim
      );
    },
  },
  watch: {
    "newDo.nim": function (newVal) {
      this.validateNIM(newVal);
      this.markFormTouched();
    },
    "newDo.nama": function (newVal) {
      this.markFormTouched();
    },
    "newDo.ekspedisi": function (newVal) {
      this.markFormTouched();
    },
    "newDo.paket": function (newVal) {
      this.updatePaketDetail();
      this.markFormTouched();
    },
    "newDo.tanggalKirim": function (newVal) {
      this.validateTanggalKirim(newVal);
      this.markFormTouched();
    },
  },
  methods: {
    markFormTouched() {
      this.formTouched = true;
    },

    validateNIM(nim) {
      this.errors.nim = "";
      if (nim && nim.length < 9) {
        this.errors.nim = "NIM harus minimal 9 angka";
      } else if (nim && !/^\d+$/.test(nim)) {
        this.errors.nim = "NIM harus berupa angka";
      }
    },

    validateTanggalKirim(tanggal) {
      this.errors.tanggalKirim = "";
      if (tanggal) {
        const selectedDate = new Date(tanggal);
        const today = new Date();
        today.setHours(0, 0, 0, 0);

        if (selectedDate < today) {
          this.errors.tanggalKirim =
            "Tanggal kirim tidak boleh kurang dari hari ini";
        }
      }
    },

    generateDoNumber() {
      const year = new Date().getFullYear();
      const storedData = localStorage.getItem("sittaData");
      let sequence = 1;

      if (storedData) {
        const data = JSON.parse(storedData);
        if (data.tracking && data.tracking.length > 0) {
          // Find the highest sequence number
          const highestSequence = data.tracking.reduce((max, doItem) => {
            const doNumber = Object.keys(doItem)[0];
            const match = doNumber.match(/DO(\d+)-(\d+)/);
            if (match) {
              const seq = parseInt(match[2]);
              return seq > max ? seq : max;
            }
            return max;
          }, 0);
          sequence = highestSequence + 1;
        }
      }

      return `DO${year}-${sequence.toString().padStart(4, "0")}`;
    },

    searchTracking() {
      if (!this.searchDo && !this.searchNim) {
        this.showNotification("Harap masukkan Nomor DO atau NIM", "error");
        return;
      }

      const storedData = localStorage.getItem("sittaData");
      if (!storedData) {
        this.searchResults = [];
        this.showNotification("Tidak ada data tracking ditemukan", "info");
        return;
      }

      const data = JSON.parse(storedData);
      this.searchResults = [];

      if (this.searchDo) {
        // Search by DO number
        data.tracking.forEach((doItem) => {
          const doNumber = Object.keys(doItem)[0];
          if (doNumber.toLowerCase().includes(this.searchDo.toLowerCase())) {
            this.searchResults.push({
              noDo: doNumber,
              ...doItem[doNumber],
            });
          }
        });
      } else if (this.searchNim) {
        // Search by NIM
        data.tracking.forEach((doItem) => {
          const doNumber = Object.keys(doItem)[0];
          const doData = doItem[doNumber];
          if (doData.nim && doData.nim.includes(this.searchNim)) {
            this.searchResults.push({
              noDo: doNumber,
              ...doData,
            });
          }
        });
      }

      if (this.searchResults.length === 0) {
        this.showNotification(
          "Tidak ada data yang sesuai dengan pencarian",
          "info"
        );
      }
    },

    clearSearch() {
      this.searchDo = "";
      this.searchNim = "";
      this.searchResults = [];
    },

    updatePaketDetail() {
      if (this.newDo.paket) {
        this.selectedPaket = this.paketData.find(
          (p) => p.kode === this.newDo.paket
        );
        if (this.selectedPaket) {
          this.newDo.total = this.selectedPaket.harga;
        }
      } else {
        this.selectedPaket = null;
        this.newDo.total = 0;
      }
    },

    async addNewDo() {
      if (!this.isDoFormValid) {
        this.showNotification(
          "Harap lengkapi semua field yang diperlukan dengan benar",
          "error"
        );
        return;
      }

      this.isSubmitting = true;

      try {
        // Simulate API call
        await new Promise((resolve) => setTimeout(resolve, 1500));

        const doNumber = this.generateDoNumber();
        const newTracking = {
          [doNumber]: {
            nim: this.newDo.nim,
            nama: this.newDo.nama,
            status: "Diproses",
            ekspedisi: this.newDo.ekspedisi,
            tanggalKirim: this.newDo.tanggalKirim,
            paket: this.newDo.paket,
            total: this.newDo.total,
            perjalanan: [
              {
                waktu: new Date().toISOString().slice(0, 19).replace("T", " "),
                keterangan: "Pesanan diterima dan sedang diproses",
              },
            ],
          },
        };

        // Save to localStorage
        const storedData = localStorage.getItem("sittaData");
        let data = storedData ? JSON.parse(storedData) : { tracking: [] };
        data.tracking.push(newTracking);
        localStorage.setItem("sittaData", JSON.stringify(data));

        this.showNotification(`DO berhasil dibuat: ${doNumber}`, "success");
        this.resetDoForm();
      } catch (error) {
        console.error("Error creating DO:", error);
        this.showNotification("Terjadi kesalahan saat membuat DO", "error");
      } finally {
        this.isSubmitting = false;
      }
    },

    resetDoForm() {
      this.newDo = {
        noDo: this.generateDoNumber(),
        nim: "",
        nama: "",
        ekspedisi: "",
        paket: "",
        tanggalKirim: "",
        total: 0,
      };
      this.selectedPaket = null;
      this.errors = {};
      this.formTouched = false;
    },

    showAddProgressModal(result) {
      this.selectedDo = result;
      this.newProgress.keterangan = "";
      this.showProgressModal = true;
    },

    async addProgress() {
      if (!this.newProgress.keterangan) {
        this.showNotification("Harap isi keterangan progress", "error");
        return;
      }

      try {
        const storedData = localStorage.getItem("sittaData");
        if (storedData) {
          const data = JSON.parse(storedData);

          // Update tracking data
          data.tracking = data.tracking.map((doItem) => {
            const doNumber = Object.keys(doItem)[0];
            if (doNumber === this.selectedDo.noDo) {
              const doData = doItem[doNumber];
              doData.perjalanan.push({
                waktu: new Date().toISOString().slice(0, 19).replace("T", " "),
                keterangan: this.newProgress.keterangan,
              });

              // Update status based on progress
              if (
                this.newProgress.keterangan.toLowerCase().includes("sampai") ||
                this.newProgress.keterangan.toLowerCase().includes("selesai") ||
                this.newProgress.keterangan.toLowerCase().includes("diterima")
              ) {
                doData.status = "Selesai";
              } else if (
                this.newProgress.keterangan
                  .toLowerCase()
                  .includes("perjalanan") ||
                this.newProgress.keterangan.toLowerCase().includes("kirim")
              ) {
                doData.status = "Dalam Perjalanan";
              }
            }
            return doItem;
          });

          localStorage.setItem("sittaData", JSON.stringify(data));

          // Update search results
          this.searchTracking();
        }

        this.showProgressModal = false;
        this.showNotification("Progress berhasil ditambahkan", "success");
      } catch (error) {
        console.error("Error adding progress:", error);
        this.showNotification(
          "Terjadi kesalahan saat menambah progress",
          "error"
        );
      }
    },

    getStatusClass(status) {
      switch (status) {
        case "Selesai":
          return "status-selesai";
        case "Dalam Perjalanan":
          return "status-dalam-perjalanan";
        case "Diproses":
        default:
          return "status-diproses";
      }
    },

    getStatusIcon(status) {
      switch (status) {
        case "Selesai":
          return "fas fa-check-circle";
        case "Dalam Perjalanan":
          return "fas fa-shipping-fast";
        case "Diproses":
        default:
          return "fas fa-clock";
      }
    },

    formatCurrency(value) {
      return new Intl.NumberFormat("id-ID", {
        style: "currency",
        currency: "IDR",
        minimumFractionDigits: 0,
      }).format(value);
    },

    formatDate(dateString) {
      const options = { year: "numeric", month: "long", day: "numeric" };
      return new Date(dateString).toLocaleDateString("id-ID", options);
    },

    formatDateTime(dateTimeString) {
      const options = {
        year: "numeric",
        month: "long",
        day: "numeric",
        hour: "2-digit",
        minute: "2-digit",
      };
      return new Date(dateTimeString).toLocaleDateString("id-ID", options);
    },

    getCurrentDate() {
      return new Date().toISOString().split("T")[0];
    },

    showNotification(message, type = "info") {
      // Create notification element
      const notification = document.createElement("div");
      notification.className = `notification notification-${type} slide-down`;
      notification.innerHTML = `
        <i class="fas fa-${
          type === "success"
            ? "check"
            : type === "error"
            ? "exclamation-triangle"
            : "info"
        }-circle"></i>
        <span>${message}</span>
      `;

      // Add to body
      document.body.appendChild(notification);

      // Remove after 3 seconds
      setTimeout(() => {
        notification.classList.add("slide-up");
        setTimeout(() => {
          if (notification.parentNode) {
            notification.parentNode.removeChild(notification);
          }
        }, 300);
      }, 3000);
    },
  },
  mounted() {
    this.newDo.noDo = this.generateDoNumber();
    console.log("DO Tracking Component mounted");
  },
});
