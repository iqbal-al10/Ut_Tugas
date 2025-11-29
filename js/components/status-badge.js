Vue.component("status-badge", {
  template: `#tpl-status-badge`,
  props: {
    qty: {
      type: Number,
      required: true,
      default: 0,
    },
    safety: {
      type: Number,
      required: true,
      default: 0,
    },
    catatan: {
      type: String,
      default: "",
    },
  },
  computed: {
    statusClass() {
      if (this.qty === 0) return "status-kosong";
      if (this.qty < this.safety) return "status-menipis";
      return "status-aman";
    },
    statusIcon() {
      if (this.qty === 0) return "fas fa-times-circle";
      if (this.qty < this.safety) return "fas fa-exclamation-triangle";
      return "fas fa-check-circle";
    },
    statusText() {
      if (this.qty === 0) return "Kosong";
      if (this.qty < this.safety) return "Menipis";
      return "Aman";
    },
  },
});
