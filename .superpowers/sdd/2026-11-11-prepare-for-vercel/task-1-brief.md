# Task 1: Fix TypeScript Build - Add morgan Type Declarations

## Files
- Create: `src/modules/morgan.d.ts`
- Verify: `tsconfig.json` includes `.d.ts` files

## Interfaces
- Consumes: None (establishes contract for morgan module)
- Produces: TypeScript declaration for morgan with proper RequestHandler type

## Why this task first
TypeScript build MUST succeed before any code changes can be validated or committed. This is the only blocker preventing `bun run build` from executing successfully.

## Steps

### Step 1: Create type declaration file

Create `src/modules/morgan.d.ts`:

```typescript
declare module 'morgan' {
  import { RequestHandler } from 'express';
  function morgan(format: string, options?: any): RequestHandler;
  export = morgan;
}
```

### Step 2: Verify no Shadowing

Check `src/utils/response.ts` has `import { Response } from "express"`. Note it, but leave as-is (naming collision, not a blocker).

### Step 3: Run TypeScript compiler

Run: `node ./node_modules/typescript/bin/tsc --noEmit --skipLibCheck`

Expected: Exit code 0 (success, no errors)

### Step 4: Run build command

Run: `bun run build`

Expected: Build completes successfully, outputs `dist/` directory

### Step 5: Force Prisma Client regeneration

Run: `npx prisma generate`

Expected: Output "✔ Generated Prisma Client (v6.16.2) to .\node_modules\\@prisma\\client"

### Step 6: Verify dist/ contents

Run: `ls dist/`

Expected: Files include `configs/`, `middlewares/`, `modules/`, `routes/`, `utils/`, `server.js`, `app.js` (JavaScript outputs)

### Step 7: Commit

```bash
git add src/modules/morgan.d.ts
git commit -m "fix: add morgan type declarations for TypeScript compilation

Fixes build error TS7016 by declaring 'morgan' module types.
Allows TypeScript compiler and Vercel build to succeed.

🤖 Generated with Claude Code"
```

## Global Constraints
- TypeScript `target: es2016`, `module: commonjs`, `strict: true`, `esModuleInterop: true`, `outDir: ./dist`
- Prisma ORM schema provider: `postgresql` with `DATABASE_URL` and `DIRECT_URL`
- Bun runtime for production (vercel.json: `bun run build`, `bun start`)
- NEVER commit `.env` or `.env.local` files to git
- All Prisma operations must be done via generated client (not raw queries except health check)