import type { Config } from 'prettier'
import type { PluginOptions } from 'prettier-plugin-tailwindcss'

export default {
  plugins: ['prettier-plugin-tailwindcss'],
  semi: false,
  singleQuote: true,
  printWidth: 180,
} satisfies Config & PluginOptions
