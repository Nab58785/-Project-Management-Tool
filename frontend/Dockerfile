FROM node:20-alpine

WORKDIR /app

# Copy package files
COPY package.json package-lock.json* ./

# Install dependencies
RUN npm install

# Copy source code
COPY . .

# Run dev server (using dev for immediate hot reloading in dev environment)
CMD ["npm", "run", "dev"]
