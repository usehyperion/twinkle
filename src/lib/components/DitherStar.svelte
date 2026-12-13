<script lang="ts">
	import { onMount } from "svelte";

	import DitherMark from "./DitherMark.svelte";

	let { cell = 3 }: { cell?: number } = $props();

	let canvas = $state<HTMLCanvasElement>()!;
	let failed = $state(false);

	const VERT = "attribute vec2 a;void main(){gl_Position=vec4(a,0.,1.);}";

	// star() mirrors starLuminance() in #lib/dither.ts.
	const FRAG = `
precision mediump float;
uniform vec2 uRes;
uniform float uTime;
uniform float uCell;
uniform vec3 uInk;

float bayer2(vec2 a) { a = floor(a); return fract(a.x / 2.0 + a.y * a.y * 0.75); }
#define bayer4(a) (bayer2(0.5 * (a)) * 0.25 + bayer2(a))
#define bayer8(a) (bayer4(0.5 * (a)) * 0.25 + bayer2(a))

float hash(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
float noise(float t) {
	float i = floor(t);
	float f = fract(t);
	f = f * f * (3.0 - 2.0 * f);
	return mix(hash(vec2(i, 0.0)), hash(vec2(i + 1.0, 0.0)), f);
}

float star(vec2 p, float spike, float reach) {
	float r = length(p);
	float core = exp(-(r * r) / 0.004);
	float glow = 0.5 * exp(-r / 0.16);
	vec2 a = abs(p);
	float cross = exp(-a.x / spike) * exp(-a.y / reach) + exp(-a.y / spike) * exp(-a.x / reach);
	vec2 d = abs(vec2(p.x + p.y, p.x - p.y) * 0.70710678);
	float diag = 0.35 * (exp(-d.x / (spike * 0.8)) * exp(-d.y / (reach * 0.35))
		+ exp(-d.y / (spike * 0.8)) * exp(-d.x / (reach * 0.35)));
	return min(1.0, core + glow + cross + diag);
}

void main() {
	vec2 cells = floor(uRes / uCell);
	vec2 cellPos = floor(gl_FragCoord.xy / uCell);
	float aspect = cells.x / cells.y;
	vec2 p = ((cellPos + 0.5) / cells) * 2.0 - 1.0;
	p.x *= aspect;

	float flicker = 0.78 + 0.22 * noise(uTime * 1.7) + 0.1 * (noise(uTime * 6.1 + 3.0) - 0.5);
	float reach = 0.46 * (0.82 + 0.3 * noise(uTime * 2.3 + 7.0));
	float lum = star(p * 1.15, 0.045, reach) * flicker;

	for (int i = 0; i < 9; i++) {
		float fi = float(i);
		vec2 pos = vec2(hash(vec2(fi, 1.3)) * 2.0 - 1.0, hash(vec2(fi, 2.9)) * 2.0 - 1.0);
		pos.x *= aspect;
		pos = normalize(pos) * mix(0.45, 0.95, hash(vec2(fi, 4.7))) * vec2(aspect, 1.0) / max(aspect, 1.0);
		float twinkle = 0.35 + 0.65 * noise(uTime * (0.9 + hash(vec2(fi, 6.1))) + fi * 5.0);
		lum += star((p - pos) * mix(7.0, 12.0, hash(vec2(fi, 8.3))), 0.06, 0.35) * twinkle * 0.8;
	}

	// Offset by half a step so the darkest cells never light at zero brightness.
	float on = step(bayer8(cellPos) + 0.5 / 64.0, lum);
	gl_FragColor = vec4(uInk * on, on);
}`;

	function inkColor(): [number, number, number] {
		const [r = 0, g = 0, b = 0] =
			getComputedStyle(canvas)
				.color.match(/[\d.]+/g)
				?.map(Number) ?? [];
		return [r / 255, g / 255, b / 255];
	}

	onMount(() => {
		const context = canvas.getContext("webgl", { premultipliedAlpha: true, antialias: false });

		if (!context) {
			failed = true;
			return;
		}

		// A narrowed const, so the function declarations below see it as non-null.
		const gl = context;

		const program = gl.createProgram()!;

		try {
			gl.attachShader(program, compile(gl, gl.VERTEX_SHADER, VERT));
			gl.attachShader(program, compile(gl, gl.FRAGMENT_SHADER, FRAG));
			gl.linkProgram(program);
		} catch (error) {
			console.error(error);
			failed = true;
			return;
		}

		gl.useProgram(program);

		gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
		gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
		const loc = gl.getAttribLocation(program, "a");
		gl.enableVertexAttribArray(loc);
		gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);

		const uRes = gl.getUniformLocation(program, "uRes");
		const uTime = gl.getUniformLocation(program, "uTime");
		const uCell = gl.getUniformLocation(program, "uCell");
		const uInk = gl.getUniformLocation(program, "uInk");

		function setInk() {
			gl.uniform3fv(uInk, inkColor());
		}

		setInk();
		const themeObserver = new MutationObserver(() => {
			setInk();
			draw(last);
		});
		themeObserver.observe(document.documentElement, {
			attributes: true,
			attributeFilter: ["data-theme"],
		});

		function resize() {
			const dpr = Math.min(devicePixelRatio, 2);
			canvas.width = Math.round(canvas.clientWidth * dpr);
			canvas.height = Math.round(canvas.clientHeight * dpr);
			gl.viewport(0, 0, canvas.width, canvas.height);
			gl.uniform2f(uRes, canvas.width, canvas.height);
			gl.uniform1f(uCell, Math.max(1, Math.round(cell * dpr)));
			draw(last);
		}

		const resizeObserver = new ResizeObserver(resize);
		resizeObserver.observe(canvas);

		let last = 12.3;
		function draw(t: number) {
			gl.uniform1f(uTime, t);
			gl.drawArrays(gl.TRIANGLES, 0, 3);
		}

		const still = matchMedia("(prefers-reduced-motion: reduce)");
		let frame = 0;
		let visible = true;
		let prev = 0;
		function loop(now: number) {
			frame = requestAnimationFrame(loop);

			// The dither reads as stepped anyway; 24fps keeps the GPU nearly idle.
			if (now - prev < 1000 / 24) {
				return;
			}
			prev = now;
			last = now / 1000;
			draw(last);
		}

		function start() {
			cancelAnimationFrame(frame);

			if (visible && !still.matches && !document.hidden) {
				frame = requestAnimationFrame(loop);
			} else {
				draw(last);
			}
		}

		const io = new IntersectionObserver(([entry]) => {
			visible = !!entry?.isIntersecting;
			start();
		});
		io.observe(canvas);
		document.addEventListener("visibilitychange", start);
		still.addEventListener("change", start);
		resize();
		start();

		return () => {
			cancelAnimationFrame(frame);
			io.disconnect();
			resizeObserver.disconnect();
			themeObserver.disconnect();
			document.removeEventListener("visibilitychange", start);
			still.removeEventListener("change", start);
			gl.getExtension("WEBGL_lose_context")?.loseContext();
		};
	});

	function compile(gl: WebGLRenderingContext, type: number, src: string) {
		const shader = gl.createShader(type)!;

		gl.shaderSource(shader, src);
		gl.compileShader(shader);

		if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
			throw new Error(gl.getShaderInfoLog(shader) ?? "shader");
		}

		return shader;
	}
</script>

<div class="relative size-full text-ink">
	{#if failed}
		<div class="grid h-full place-items-center">
			<DitherMark size={160} grid={56} label="" />
		</div>
	{:else}
		<canvas
			bind:this={canvas}
			aria-hidden="true"
			class="block size-full [image-rendering:pixelated]"
		></canvas>
	{/if}
</div>
