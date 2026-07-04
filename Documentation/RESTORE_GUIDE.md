# Restore Guide

To restore the Sign Language Bridge project from a backup archive:

## 1. Extract the Archive
Locate the generated `SIGN-LANGUAGE-BRIDGE_full.zip` or `.tar.gz` file.
```bash
unzip SIGN-LANGUAGE-BRIDGE_full.zip -d ./Restored_Project
# OR
tar -xzf SIGN-LANGUAGE-BRIDGE_full.tar.gz -C ./Restored_Project
```

## 2. Install Dependencies
Navigate into the root directory and run:
```bash
cd Restored_Project/SIGN-LANGUAGE-BRIDGE/sign-language-bridge
pnpm install
```

## 3. Configure Environment Variables
Create `.env` files for the backend configuring:
```env
DATABASE_URL=postgres://user:pass@localhost:5432/signlang
SESSION_SECRET=your_secure_secret
```

## 4. Run the Project
Push the database schema and start the servers:
```bash
pnpm --filter @workspace/db run push
pnpm run dev
```
