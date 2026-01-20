#!/bin/bash

# --- Configuration ---
APP_DIR="/home/arbvps/www/gen"
PM2_APP_NAME="arbvps-ai"
BRANCH="main" # أو master حسب الفرع المستخدم لديك

# --- Colors for Output ---
GREEN='\033[0;32m'
RED='\033[0;31m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

echo -e "${YELLOW}[INFO] Starting Deployment Process...${NC}"

# 1. Navigate to Project Directory
cd $APP_DIR || { echo -e "${RED}[ERROR] Directory not found!${NC}"; exit 1; }

# 2. Pull Latest Changes
echo -e "${GREEN}[STEP 1] Pulling from Git...${NC}"
git pull origin $BRANCH
if [ $? -ne 0 ]; then
    echo -e "${RED}[ERROR] Git pull failed! Aborting.${NC}"
    exit 1
fi

# 3. Install Dependencies (Optional: Only if package.json changed)
# سنقوم بتنفيذه دائماً لضمان عدم نقص أي مكتبة، ويمكنك تعطيله للسرعة
echo -e "${GREEN}[STEP 2] Installing Dependencies...${NC}"
npm install
if [ $? -ne 0 ]; then
    echo -e "${RED}[ERROR] npm install failed! Aborting.${NC}"
    exit 1
fi

# 4. Build the Project
echo -e "${GREEN}[STEP 3] Building React Project...${NC}"
npm run build
if [ $? -ne 0 ]; then
    echo -e "${RED}[ERROR] Build Failed! Keeping old version running.${NC}"
    exit 1
fi

# 5. Restart PM2 Process
echo -e "${GREEN}[STEP 4] Restarting Server (Zero Downtime if clustered)...${NC}"
pm2 reload $PM2_APP_NAME --update-env
# استخدمنا reload بدلاً من restart لتقليل الانقطاع إذا كان التطبيق في وضع cluster mode

echo -e "${GREEN}=======================================${NC}"
echo -e "${GREEN}   🚀 DEPLOYMENT COMPLETED SUCCESSFULLY   ${NC}"
echo -e "${GREEN}=======================================${NC}"
