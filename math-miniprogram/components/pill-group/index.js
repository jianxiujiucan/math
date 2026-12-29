Component({
  properties: {
    label: { type: String, value: '' },
    value: { type: null, value: '' },
    options: { type: Array, value: [] },
    disabled: { type: Boolean, value: false },
  },

  methods: {
    onSelect(event) {
      if (this.data.disabled) return
      const { value, disabled } = event.currentTarget.dataset
      if (disabled) return
      this.triggerEvent('change', { value })
    },
  },
})
