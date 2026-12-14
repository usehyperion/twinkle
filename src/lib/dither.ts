const BAYER8 = [
	0, 32, 8, 40, 2, 34, 10, 42, 48, 16, 56, 24, 50, 18, 58, 26, 12, 44, 4, 36, 14, 46, 6, 38, 60,
	28, 52, 20, 62, 30, 54, 22, 3, 35, 11, 43, 1, 33, 9, 41, 51, 19, 59, 27, 49, 17, 57, 25, 15, 47,
	7, 39, 13, 45, 5, 37, 63, 31, 55, 23, 61, 29, 53, 21,
];

export function bayer(x: number, y: number) {
	return (BAYER8[(y & 7) * 8 + (x & 7)]! + 0.5) / 64;
}

export interface StarShape {
	spike: number;
	reach: number;
}

// Keep in step with `star()` in DitherStar.svelte's fragment shader.
export function starLuminance(x: number, y: number, { spike, reach }: StarShape): number {
	const r = Math.hypot(x, y);
	const core = Math.exp(-(r * r) / 0.004);
	const glow = 0.5 * Math.exp(-r / 0.16);
	const cross =
		Math.exp(-Math.abs(x) / spike) * Math.exp(-Math.abs(y) / reach) +
		Math.exp(-Math.abs(y) / spike) * Math.exp(-Math.abs(x) / reach);
	const u = (x + y) * Math.SQRT1_2;
	const v = (x - y) * Math.SQRT1_2;
	const diag =
		0.35 *
		(Math.exp(-Math.abs(u) / (spike * 0.8)) * Math.exp(-Math.abs(v) / (reach * 0.35)) +
			Math.exp(-Math.abs(v) / (spike * 0.8)) * Math.exp(-Math.abs(u) / (reach * 0.35)));

	return Math.min(1, core + glow + cross + diag);
}

export function ditherStar(size: number, shape: StarShape): [number, number, number][] {
	const runs: [number, number, number][] = [];

	for (let y = 0; y < size; y++) {
		let start = -1;

		for (let x = 0; x <= size; x++) {
			const lit =
				x < size &&
				starLuminance(((x + 0.5) / size) * 2 - 1, ((y + 0.5) / size) * 2 - 1, shape) >
					bayer(x, y);

			if (lit && start < 0) {
				start = x;
			}

			if (!lit && start >= 0) {
				runs.push([start, y, x - start]);
				start = -1;
			}
		}
	}
	return runs;
}
