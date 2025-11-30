// Load Google Fonts
const link = document.createElement("link");
link.href =
  "https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;600;700&display=swap";
link.rel = "stylesheet";
document.head.appendChild(link);

// Filter Global Vue.js
Vue.filter("formatRupiah", function (value) {
  if (!value) return "Rp 0";
  return new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    minimumFractionDigits: 0,
  }).format(value);
});

Vue.filter("formatSatuan", function (value) {
  if (value === undefined || value === null) return "0 buah";
  return value + " buah";
});

Vue.filter("formatTanggal", function (value) {
  if (!value) return "-";
  const options = { year: "numeric", month: "long", day: "numeric" };
  return new Date(value).toLocaleDateString("id-ID", options);
});

Vue.filter("formatDateTime", function (value) {
  if (!value) return "-";
  const options = {
    year: "numeric",
    month: "long",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  };
  return new Date(value).toLocaleDateString("id-ID", options);
});

// User Management System
const UserService = {
  // Simpan user ke localStorage
  saveUser(user) {
    const users = this.getUsers();
    const existingUser = users.find(
      (u) => u.username === user.username || u.email === user.email
    );

    if (existingUser) {
      throw new Error("Username atau email sudah terdaftar");
    }

    users.push(user);
    localStorage.setItem("sittaUsers", JSON.stringify(users));
    return user;
  },

  // Dapatkan semua users
  getUsers() {
    const users = localStorage.getItem("sittaUsers");
    return users ? JSON.parse(users) : [];
  },

  // Validasi login
  validateLogin(username, password) {
    const users = this.getUsers();
    const user = users.find(
      (u) =>
        (u.username === username || u.email === username) &&
        u.password === password
    );
    return user || null;
  },

  // Validasi password
  validatePassword(password) {
    const hasLetter = /[a-zA-Z]/.test(password);
    const hasNumber = /[0-9]/.test(password);
    return password.length >= 6 && hasLetter && hasNumber;
  },
};

