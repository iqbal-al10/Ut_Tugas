Vue.component("app-modal", {
  template: `#tpl-app-modal`,
  props: {
    show: {
      type: Boolean,
      required: true,
      default: false,
    },
    title: {
      type: String,
      default: "Modal Title",
    },
    size: {
      type: String,
      default: "medium", // small, medium, large, xlarge
      validator: function (value) {
        return ["small", "medium", "large", "xlarge"].indexOf(value) !== -1;
      },
    },
    closeable: {
      type: Boolean,
      default: true,
    },
  },
  computed: {
    modalSizeClass() {
      return `modal-${this.size}`;
    },
  },
  methods: {
    close() {
      if (this.closeable) {
        this.$emit("close");
      }
    },
    handleKeydown(event) {
      if (event.key === "Escape" && this.closeable) {
        this.close();
      }
    },
  },
  watch: {
    show(newVal) {
      if (newVal) {
        document.addEventListener("keydown", this.handleKeydown);
        document.body.style.overflow = "hidden";
      } else {
        document.removeEventListener("keydown", this.handleKeydown);
        document.body.style.overflow = "";
      }
    },
  },
  beforeDestroy() {
    document.removeEventListener("keydown", this.handleKeydown);
    document.body.style.overflow = "";
  },
});
