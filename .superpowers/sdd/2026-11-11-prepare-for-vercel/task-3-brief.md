# Task 3: Ensure Prisma Client Generation Before Commit

## Files
- Verify: `.prisma/client` directory exists (output of `npx prisma generate`)
- Modify: `package.json` postinstall hook (if needed) to guarantee client exists

## Interfaces
- Consumes: `@prisma/client` generated from `package.json:29` (`"postinstall": "prisma generate"`)
- Produces: Prisma Client distributed in `node_modules/@prisma/client/`

## Why this task third
Even though `package.json` has `postinstall: prisma generate`, Prisma Client needs to be generated locally before committing shared code folder. Vercel's build will run `bun install` which triggers postinstall, but local verification ensures it works.

## Steps

### Step 1: Check current Prisma Client status

Run: `ls .prisma/` or `ls node_modules/@prisma/client/ | head`

Expected: Directory `client` exists in `.prisma/` OR `@prisma/client/` contains generated files

If NOT present, proceed to Step 2.

### Step 2: Generate Prisma Client

Run: `npx prisma generate`

Expected: Output shows version (e.g., "✔ Generated Prisma Client v6.16.2")

### Step 3: Verify build includes generated client

Run: `bun run build`

Check output directory: expected `dist/` with `configs/db.js` that imports from `@prisma/client`

The TypeScript compiler will generate `dist/configs/db.js` which contains the Prisma Client import.

### Step 4: Enforce regeneration in postinstall

Verify `package.json:29` has:

```json
"postinstall": "prisma generate"
```

Expected: Already present (from initial install).

If NOT present, add it.

### Step 5: Document client version

Check `package.json` line 9: `"@prisma/client": "^6.16.2"`

This pins the client version. Document this in commit message.

### Step 6: Commit

```bash
git add package.json
git commit -m "chore: ensure Prisma Client generation before deployment

- Verify Prisma Client generated at build time
- Document @prisma/client version 6.16.2 in package.json
- postinstall hook runs prisma generate to guarantee client exists

This ensures Vercel builds work correctly.

🤖 Generated with Claude Code"
```

## Global Constraints
- TypeScript `target: es2016`, `module: commonjs`, `strict: true`, `esModuleInterop: true`, `outDir: ./dist`
- Prisma ORM schema provider: `postgresql` with `DATABASE_URL` and `DIRECT_URL`
- Bun runtime for production (vercel.json: `bun run build`, `bun start`)
- NEVER commit `.env` or `.env.local` files to git
- All Prisma operations must be done via generated client (not raw queries except health check)