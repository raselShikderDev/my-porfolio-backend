# Task 2: Fix Project Delete Bug - Correct Parameter Name

## Files
- Modify: `src/modules/project/project.controller.ts:52`
- No test file changes needed (bug already manifests in production behavior)

## Interfaces
- Consumes: `projectServices.removeProject(id: number)` from Task 1 modules
- Produces: Correct deletion of project with ID from route params

## Why this task second
Build is fixed; this is a runtime bug that will delete the wrong resource (user ID instead of project ID). Fixing it prevents data corruption on delete operations.

## Steps

### Step 1: Identify the bug

Read `src/modules/project/project.controller.ts` around line 52:

```typescript
const removeProject = asyncFunc(
  async (req: Request, res: Response, next: NextFunction) => {
    const userId = Number(req.params.id); // ❌ WRONG: should be projectId
    const newProject = await projectServices.removeProject(userId);
```

Bug is correct parameter name from route definition: `.delete('/:id', ...)` passes project ID, but controller uses `userId`.

### Step 2: Fix variable name

Edit `src/modules/project/project.controller.ts:52`:

Change:
```typescript
const userId = Number(req.params.id);
```

To:
```typescript
const projectId = Number(req.params.id);
```

Also change the service call line accordingly:
```typescript
const deletedProject = await projectServices.removeProject(projectId);
```

### Step 3: Verify no other occurrences

Run: `grep -r "removeProject" src/modules/project/ --include="*.ts"`

Expected: Only one occurrence in `project.controller.ts`

### Step 4: Run TypeScript check

Run: `node ./node_modules/typescript/bin/tsc --noEmit --skipLibCheck`

Expected: Exit code 0

### Step 5: Run build

Run: `bun run build`

Expected: Build succeeds, no new errors

### Step 6: Run tests (if any for projects)

Run: `bun test 2>&1 | head -50`

Expected: Tests pass (if project tests exist), or no project-related test errors

### Step 7: Commit

```bash
git add src/modules/project/project.controller.ts
git commit -m "fix: correct projectId parameter in project remove controller

Route uses :id to represent projectId, but controller was using userId.
Fixes bug where delete requests would delete wrong resources (users instead 
of projects).

Related: https://github.com/raselShikderDev/myPortfolio-backend/issues/XX

🤖 Generated with Claude Code"
```

## Global Constraints
- TypeScript `target: es2016`, `module: commonjs`, `strict: true`, `esModuleInterop: true`, `outDir: ./dist`
- Bun runtime for production (vercel.json: `bun run build`, `bun start`)
- NEVER commit `.env` or `.env.local` files to git
- All Prisma operations must be done via generated client (not raw queries except health check)