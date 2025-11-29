// Komponen Stock Table
Vue.component("ba-stock-table", {
  template: `#tpl-stock-table`,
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
    kategoriList: {
      type: Array,
      required: true,
      default: () => [],
    },
  },
  emits: ["stok-updated"],
  data() {
    return {
      filters: {
        upbjj: "",
        kategori: "",
        status: "",
      },
      sortBy: "judul",
      sortOrder: "asc",
      showAddForm: false,
      showEditForm: false,
      showDeleteConfirm: false,
      formData: {
        kode: "",
        judul: "",
        kategori: "",
        upbjj: "",
        lokasiRak: "",
        harga: 0,
        qty: 0,
        safety: 0,
        catatanHTML: "",
      },
      itemToDelete: null,
      editingItem: null,
      errors: {},
    };
  },
  computed: {
    // Computed untuk kategori list yang tergantung pada UPBJJ terpilih
    filteredKategoriList() {
      if (!this.filters.upbjj) return this.kategoriList;

      const stokInDaerah = this.stokData.filter(
        (item) => item.upbjj === this.filters.upbjj
      );
      const kategoriInDaerah = [
        ...new Set(stokInDaerah.map((item) => item.kategori)),
      ];

      // Return kategori yang ada di kategoriList
      return this.kategoriList.filter((kategori) =>
        kategoriInDaerah.includes(kategori)
      );
    },

    // Computed untuk stok yang sudah difilter dan di-sort
    filteredStok() {
      let filtered = [...this.stokData];

      // Filter berdasarkan UT Daerah
      if (this.filters.upbjj) {
        filtered = filtered.filter((item) => item.upbjj === this.filters.upbjj);
      }

      // Filter berdasarkan Kategori
      if (this.filters.kategori) {
        filtered = filtered.filter(
          (item) => item.kategori === this.filters.kategori
        );
      }

      // Filter berdasarkan Status
      if (this.filters.status) {
        filtered = filtered.filter((item) => {
          if (this.filters.status === "aman") return item.qty >= item.safety;
          if (this.filters.status === "menipis")
            return item.qty > 0 && item.qty < item.safety;
          if (this.filters.status === "kosong") return item.qty === 0;
          return true;
        });
      }

      // Sorting data
      return this.sortData(filtered);
    },

    // Validasi form
    isFormValid() {
      return (
        this.formData.kode &&
        this.formData.kode.trim() &&
        this.formData.judul &&
        this.formData.judul.trim() &&
        this.formData.kategori &&
        this.formData.upbjj &&
        this.formData.harga >= 0 &&
        this.formData.qty >= 0 &&
        this.formData.safety >= 0
      );
    },
  },
  watch: {
    // Watcher 1: Reset kategori filter ketika UT Daerah berubah
    "filters.upbjj"(newVal) {
      if (newVal && this.filters.kategori) {
        // Validasi apakah kategori masih tersedia di UT Daerah yang dipilih
        const availableKategories = this.filteredKategoriList;
        if (!availableKategories.includes(this.filters.kategori)) {
          this.filters.kategori = "";
        }
      } else if (!newVal) {
        this.filters.kategori = "";
      }
    },

    // Watcher 2: Monitor perubahan filter kategori
    "filters.kategori"(newVal) {
      console.log("Kategori filter berubah:", newVal);
    },

    // Watcher 3: Monitor perubahan data stok
    stokData: {
      handler(newVal) {
        console.log("Data stok diperbarui, total item:", newVal.length);
      },
      deep: true,
    },
  },
  methods: {
    formatCurrency(value) {
      return ApiService.formatCurrency(value);
    },

    // Reset semua filter
    resetFilters() {
      this.filters = {
        upbjj: "",
        kategori: "",
        status: "",
      };
      this.sortBy = "judul";
      this.sortOrder = "asc";
    },

    // Sorting method
    sortByField(field) {
      if (this.sortBy === field) {
        this.sortOrder = this.sortOrder === "asc" ? "desc" : "asc";
      } else {
        this.sortBy = field;
        this.sortOrder = "asc";
      }
    },

    // Sorting data
    sortData(data) {
      return data.sort((a, b) => {
        let aValue = a[this.sortBy];
        let bValue = b[this.sortBy];

        // Handle numeric sorting
        if (
          this.sortBy === "harga" ||
          this.sortBy === "qty" ||
          this.sortBy === "safety"
        ) {
          aValue = Number(aValue);
          bValue = Number(bValue);
        } else if (typeof aValue === "string") {
          aValue = aValue.toLowerCase();
          bValue = bValue.toLowerCase();
        }

        if (this.sortOrder === "asc") {
          return aValue < bValue ? -1 : aValue > bValue ? 1 : 0;
        } else {
          return aValue > bValue ? -1 : aValue < bValue ? 1 : 0;
        }
      });
    },

    // Edit item
    editItem(item) {
      this.formData = { ...item };
      this.editingItem = item;
      this.showEditForm = true;
      this.errors = {};
    },

    // Show add form
    showAddItemForm() {
      this.formData = {
        kode: "",
        judul: "",
        kategori: "",
        upbjj: "",
        lokasiRak: "",
        harga: 0,
        qty: 0,
        safety: 0,
        catatanHTML: "",
      };
      this.showAddForm = true;
      this.errors = {};
    },

    // Konfirmasi hapus
    confirmDelete(item) {
      this.itemToDelete = item;
      this.showDeleteConfirm = true;
    },

    // Hapus item
    deleteItem() {
      if (!this.itemToDelete) return;

      const updatedStok = this.stokData.filter(
        (item) =>
          !(
            item.kode === this.itemToDelete.kode &&
            item.upbjj === this.itemToDelete.upbjj
          )
      );

      this.$emit("stok-updated", updatedStok);
      this.showDeleteConfirm = false;
      this.itemToDelete = null;

      // Show success message
      this.showNotification("Data stok berhasil dihapus", "success");
    },

    // Tutup modal
    closeModal() {
      this.showAddForm = false;
      this.showEditForm = false;
      this.formData = {
        kode: "",
        judul: "",
        kategori: "",
        upbjj: "",
        lokasiRak: "",
        harga: 0,
        qty: 0,
        safety: 0,
        catatanHTML: "",
      };
      this.editingItem = null;
      this.errors = {};
    },

    // Validasi form
    validateForm() {
      this.errors = {};

      if (!this.formData.kode || !this.formData.kode.trim()) {
        this.errors.kode = "Kode mata kuliah harus diisi";
      }

      if (!this.formData.judul || !this.formData.judul.trim()) {
        this.errors.judul = "Judul mata kuliah harus diisi";
      }

      if (!this.formData.kategori) {
        this.errors.kategori = "Kategori harus dipilih";
      }

      if (!this.formData.upbjj) {
        this.errors.upbjj = "UT Daerah harus dipilih";
      }

      if (this.formData.harga < 0) {
        this.errors.harga = "Harga tidak boleh negatif";
      }

      if (this.formData.qty < 0) {
        this.errors.qty = "Stok tidak boleh negatif";
      }

      if (this.formData.safety < 0) {
        this.errors.safety = "Safety stock tidak boleh negatif";
      }

      // Cek duplikasi kode di UT Daerah yang sama
      if (this.formData.kode && this.formData.upbjj) {
        const isDuplicate = this.stokData.some(
          (item) =>
            item.kode === this.formData.kode &&
            item.upbjj === this.formData.upbjj &&
            (!this.editingItem ||
              item.kode !== this.editingItem.kode ||
              item.upbjj !== this.editingItem.upbjj)
        );

        if (isDuplicate) {
          this.errors.kode = "Kode mata kuliah sudah ada di UT Daerah ini";
        }
      }

      return Object.keys(this.errors).length === 0;
    },

    // Simpan item (create atau update)
    saveItem() {
      if (!this.validateForm()) {
        this.showNotification(
          "Terdapat kesalahan dalam input data. Harap periksa kembali.",
          "error"
        );
        return;
      }

      let updatedStok;

      if (this.showAddForm) {
        // Add new item
        const newItem = {
          ...this.formData,
          // Ensure numeric values
          harga: Number(this.formData.harga),
          qty: Number(this.formData.qty),
          safety: Number(this.formData.safety),
        };
        updatedStok = [...this.stokData, newItem];

        this.showNotification("Data stok berhasil ditambahkan", "success");
      } else if (this.showEditForm && this.editingItem) {
        // Update existing item
        updatedStok = this.stokData.map((item) =>
          item.kode === this.editingItem.kode &&
          item.upbjj === this.editingItem.upbjj
            ? {
                ...this.formData,
                // Ensure numeric values
                harga: Number(this.formData.harga),
                qty: Number(this.formData.qty),
                safety: Number(this.formData.safety),
              }
            : item
        );

        this.showNotification("Data stok berhasil diperbarui", "success");
      }

      this.$emit("stok-updated", updatedStok);
      this.closeModal();
    },

    // Show notification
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
    console.log("Stock Table Component mounted");

    // Add notification styles
    const style = document.createElement("style");
    style.textContent = `
      .notification {
        position: fixed;
        top: 20px;
        right: 20px;
        background: var(--gradient-glass);
        backdrop-filter: var(--blur-md);
        border: 1px solid rgba(255, 255, 255, 0.2);
        border-radius: var(--radius-lg);
        padding: var(--space-md) var(--space-lg);
        color: var(--white);
        display: flex;
        align-items: center;
        gap: var(--space-md);
        z-index: 10000;
        box-shadow: var(--shadow-xl);
        max-width: 400px;
      }
      
      .notification-success {
        border-left: 4px solid var(--success);
      }
      
      .notification-error {
        border-left: 4px solid var(--error);
      }
      
      .notification-info {
        border-left: 4px solid var(--info);
      }
    `;
    document.head.appendChild(style);
  },
});
