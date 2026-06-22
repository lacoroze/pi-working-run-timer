import type { ExtensionAPI, ExtensionContext } from "@earendil-works/pi-coding-agent";

const MESSAGE_PREFIX = "Working";
const INDICATOR_FRAMES = ["⠋", "⠙", "⠹", "⠸", "⠼", "⠴", "⠦", "⠧", "⠇", "⠏"];

function formatDuration(ms: number): string {
	const totalSeconds = Math.max(0, Math.floor(ms / 1000));
	const minutes = Math.floor(totalSeconds / 60);
	const seconds = totalSeconds % 60;
	return `${minutes.toString().padStart(2, "0")}:${seconds.toString().padStart(2, "0")}`;
}

export default function workingRunTimer(pi: ExtensionAPI) {
	let timer: ReturnType<typeof setInterval> | undefined;
	let runStartMs: number | undefined;
	let lastCtx: ExtensionContext | undefined;

	function stopTimer(): void {
		if (!timer) return;
		clearInterval(timer);
		timer = undefined;
	}

	function render(): void {
		const ctx = lastCtx;
		if (!ctx?.hasUI || runStartMs === undefined) return;

		const elapsed = formatDuration(Date.now() - runStartMs);
		ctx.ui.setWorkingMessage(`${MESSAGE_PREFIX} ${elapsed}`);
		ctx.ui.setWorkingIndicator({
			frames: INDICATOR_FRAMES,
			intervalMs: 80,
		});
	}

	pi.on("session_start", (_event, ctx) => {
		lastCtx = ctx;
		if (!ctx.hasUI) return;
		ctx.ui.setWorkingMessage();
		ctx.ui.setWorkingIndicator();
	});

	pi.on("agent_start", (_event, ctx) => {
		lastCtx = ctx;
		if (!ctx.hasUI) return;

		if (runStartMs === undefined) {
			runStartMs = Date.now();
		}

		render();
		stopTimer();
		timer = setInterval(render, 1000);
	});

	pi.on("agent_end", (_event, ctx) => {
		lastCtx = ctx;
		if (ctx.hasPendingMessages()) {
			render();
			return;
		}

		stopTimer();
		runStartMs = undefined;

		if (!ctx.hasUI) return;
		ctx.ui.setWorkingMessage();
		ctx.ui.setWorkingIndicator();
	});

	pi.on("session_shutdown", (_event, ctx) => {
		lastCtx = ctx;
		stopTimer();
		runStartMs = undefined;
		if (!ctx.hasUI) return;
		ctx.ui.setWorkingMessage();
		ctx.ui.setWorkingIndicator();
	});
}
