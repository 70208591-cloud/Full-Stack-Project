# Global Marquee

A venue website for exploring event spaces, Pakistani food menus, checking availability, and sending booking enquiries.

## Open in VS Code

1. Install Node.js (LTS).
2. Open this folder in VS Code.
3. Open the terminal and run:

   ```bash
   npm run install:all
   npm run dev
   ```

4. Open http://localhost:5173 in your browser.

The website runs with a local data fallback if MongoDB is not available. To use the database, configure the server environment using `server/.env.example`.

## Build

```bash
npm run build
```

## Tests

```bash
npm test
```
