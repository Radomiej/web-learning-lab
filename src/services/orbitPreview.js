// The student iframe keeps sandbox="allow-scripts". Only this port crosses
// the iframe boundary. No student code runs in the worker.
export function attachOrbit(frame) {
  let worker;
  function receive(event) {
    if (
      !frame ||
      event.source !== frame.contentWindow ||
      event.data !== "orbit:preview" ||
      !event.ports[0]
    )
      return;
    worker?.terminate();
    worker = new Worker(new URL("./orbitPreview.worker.js", import.meta.url), {
      type: "module",
    });
    worker.postMessage(null, [event.ports[0]]);
  }
  window.addEventListener("message", receive);
  return () => {
    window.removeEventListener("message", receive);
    worker?.terminate();
  };
}

function installPreview() {
  globalThis.Orbit = {
    play(options = {}) {
      return new Promise((resolve, reject) => {
        const { port1, port2 } = new MessageChannel();
        const listeners = new Map();
        const send = (...args) => port1.postMessage(args);
        const timeout = setTimeout(
          () => reject(Error("Brak połączenia z podglądem ORBIT")),
          10000,
        );
        const room = {
          on(name, fn) {
            if (!listeners.has(name)) listeners.set(name, new Set());
            const set = listeners.get(name);
            set.add(fn);
            return () => set.delete(fn);
          },
          onMessage(type, fn) {
            send("listen", type);
            return room.on("msg:" + type, fn);
          },
          send: (...args) => send("send", ...args),
          start: (opts) => send("start", opts),
          set: (...args) => send("set", ...args),
          setMine: (...args) => send("setMine", ...args),
          finish: (value) => send("finish", value),
          leave: () => send("leave"),
          player: (id) => room.players.find((p) => p.id === id),
        };
        port1.onmessage = ({ data: [event, snapshot, ...args] }) => {
          clearTimeout(timeout);
          if (event === "error") return reject(Error(args[0]));
          Object.assign(room, snapshot);
          if (event === "joined") return resolve(room);
          for (const fn of listeners.get(event) ?? []) fn(...args);
        };
        parent.postMessage("orbit:preview", "*", [port2]);
        send("play", options);
      });
    },
  };
}

export function orbitPreviewScripts(enabled) {
  return enabled ? ["(" + installPreview.toString() + ")()"] : [];
}
