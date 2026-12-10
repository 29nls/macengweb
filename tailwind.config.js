/** @type {import('tailwindcss').Config} */
export default {
	content: ["./index.html", "./src/**/*.{js,ts,jsx,tsx}"],
	theme: {
		extend: {
			colors: {
				surface: "#181818",
				"surface-deep": "#121211",
				ink: "#eee8e8",
				muted: "#c0c0c0",
				quiet: "#999999",
				accent: "#c82924",
				accentbright: "#ff6557",
				"accent-warm": "#fffde0",
			},
			borderColor: {
				line: "rgba(238, 232, 232, 0.16)",
				"line-soft": "rgba(238, 232, 232, 0.08)",
			},
			borderRadius: {
				panel: "0px",
				chip: "2px",
			},
			fontFamily: {
				display: ["Archivo", "Poppins", "system-ui", "sans-serif"],
				accentserif: ["\"Instrument Serif\"", "Georgia", "serif"],
			},
			letterSpacing: {
				tightest: "-0.04em",
				tighter: "-0.03em",
				tight2: "-0.02em",
			},
			lineHeight: {
				display: "0.92",
				heading: "1.05",
			},
			transitionTimingFunction: {
				craft: "cubic-bezier(0.22, 1, 0.36, 1)",
			},
			backdropBlur: {
				sm: "4px",
			},
		},
	},
	plugins: [],
}
