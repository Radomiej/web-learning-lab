self.onmessage = ({ ports: [port] }) => {
  let room,
    opening = false;
  const types = new Set();
  function emit(name, ...args) {
    const {
      id,
      mode,
      me,
      host,
      isHost,
      players,
      state,
      playing,
      code,
      maxPlayers,
    } = room;
    port.postMessage([
      name,
      { id, mode, me, host, isHost, players, state, playing, code, maxPlayers },
      ...args,
    ]);
  }
  port.onmessage = async ({ data: [op, ...args] }) => {
    if (op === "play" && !opening) {
      opening = true;
      try {
        self.ORBIT_PREVIEW_GAME = "lab";
        await import(/* @vite-ignore */ "http://127.0.0.1:4810/preview.js");
        room = await self.Orbit.play(args[0]);
        for (const name of [
          "players",
          "state",
          "data",
          "start",
          "finish",
          "refused",
          "connection",
          "leave",
        ])
          room.on(name, (...values) => emit(name, ...values));
        emit("joined");
      } catch (e) {
        port.postMessage(["error", null, e.message]);
      }
    } else if (
      room &&
      op === "listen" &&
      typeof args[0] === "string" &&
      !types.has(args[0]) &&
      types.size < 64
    ) {
      types.add(args[0]);
      room.onMessage(args[0], (...values) => emit("msg:" + args[0], ...values));
    } else if (
      room &&
      ["send", "start", "set", "setMine", "finish", "leave"].includes(op)
    ) {
      room[op](...args);
    }
  };
};
