import { ChildProcess } from "node:child_process";
import { Server, Socket } from "node:net";
import contentCollections from "@content-collections/vite";
import tailwindcss from "@tailwindcss/vite";
import { devtools } from "@tanstack/devtools-vite";
import { tanstackStart } from "@tanstack/react-start/plugin/vite";
import viteReact from "@vitejs/plugin-react";
import { nitro } from "nitro/vite";
import { defineConfig, type Plugin } from "vite";

const HANDLE_REPORT_INTERVAL_MS = 20_000;

/** 프로세스를 살려 두고 있는 핸들 하나를 사람이 읽을 수 있는 한 줄로 바꾼다 */
const describeHandle = (handle: unknown): string => {
  if (handle instanceof Socket) {
    return `Socket remote=${handle.remoteAddress}:${handle.remotePort} local=${handle.localAddress}:${handle.localPort}`;
  }
  if (handle instanceof Server) {
    return `Server address=${JSON.stringify(handle.address())}`;
  }
  if (handle instanceof ChildProcess) {
    return `ChildProcess pid=${handle.pid} args=${handle.spawnargs.join(" ")}`;
  }
  if (typeof handle !== "object" || handle === null) return String(handle);

  return handle.constructor?.name ?? "Unknown";
};

/** 빌드가 끝난 뒤에도 프로세스가 종료되지 않을 때, 무엇이 붙잡고 있는지 주기적으로 출력한다 */
const reportActiveHandles = (): Plugin => {
  let isStarted = false;

  return {
    name: "report-active-handles",
    apply: "build",
    closeBundle() {
      if (isStarted) return;
      isStarted = true;

      const startedAt = Date.now();
      // unref해서 이 타이머 자체는 종료를 막지 않는다. 출력이 보인다면 다른 무언가가 프로세스를 붙잡고 있다는 뜻이다
      setInterval(() => {
        const getHandles: unknown = Reflect.get(process, "_getActiveHandles");
        const handles =
          typeof getHandles === "function" ? getHandles.call(process) : [];
        const elapsedSeconds = Math.round((Date.now() - startedAt) / 1000);

        const lines = [
          `[active-handles] +${elapsedSeconds}s resources=${JSON.stringify(process.getActiveResourcesInfo())}`,
          ...(Array.isArray(handles) ? handles : []).map(
            (handle) => `[active-handles]   ${describeHandle(handle)}`,
          ),
        ];
        process.stdout.write(`${lines.join("\n")}\n`);
      }, HANDLE_REPORT_INTERVAL_MS).unref();
    },
  };
};

const config = defineConfig({
  build: {
    rollupOptions: {
      external: ["/pagefind/pagefind.js"],
    },
  },
  optimizeDeps: {
    include: ["echo-text", "es-toolkit"],
  },
  ssr: {
    noExternal: ["echo-text", "es-toolkit"],
  },
  resolve: {
    tsconfigPaths: true,
  },
  plugins: [
    devtools(),
    tailwindcss(),
    tanstackStart({
      prerender: {
        enabled: true,
        crawlLinks: true,
        filter: ({ path }) => !path.includes("#") && !path.includes("?"),
      },
    }),
    nitro(),
    contentCollections(),
    viteReact({
      babel: {
        plugins: ["babel-plugin-react-compiler"],
      },
    }),
    reportActiveHandles(),
  ],
});

export default config;
