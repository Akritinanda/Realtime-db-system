# APT Interview Assignment: Real-Time Order Updates

## Approach
- **Design**: MySQL triggers log changes to a 'changes' table. Node.js backend polls 'changes' every 2s (efficient, low overhead). Uses Socket.io for WebSocket pushes to clients (no client polling). Scalable: Polling is backend-only; WebSockets handle 1000s of clients.
- **Efficiency**: Triggers are DB-native (no app changes). Polling queries only new IDs. JSON for data storage.
- **Why?** Simple, reliable. For production, could use MySQL binlog tailing (no polling) but this meets reqs.

## Tech Stack
- Database: MySQL 8.x
- Backend: Node.js + Express + Socket.io + mysql2 + node-cron
- Client: HTML/JS (browser)

## How to Run
1. Install MySQL[](https://dev.mysql.com/downloads/). Set root password to 'password'.
2. Install Node.js[](https://nodejs.org/).
3. Clone/open this folder.
4. Run `npm install`.
5. In MySQL: Run SQL from Step 2 (or import if scripted).
6. Start server: `node server.js`.
7. Open http://localhost:3000 in browser.
8. Test: In MySQL, INSERT/UPDATE/DELETE on 'orders' → See updates in browser.

## Files
- server.js: Backend logic.
- public/index.html: Client page.
- SQL in guide: For DB setup.

## Potential Improvements
- Use Redis for pub/sub at scale.
- Add auth for clients.
- CLI client: Node script with socket.io-client.