import { createDialogController } from "@ui-sdk/svelte/dialog";
import { createContext } from "svelte";

import type { NavDomain } from "./types.ts";

// The docs group and the current domain start open; these record what the reader changed.
export class Ui {
	public readonly search = createDialogController();

	public navOpen = $state(false);
	public expanded = $state<string[]>([]);
	public collapsed = $state<string[]>([]);
	public domains = $state<NavDomain[] | null>(null);

	#navRequested = false;

	public isOpen(group: string, current: string | undefined): boolean {
		if (this.expanded.includes(group)) {
			return true;
		}

		return (group === "docs" || group === current) && !this.collapsed.includes(group);
	}

	public setOpen(group: string, open: boolean) {
		this.expanded = this.expanded.filter((g) => g !== group);
		this.collapsed = this.collapsed.filter((g) => g !== group);

		if (open) {
			this.expanded.push(group);
		} else {
			this.collapsed.push(group);
		}

		if (open) {
			this.loadNav();
		}
	}

	public setAll(groups: string[], open: boolean) {
		this.expanded = open ? [...groups] : [];
		this.collapsed = open ? [] : [...groups];

		if (open) {
			this.loadNav();
		}
	}

	// Each page ships only its own domain's types; the rest load once a group opens.
	public loadNav() {
		if (this.#navRequested) {
			return;
		}

		this.#navRequested = true;

		void fetch("/nav.json")
			.then((r) => r.json())
			.then((domains: NavDomain[]) => (this.domains = domains));
	}
}

export const [getUi, setUi] = createContext<Ui>();