// Aplikasi Vue.js utama dengan sistem login yang diperbaiki
const app = new Vue({
  el: "#app",
  data: {
    isLoggedIn: false,
    currentUser: null,
    loginForm: {
      username: "",
      password: "",
    },
    registerForm: {
      username: "",
      email: "",
      password: "",
    },
    loginError: "",
    registerError: "",
    registerSuccess: "",
    showRegister: false,
    isLoggingIn: false,
    isRegistering: false,
    currentTab: "stok",
    upbjjList: [],
    kategoriList: [],
    pengirimanList: [],
    paket: [],
    stok: [],
    tracking: [],
    darkMode: false,
    isLoading: true,
    // Tambahkan data untuk DO tracking search
    searchDo: "",
    searchNim: "",
  },
  methods: {
    // Sistem Login yang diperbaiki
    async login() {
      if (!this.loginForm.username || !this.loginForm.password) {
        this.loginError = "Harap lengkapi username/email dan password";
        return;
      }

      this.isLoggingIn = true;
      this.loginError = "";

      try {
        // Simulasi API call
        await new Promise((resolve) => setTimeout(resolve, 1000));

        const user = UserService.validateLogin(
          this.loginForm.username,
          this.loginForm.password
        );

        if (user) {
          this.currentUser = {
            username: user.username,
            email: user.email,
            avatar: user.avatar || this.generateRandomAvatar(),
          };

          this.isLoggedIn = true;
          this.loginForm = { username: "", password: "" };
          this.loginError = "";

          // Save to localStorage
          localStorage.setItem("isLoggedIn", "true");
          localStorage.setItem("userData", JSON.stringify(this.currentUser));

          console.log("Login berhasil:", this.currentUser);

          // Load data setelah login berhasil
          this.loadData();
        } else {
          this.loginError =
            "Username/email atau password salah. Silakan daftar terlebih dahulu.";
        }
      } catch (error) {
        this.loginError = "Terjadi kesalahan saat login";
        console.error("Login error:", error);
      } finally {
        this.isLoggingIn = false;
      }
    },

    // Sistem Register yang diperbaiki - Kembali ke login setelah berhasil
    async register() {
      if (
        !this.registerForm.username ||
        !this.registerForm.email ||
        !this.registerForm.password
      ) {
        this.registerError = "Harap lengkapi semua field";
        return;
      }

      // Email validation
      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      if (!emailRegex.test(this.registerForm.email)) {
        this.registerError = "Format email tidak valid";
        return;
      }

      // Password validation
      if (!UserService.validatePassword(this.registerForm.password)) {
        this.registerError =
          "Password harus minimal 6 karakter dan terdiri dari angka dan huruf";
        return;
      }

      // Username validation
      if (this.registerForm.username.length < 3) {
        this.registerError = "Username harus minimal 3 karakter";
        return;
      }

      this.isRegistering = true;
      this.registerError = "";

      try {
        // Simulate API call
        await new Promise((resolve) => setTimeout(resolve, 1500));

        const newUser = {
          username: this.registerForm.username,
          email: this.registerForm.email,
          password: this.registerForm.password,
          avatar: this.generateRandomAvatar(),
          createdAt: new Date().toISOString(),
        };

        // Save user to database
        const savedUser = UserService.saveUser(newUser);

        // Tampilkan pesan sukses dan kembali ke halaman login
        this.registerSuccess = `Registrasi berhasil! Akun ${savedUser.username} telah dibuat. Silakan login dengan username/email dan password Anda.`;
        this.registerError = "";

        // Reset form register
        this.registerForm = { username: "", email: "", password: "" };

        // Kembali ke halaman login setelah 2 detik
        setTimeout(() => {
          this.showRegister = false;
          this.registerSuccess = "";
        }, 2000);

        console.log("Registrasi berhasil:", savedUser);
      } catch (error) {
        this.registerError =
          error.message || "Terjadi kesalahan saat registrasi";
        console.error("Register error:", error);
      } finally {
        this.isRegistering = false;
      }
    },

    logout() {
      this.isLoggedIn = false;
      this.currentUser = null;
      this.loginForm = { username: "", password: "" };
      this.registerForm = { username: "", email: "", password: "" };
      this.loginError = "";
      this.registerError = "";
      this.registerSuccess = "";
      this.showRegister = false;
      localStorage.removeItem("isLoggedIn");
      localStorage.removeItem("userData");
    },

    generateRandomAvatar() {
      const seeds = [
        "male",
        "female",
        "human",
        "identicon",
        "bottts",
        "avataaars",
        "jdenticon",
        "gridy",
        "micah",
      ];
      const randomSeed = seeds[Math.floor(Math.random() * seeds.length)];
      const randomId = Math.random().toString(36).substring(7);
      return `https://api.dicebear.com/7.x/${randomSeed}/svg?seed=${randomId}`;
    },

    // Simpan data ke localStorage
    saveDataToStorage() {
      const data = {
        upbjjList: this.upbjjList,
        kategoriList: this.kategoriList,
        pengirimanList: this.pengirimanList,
        paket: this.paket,
        stok: this.stok,
        tracking: this.tracking,
      };
      localStorage.setItem("sittaData", JSON.stringify(data));
    },

    // Load data dari localStorage
    loadDataFromStorage() {
      const savedData = localStorage.getItem("sittaData");
      if (savedData) {
        try {
          const data = JSON.parse(savedData);
          this.upbjjList = data.upbjjList || [];
          this.kategoriList = data.kategoriList || [];
          this.pengirimanList = data.pengirimanList || [];
          this.paket = data.paket || [];
          this.stok = data.stok || [];
          this.tracking = data.tracking || [];
          console.log("Data loaded from localStorage:", data);
          return true;
        } catch (error) {
          console.error("Error parsing saved data:", error);
          localStorage.removeItem("sittaData");
          return false;
        }
      }
      return false;
    },

    async loadData() {
      try {
        this.isLoading = true;
        console.log("Memulai load data...");

        // Coba load dari localStorage dulu
        if (this.loadDataFromStorage()) {
          console.log("Data loaded from localStorage");
          this.isLoading = false;
          return;
        }

        // Jika tidak ada di localStorage, load dari API
        const data = await ApiService.loadData();
        console.log("Data loaded from API:", data);

        if (data) {
          this.upbjjList = data.upbjjList || [];
          this.kategoriList = data.kategoriList || [];
          this.pengirimanList = data.pengirimanList || [];
          this.paket = data.paket || [];
          this.stok = data.stok || [];
          this.tracking = data.tracking || [];

          // Simpan ke localStorage
          this.saveDataToStorage();

          console.log("Stok data:", this.stok);
          console.log("Tracking data:", this.tracking);
        } else {
          console.error("Data tidak ditemukan");
          this.setFallbackData();
        }
      } catch (error) {
        console.error("Error loading data:", error);
        this.setFallbackData();
      } finally {
        this.isLoading = false;
      }
    },

    setFallbackData() {
      console.log("Menggunakan fallback data...");
      const fallbackData = ApiService.getStaticData();
      this.upbjjList = fallbackData.upbjjList;
      this.kategoriList = fallbackData.kategoriList;
      this.pengirimanList = fallbackData.pengirimanList;
      this.paket = fallbackData.paket;
      this.stok = fallbackData.stok;
      this.tracking = fallbackData.tracking;

      // Simpan fallback data ke localStorage
      this.saveDataToStorage();
    },

    handleStokUpdated(updatedStok) {
      this.stok = updatedStok;
      this.saveDataToStorage();
      console.log("Stok updated and saved to localStorage");
    },

    // Tambahkan method untuk handle DO created
    handleDoCreated(newDO) {
      // Update tracking data di parent
      this.tracking.push(newDO);
      this.saveDataToStorage();
      console.log("DO created and saved:", newDO);

      // Show notification
      this.showNotification(
        "Delivery Order berhasil dibuat secara otomatis",
        "success"
      );
    },

    // Method untuk show notification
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

    toggleDarkMode() {
      this.darkMode = !this.darkMode;
      if (this.darkMode) {
        document.body.classList.add("dark-mode");
        localStorage.setItem("darkMode", "true");
      } else {
        document.body.classList.remove("dark-mode");
        localStorage.setItem("darkMode", "false");
      }
    },
  },

  mounted() {
    console.log("Aplikasi mounted");

    // Check login status
    const savedLogin = localStorage.getItem("isLoggedIn");
    const savedUser = localStorage.getItem("userData");

    if (savedLogin === "true" && savedUser) {
      try {
        this.currentUser = JSON.parse(savedUser);
        this.isLoggedIn = true;
        console.log("User auto-login:", this.currentUser);

        // Load data setelah login
        this.loadData();
      } catch (error) {
        console.error("Error parsing user data:", error);
      }
    }

    // Check dark mode preference
    const savedDarkMode = localStorage.getItem("darkMode");
    if (savedDarkMode === "true") {
      this.darkMode = true;
      document.body.classList.add("dark-mode");
    }

    // Event listener untuk template loaded
    document.addEventListener("template-loaded", () => {
      console.log("Template berhasil dimuat");
    });
  },
});
