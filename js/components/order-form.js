// Komponen Order Form
Vue.component("order-form", {
  template: `#tpl-order-form`,
  props: {
    stokData: {
      type: Array,
      required: true,
      default: () => [],
    },
    upbjjList: {
      type: Array,
      required: true,
      default: () => [],
    },
  },
  emits: ["stok-updated"],
  data() {
    return {
      order: {
        nim: "",
        nama: "",
        upbjj: "",
        mataKuliah: "",
        jumlah: 1,
        total: 0,
      },
      selectedMataKuliah: null,
      successMessage: "",
      errors: {},
      isSubmitting: false,
      formTouched: false,
    };
  },
  computed: {
    filteredStok() {
      if (!this.order.upbjj) return [];
      return this.stokData.filter(
        (item) => item.upbjj === this.order.upbjj && item.qty > 0
      );
    },

    isFormValid() {
      return (
        this.order.nim &&
        this.order.nim.length >= 9 &&
        /^\d+$/.test(this.order.nim) &&
        this.order.nama &&
        this.order.nama.trim() &&
        this.order.upbjj &&
        this.order.mataKuliah &&
        this.selectedMataKuliah &&
        this.order.jumlah > 0 &&
        this.order.jumlah <= this.selectedMataKuliah.qty
      );
    },
  },
  watch: {
    "order.nim": function (newVal) {
      this.validateNIMField(newVal);
      this.markFormTouched();
    },
    "order.nama": function (newVal) {
      this.markFormTouched();
    },
    "order.upbjj": function (newVal) {
      if (newVal) {
        this.order.mataKuliah = "";
        this.selectedMataKuliah = null;
        this.order.total = 0;
      }
      this.markFormTouched();
    },
    "order.mataKuliah": function (newVal) {
      this.updateMataKuliahDetail();
      this.markFormTouched();
    },
    "order.jumlah": function (newVal) {
      this.calculateTotal();
      this.markFormTouched();
    },
  },
  methods: {
    markFormTouched() {
      this.formTouched = true;
    },

    validateNIMField(nim) {
      this.errors.nim = "";
      if (nim && nim.length < 9) {
        this.errors.nim = "NIM harus minimal 9 angka";
      } else if (nim && !/^\d+$/.test(nim)) {
        this.errors.nim = "NIM harus berupa angka";
      }
    },

    validateNIM(nim) {
      return nim && nim.length >= 9 && /^\d+$/.test(nim);
    },

    updateMataKuliahDetail() {
      if (this.order.mataKuliah) {
        this.selectedMataKuliah = this.stokData.find(
          (item) => item.kode === this.order.mataKuliah
        );
        this.calculateTotal();
      } else {
        this.selectedMataKuliah = null;
        this.order.total = 0;
      }
    },

    calculateTotal() {
      if (this.selectedMataKuliah && this.order.jumlah > 0) {
        this.order.total = this.selectedMataKuliah.harga * this.order.jumlah;
      } else {
        this.order.total = 0;
      }
    },

    handleKeyPress(event) {
      if (event.key === "Enter" && this.isFormValid) {
        this.submitOrder();
      }
    },

    async submitOrder() {
      if (!this.isFormValid) {
        this.showNotification(
          "Harap lengkapi semua field yang diperlukan dengan benar",
          "error"
        );
        return;
      }

      this.isSubmitting = true;

      try {
        // Simulate API call
        await new Promise((resolve) => setTimeout(resolve, 2000));

        // Update stock in localStorage
        const storedData = localStorage.getItem("sittaData");
        if (storedData) {
          const data = JSON.parse(storedData);

          // Update stock quantity
          data.stok = data.stok.map((item) => {
            if (
              item.kode === this.order.mataKuliah &&
              item.upbjj === this.order.upbjj
            ) {
              return {
                ...item,
                qty: item.qty - this.order.jumlah,
              };
            }
            return item;
          });

          localStorage.setItem("sittaData", JSON.stringify(data));

          // Emit event to parent to update stock data
          this.$emit("stok-updated", data.stok);
        }

        this.successMessage = `Pesanan berhasil! NIM: ${
          this.order.nim
        }, Mata Kuliah: ${this.selectedMataKuliah.judul}, Jumlah: ${
          this.order.jumlah
        }, Total: ${this.formatCurrency(this.order.total)}`;

        // Reset form
        this.resetForm();

        this.showNotification("Pesanan berhasil diproses!", "success");

        // Scroll to top to show success message
        window.scrollTo({ top: 0, behavior: "smooth" });
      } catch (error) {
        console.error("Error submitting order:", error);
        this.showNotification(
          "Terjadi kesalahan saat memproses pesanan",
          "error"
        );
      } finally {
        this.isSubmitting = false;
      }
    },

    resetForm() {
      this.order = {
        nim: "",
        nama: "",
        upbjj: "",
        mataKuliah: "",
        jumlah: 1,
        total: 0,
      };
      this.selectedMataKuliah = null;
      this.errors = {};
      this.formTouched = false;
    },

    formatCurrency(value) {
      return new Intl.NumberFormat("id-ID", {
        style: "currency",
        currency: "IDR",
        minimumFractionDigits: 0,
      }).format(value);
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
    console.log("Order Form Component mounted");
  },
});
