export const SITE = "https://twinkle.usehyperion.app";
export const REPO = "https://github.com/usehyperion/twitch-gql-schema";

export async function copyText(text: string): Promise<boolean> {
	try {
		await navigator.clipboard.writeText(text);
		return true;
	} catch {
		return false;
	}
}

export function setTheme(dark: boolean) {
	document.documentElement.dataset.theme = dark ? "dark" : "light";
	localStorage.theme = dark ? "dark" : "light";
}

export function toggleSidebar() {
	const closed = document.documentElement.classList.toggle("sidebar-closed");
	localStorage.sidebar = closed ? "closed" : "open";
}
