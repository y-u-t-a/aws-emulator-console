export default defineAppConfig({
  ui: {
    colors: {
      primary: 'orange',
      neutral: 'slate',
    },
    button: {
      slots: {
        base: 'disabled:opacity-40',
      },
    },
    table: {
      slots: {
        td: 'text-default',
      },
    },
    checkbox: {
      slots: {
        base: 'ring-inverted',
      },
    },
  },
})
