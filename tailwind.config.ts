import type { Config } from 'tailwindcss';
const config: Config = { content: ['./app/**/*.{ts,tsx}', './components/**/*.{ts,tsx}'], theme: { extend: { colors: { ink: '#142D4E', teal: '#16A89A', mist: '#F4F7FA' }, boxShadow: { soft: '0 12px 35px rgba(20,45,78,.07)' } } }, plugins: [] };
export default config;
