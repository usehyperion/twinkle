import { defineConfig } from "cf/config";

export default defineConfig({
	worker: {
		name: "twinkle",
		compatibilityDate: "2026-12-01",
		domains: ["twinkle.usehyperion.app"],
		observability: { enabled: true },
	},
});
