const http = require("http");
const app = require("../app");
const { Server } = require("socket.io");
const cors = require('cors')

app.use(cors())
const server = http.createServer(app);
const io = new Server(server, { cors: { origin: "*" } });   //* nanti ganti sesuai domain frontend

io.on("connection", (socket) => {
  console.log("user connected", socket.id);

  socket.on("chat message", (msg) => {
    io.emit("chat message", msg); // broadcast ke semua client
  });

  socket.on("disconnect", () => {
    console.log("user disconnected", socket.id);
  });
});

// const PORT = 3000
const PORT = process.env.PORT || 3000;
server.listen(PORT, () => console.log(`http://localhost:${PORT}`));
