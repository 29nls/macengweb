/** @type {import('tailwindcss').Config} */
export default {
	content: ["./index.html", "./src/**/*.{js,ts,jsx,tsx}"],
	theme: {
		extend: {
      colors: {
        surface: "#f4f2ee",
        "surface-deep": "#ffffff",
        ink: "#191919",
        muted: "#595959",
        quiet: "#666666",
        accent: "#0a66c2",
        accentbright: "#0958a6",
      },
			borderColor: {
        line: "rgba(0, 0, 0, 0.15)",
        "line-soft": "rgba(0, 0, 0, 0.08)",
        "line-control": "var(--line-control)",
			},
			borderRadius: {
        panel: "8px",
        chip: "999px",
			},
			fontFamily: {
        display: ["-apple-system", "BlinkMacSystemFont", "\"Segoe UI\"", "system-ui", "sans-serif"],
        accentserif: ["Georgia", "\"Times New Roman\"", "serif"],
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
      boxShadow: {
        card: "0 0 0 1px rgba(0, 0, 0, 0.08), 0 4px 4px rgba(0, 0, 0, 0.03)",
      },
			backdropBlur: {
				sm: "4px",
			},
		},
	},
	plugins: [],
}
